import { guideFrame } from "./guideFrame";
import { sectionProps } from "./penguinProps";
import { createHandoff } from "./penguinHandoff";
import { createGait } from "./penguinGait";
import type { Fur } from "./penguinFur";
import type { SpeechClock } from "./PenguinSpeech";
import { createPicker, type TouchZone } from "./penguinTouch";
import { createRocket, highFiveFlash, keepsakes } from "./penguinAccessories";
import * as T from "three";
import { createPenguin, yieldToPage } from "./penguinModel";
import { createShadow } from "./penguinShadow";
import { createDance, danceDuration } from "./penguinDance";

export async function mountPenguin(
  canvas: HTMLCanvasElement,
  button: HTMLButtonElement,
  speech: SpeechClock,
  signal: AbortSignal,
  fur: Promise<Fur | undefined>,
  started: number,
  onFirstFrame: () => void,
  onAwake: () => void,
  onDanceEnd: () => void,
  onDanceFrame: () => void,
) {
  await yieldToPage();
  signal.throwIfAborted();
  const model = await createPenguin(fur, signal);
  signal.throwIfAborted();
  await yieldToPage();
  signal.throwIfAborted();
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  // Limit GPU fill on dense phone displays without changing the CSS dimensions.
  const smallScreen = matchMedia("(max-width: 640px)");
  const updateDensity = () => {
    renderer.setPixelRatio(Math.min(devicePixelRatio, smallScreen.matches ? 1.5 : 2));
  };
  updateDensity();
  await yieldToPage();
  if (signal.aborted) {
    renderer.dispose();
    signal.throwIfAborted();
  }
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-2.4, 2.4, 3.56, -0.28, 0.1, 30);
  camera.position.set(0, 1.22, 10);
  camera.rotation.x = -0.122;
  const { root, torso, head, sides, bill, chin, mouth, glasses, cap, tie } =
    model;
  const tongue = new T.Mesh(
    new T.SphereGeometry(1, 18, 10),
    new T.MeshStandardMaterial({ color: 0xf78892 }),
  );
  tongue.scale.set(0.075, 0.034, 0.026);
  tongue.position.z = 1.18;
  tongue.visible = false;
  head.add(tongue);
  const { rocket, flame } = createRocket();
  rocket.userData.action = true;
  torso.add(rocket);
  head.userData.zone = "head";
  for (const part of [bill, mouth, tongue, chin]) part.userData.zone = "beak";
  torso.userData.zone = "belly";
  for (const { wing, foot, leg, sign } of sides) {
    wing.userData.zone = sign < 0 ? "left" : "right";
    foot.userData.zone = leg.userData.zone = "feet";
  }
  for (const prop of [cap, glasses]) prop.userData.action = true;
  const carried = new T.Group();
  const gripOffset = new T.Vector3();
  torso.add(carried);
  const { heart, letter, hinge, note } = keepsakes(carried);
  const presentProp = sectionProps(carried, () => {
    // Reduced motion renders on demand, including when the emblem arrives.
    if (!signal.aborted && motion.matches) refresh();
  });
  const handoff = createHandoff();
  let highFiveRight = false;
  let scratching = false,
    drag = 0,
    scratch = 0,
    scratchSide = -1;
  const spin = [0, 0];
  const pick = createPicker(root, camera, canvas, bill);
  const flash = highFiveFlash(scene);
  const shadow = createShadow(
    scene,
    torso,
    sides.map(({ foot }) => foot),
  );
  const furLights = new Set<T.ShaderMaterial>();
  const coats = new Set<T.BufferGeometry>();
  root.traverse((part) => {
    if (part instanceof T.Mesh && part.geometry.name === "coat") {
      coats.add(part.geometry);
      furLights.add(part.material);
    }
  });
  const key = new T.DirectionalLight();
  key.position.set(-4, 6, 5);
  const rim = new T.DirectionalLight();
  rim.position.set(3, 4, -4);
  const fill = new T.HemisphereLight();
  scene.add(root, key, rim, fill);
  const lights = [
    ...model.trims,
    [key.color, 0xfff9f4, 0xfff6ea],
    [rim.color, 0xa9c5ff, 0xe1ff9e],
    [fill.color, 0xf5f7ff, 0xedf3ff],
    [fill.groundColor, 0xd6dcef, 0xb5b4c4],
  ] as const;
  const palette = lights.map(([color, day, night]) => ({
    color,
    day: new T.Color(day),
    night: new T.Color(night),
  }));
  const theme = () =>
    Number(document.documentElement.classList.contains("dark"));
  let night = theme();
  let targetNight = night;
  function lightScene(value: number) {
    for (const light of palette)
      light.color.lerpColors(light.day, light.night, value);
    key.intensity = 2.08 - 0.22 * value;
    rim.intensity = 2.85 + 1.45 * value;
    fill.intensity = 1.76 - 0.24 * value;
    for (const material of furLights) material.uniforms.night.value = value;
  }
  lightScene(night);

  // Compile programs before the first animated frame while the poster is visible.
  try {
    await yieldToPage();
    await renderer.compileAsync(scene, camera);
    // Let input run between program compilation and the first geometry upload.
    await yieldToPage();
    signal.throwIfAborted();
  } catch (error) {
    renderer.dispose();
    throw error;
  }
  const hip = new T.Vector3();
  const ankle = new T.Vector3();
  const upAxis = new T.Vector3(0, 1, 0);
  // Resolve after all pose overrides, including kicks and the dance tuck.
  function fitLegs() {
    torso.updateMatrix();
    for (const { leg, sign, foot, toePads } of sides) {
      hip.set(sign * 0.425, 0.46, 0.31).applyMatrix4(torso.matrix);
      ankle
        .set(0, 0.052, -0.14)
        .applyQuaternion(foot.quaternion)
        .add(foot.position);
      leg.position.lerpVectors(hip, ankle, 0.5);
      const axis = ankle.sub(hip);
      leg.scale.y = 0.5 * axis.length() + 0.112;
      leg.quaternion.setFromUnitVectors(upAxis, axis.normalize());
      // The toe pads flatten under load and release at toe-off.
      toePads.position.z =
        -0.043 * (1 - T.MathUtils.smoothstep(-foot.rotation.x, 0.02, 0.52));
    }
  }
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const dancePose = createDance(model);
  let danceStart: number | null = null;
  function cancelDance() {
    if (danceStart === null) return;
    danceStart = null;
  }
  function startDance() {
    if (danceStart !== null) return;
    wake(false);
    preview = false;
    touch = undefined;
    greeting = cueAt = -10000;
    danceStart = performance.now();
    // A foreground tap must also restart a loop suspended by Safari.
    refresh();
  }
  const smooth = T.MathUtils.smoothstep;
  let frame = 0,
    last = 0,
    time = 0,
    greeting = -10000;
  let targetX = 0,
    targetY = 0,
    lookX = 0,
    lookY = 0;
  let visible = true;
  let covered = !!document.querySelector("dialog[open]");
  let rendered = false;
  // Integrate travel and gaze in seconds so slow frames do not change the choreography.
  const pose = button.parentElement;
  const visited = new Set(["home"]);
  let actionChapter = pose?.dataset.chapter ?? "home";
  let preview = !pose?.hasAttribute("data-crossing");
  if (preview && pose?.dataset.chapter) visited.add(pose.dataset.chapter);
  let intro = button.hasAttribute("data-asleep");
  // Credit the poster for the nap, but always show the full stretch and yawn.
  const introStart = Math.max(started, performance.now() - 2350);
  function wake(wave: boolean) {
    if (!intro) return;
    intro = false;
    delete button.dataset.exhale;
    arrival = time;
    lastMove = time;
    preview = wave;
    onAwake();
  }
  const gait = createGait();
  let arrival = 0,
    travel = 0,
    pathX = NaN,
    heading = 0,
    lastMove = 0,
    lastScroll = scrollY,
    pathY = NaN,
    alongLane = 0,
    idleTilt = 0,
    idleWeight = 0,
    nuzzle = 0,
    point = 0,
    aim = 0,
    headLead = 0;
  let pointer: { x: number; y: number } | undefined;
  let eyeX = 0,
    eyeY = 0;
  let pending: TouchZone | undefined;
  let touch: TouchZone | undefined;
  let touchedAt = -10000;
  let excited = false;
  let lastZone: TouchZone | undefined;
  let heldSince = 0;
  let pressX = 0,
    stroke = 0,
    lean = 0;
  let cuddled = false;
  let shake = false;
  let both = false;
  let pawHold = 0;
  let pressY = 0,
    pull = 0;
  let squash = 0,
    velocity = 0;
  // Choose one whole gesture at a time. Longer pauses allow a short nap.
  const habits = [
    "listen",
    "toes",
    "stretch",
    "preen",
    "bounce",
    "peek",
    "sniff",
  ] as const;
  let habit: (typeof habits)[number] | "nap" = "listen";
  let habitStart = 0,
    nextHabit = 0,
    quietSince = 0,
    side = 1;
  let nextBlink = 2,
    blinkAt = -1;
  let pointerAt = -10,
    pressed = false,
    crouch = 0,
    hatScale = 1;
  const damp = T.MathUtils.damp;
  let finishStroke = 0;
  let stroked = false;
  function press(event: PointerEvent) {
    if (!event.isPrimary) return;
    window.clearTimeout(finishStroke);
    stroked = false;
    pending = pick(event);
    if (
      pose?.dataset.chapter === "my-fun-facts" &&
      !pose.hasAttribute("data-crossing")
    ) {
      const rect = canvas.getBoundingClientRect();
      const u = (event.clientX - rect.left) / rect.width;
      const v = (event.clientY - rect.top) / rect.height;
      scratching = Math.abs(u - 0.5) < 0.24 && Math.abs(v - 0.77) < 0.114;
      if (scratching) {
        pending = undefined;
        drag = 0;
        scratchSide = u < 0.5 ? -1 : 1;
        button.setPointerCapture(event.pointerId);
      }
    }
    // Keep the terminal tappable between the moving paws.
    if (pending === "belly" && pose?.dataset.chapter === "skills") {
      const rect = canvas.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      if (Math.abs(x - 0.5) < 0.125 && Math.abs(y - 0.72) < 0.125)
        pending = undefined;
    }
    heldSince = performance.now();
    pressX = event.clientX;
    pressY = event.clientY;
    pull = 0;
    stroke = 0;
    if (event.pointerType === "touch" && !motion.matches) {
      pointer = { x: event.clientX, y: event.clientY };
      pointerAt = time;
    }
    if (pending === "left" || pending === "right")
      button.setPointerCapture(event.pointerId);
    pressed = true;
  }
  function release(event: PointerEvent) {
    if (!event.isPrimary) return;
    scratching = false;
    if (event.type === "pointercancel") {
      pending = undefined;
      pointer = undefined;
      stroked = false;
    } else if (pressed && stroked && pending) {
      // A horizontal stroke can suppress the browser's tap. Let a native
      // click consume the gesture first, then finish it just once.
      finishStroke = window.setTimeout(() => {
        if (pending && stroked && !pressed) button.click();
      }, 50);
    }
    pressed = false;
  }

  let noddedAt = -10000;
  function nod() {
    if (pose?.dataset.chapter === "contacts" && !motion.matches)
      noddedAt = performance.now();
  }
  let sentAt = -10000;
  function celebrateMail() {
    if (pose?.dataset.chapter !== "contacts") return;
    preview = false;
    touch = undefined;
    greeting = sentAt = performance.now();
    if (motion.matches) refresh();
  }
  function pointToSection() {
    noddedAt = -10000;
    sentAt = -10000;
    touch = undefined;
    delete button.dataset.touch;
    const chapter = pose?.dataset.chapter ?? "home";
    actionChapter = chapter;
    preview = !visited.has(chapter);
    visited.add(chapter);
    arrival = time;
    greeting = -10000;
    if (motion.matches) refresh();
  }
  // Only run the extra choreography while a cue is active.
  let cueAt = -10000;
  function react() {
    wake(false);
    cueAt = performance.now();
    if (motion.matches) refresh();
  }
  function relight() {
    targetNight = theme();
    if (motion.matches) refresh();
  }
  const themeObserver = new MutationObserver(relight);
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
  // The theme may have changed during compilation. The first refresh below
  // must wait until the renderer has its initial size, even in still mode.
  targetNight = theme();
  let canvasWidth = button.clientWidth;
  function draw(now: number, refreshCanvas = false) {
    const still = motion.matches;
    if ((!still || danceStart !== null) && !covered)
      frame = requestAnimationFrame(draw);
    const scroll = scrollY;
    const layout = pose && guideFrame.get(pose);
    if (!still && !refreshCanvas) layout?.flush(now);
    const crossing = !!pose?.hasAttribute("data-crossing");
    const walking = !!pose?.hasAttribute("data-walking");
    if (
      !still &&
      !refreshCanvas &&
      now - last <
        (speech.current ||
        danceStart !== null ||
        walking ||
        handoff.moving ||
        scroll !== lastScroll ||
        travel > 0.05 ||
        Math.abs(heading) > 0.01 ||
        (intro && time >= 2.45) ||
        now - cueAt < 1800 ||
        night !== targetNight ||
        now - noddedAt < 650 ||
        now - greeting < 2400 ||
        pressed ||
        Math.abs(velocity) > 0.03 ||
        now - touchedAt < 1700 ||
        (!intro && (time - pointerAt < 0.45 || time - arrival < 2.4))
          ? 14
          : 30)
    )
      return;
    // Physics uses a bounded step. The wake-up follows elapsed time, even
    // when the browser throttles frames before the first interaction.
    const dt = last ? Math.min((now - last) / 1000, 0.1) : 0;
    if (night !== targetNight) {
      night = still ? targetNight : damp(night, targetNight, 12, dt);
      if (Math.abs(night - targetNight) < 0.002) night = targetNight;
      lightScene(night);
    }
    time = intro ? Math.max(0, (now - introStart) / 1000) : time + dt;
    last = now;
    const t = still ? 0 : time;
    const chapter = pose?.dataset.chapter ?? "home";
    const facing = pose?.dataset.side === "left" ? 1 : -1;
    const home = chapter === "home";
    if (
      danceStart !== null &&
      (!home || crossing || now - danceStart >= danceDuration)
    ) {
      cancelDance();
      onDanceEnd();
    }
    const x = layout?.pathX ?? NaN;
    const unit = layout?.unit || button.clientWidth;
    if (intro) {
      if (
        still ||
        !home ||
        crossing ||
        scroll > 8 ||
        !button.hasAttribute("data-asleep")
      )
        wake(false);
      else if (time >= 8.1) wake(true);
    }
    // Seconds from the first painted frame. The inhale leads the stretch,
    // the jaw relaxes first, then the shoulders and finally the eyelids.
    const sleep = intro ? 1 - smooth(t, 3.45, 5.29) : 0;
    const breath = sleep ? Math.sin(2.85 * t - 1.3) * sleep : 0;
    const stir = intro
      ? smooth(t, 2.45, 3.03) * (1 - smooth(t, 3.34, 3.88))
      : 0;
    const rise = intro
      ? smooth(t, 3.62, 5.23) * (1 - smooth(t, 5.99, 7.12))
      : 0;
    const yawn = intro
      ? smooth(t, 3.82, 5.04) * (1 - smooth(t, 5.96, 6.94))
      : 0;
    const settle = intro
      ? smooth(t, 6.43, 7.1) * (1 - smooth(t, 7.1, 7.94))
      : 0;
    if (intro && t > 6.05 && !button.hasAttribute("data-exhale"))
      button.setAttribute("data-exhale", "");
    // Sample the entire path, including diagonal bridges and the last
    // easing frames after the scroll event stream stops.
    const y = layout?.pathY ?? NaN;
    const reset =
      still ||
      home ||
      pose?.hasAttribute("data-snap") ||
      !Number.isFinite(pathX + pathY + x + y) ||
      unit <= 0;
    const dx = reset ? 0 : ((x - pathX) * 4.8) / unit;
    const dy = reset ? 0 : ((y - pathY) * 1.55) / unit;
    const distance = Math.hypot(dx, dy);
    alongLane = still
      ? 0
      : damp(
          alongLane,
          !crossing && distance > 0.0001 ? (facing * dy) / distance : 0,
          12,
          dt,
        );
    pathY = y;
    pathX = x;
    const direction = layout?.heading || 0;
    // The gaze leads the shoulders into a turn. Feet settle before
    // the head turns back to the visitor on a pause.
    if (scroll !== lastScroll || walking || distance > 0.0001) lastMove = t;
    if (scroll !== lastScroll || walking) touch = undefined;
    lastScroll = scroll;
    const idleTime = t - lastMove;
    // Let the gaze and shoulders turn back as horizontal speed settles,
    // even when the guide is still easing through the last few subpixels.
    const bearing =
      direction * smooth(Math.abs(dx), 0, Math.max(0.001, dt * 1.35));
    const pivot = direction && heading * direction < 0;
    heading = still
      ? 0
      : damp(heading, bearing, pivot ? 9 : direction ? 14 : 8, dt);
    headLead = still ? 0 : damp(headLead, bearing, 24, dt);
    travel = still
      ? 0
      : damp(
          travel,
          distance > 0.0001
            ? Math.min(1, distance / Math.max(dt * 0.6, 0.001))
            : 0,
          distance > 0.0001 ? 24 : 12,
          dt,
        );
    handoff.update(layout?.nearest ?? "", layout?.proximity ?? 0, dt, still);
    const acting =
      !still && (handoff.section === actionChapter || (home && !crossing));
    const tapAge = acting ? (now - greeting) / 1000 : 10;
    const since = intro ? -1 : t - arrival;
    const envelope = (v: number, start: number, end: number) =>
      smooth(v, start, start + 0.26) * (1 - smooth(v, end - 0.38, end));
    const elapsed = (now - touchedAt) / 1000;
    const affection = touch
      ? still
        ? 0.85
        : smooth(elapsed, 0, 0.14) * (1 - smooth(elapsed, 1.04, 1.52))
      : 0;
    const boop = touch === "beak" ? affection : 0;
    const recoil = still
      ? 0
      : boop * Math.exp(-3 * elapsed) * Math.sin(15 * elapsed);
    const pat = touch === "head" ? affection : 0;
    const cuddle = cuddled ? pat : 0;
    const tickle = touch === "belly" ? affection : 0;
    const wiggleFeet = touch === "feet" ? affection : 0;
    const flap =
      touch === "left" ? -affection : touch === "right" ? affection : 0;
    const playful = !still && touch && excited;
    const giggle = still ? 0 : tickle * Math.sin(elapsed * (playful ? 14 : 22));
    const offered = pending === "left" ? -1 : pending === "right" ? 1 : 0;
    pawHold = still
      ? 0
      : damp(pawHold, pressed && !intro ? offered : 0, 14, dt);
    // A press loads a damped spring. Substeps keep the release stable even
    // on slow frames. A second pat adds momentum to the current movement.
    const load = pressed && !offered && !intro ? 0.085 : 0;
    if (still || danceStart !== null) squash = velocity = 0;
    else {
      for (let left = dt; left > 0; left -= 1 / 120) {
        const stepTime = Math.min(1 / 120, left);
        velocity += (295 * (load - squash) - 19 * velocity) * stepTime;
        squash += velocity * stepTime;
      }
    }
    const jumpTime = T.MathUtils.clamp((elapsed - 0.18) / 0.47, 0, 1);
    const hop = playful ? tickle * 4 * jumpTime * (1 - jumpTime) : 0;
    // Preview each section only on its first visit. A pat can interrupt the action, and
    // selecting the prop or the caption replays it from the beginning.
    const explaining =
      !crossing && !affection && !pressed && layout?.aimX !== undefined;
    const dxCard = layout?.aimX || 0;
    const dyCard = layout?.aimY || 0;
    const pointingSide = Math.sign(dxCard) || facing;
    const angle = Math.atan2(dyCard, Math.max(1, Math.abs(dxCard)));
    point = still
      ? Number(explaining)
      : damp(point, Number(explaining), 15, dt);
    aim = still ? angle : damp(aim, angle, 13, dt);
    const cue =
      crossing || affection
        ? 0
        : still
          ? 0.86
          : preview
            ? envelope(since, 0, 2.2)
            : 0;
    const age =
      preview && acting && actionChapter !== "hacktoberfest" ? since : tapAge;
    const tap = envelope(tapAge, 0, 2.08);
    const reaction = explaining ? 0 : Math.max(cue, tap);
    // Let explicit gestures finish. Between them, glance at the
    // visitor, tilt inquisitively and occasionally do a sleepy stretch.
    const resting = still || intro ? 0 : smooth(idleTime, 0.06, 0.32);
    const idle = resting * (1 - reaction) * (1 - affection);
    const busy =
      still ||
      danceStart !== null ||
      intro ||
      crossing ||
      travel > 0.05 ||
      pressed ||
      explaining ||
      now - cueAt < 1800 ||
      now - sentAt < 3200 ||
      reaction > 0 ||
      !!touch ||
      !!speech.current ||
      t - pointerAt < 0.65 ||
      idleTime < 0.45;
    if (busy) {
      quietSince = t;
      nextHabit = t + 1.25;
    } else if (t >= nextHabit) {
      if (home && t - quietSince > 24) {
        habit = "nap";
        quietSince = t;
      } else {
        const choices = habits.filter(
          (h) =>
            h !== habit &&
            (home || h === "listen" || h === "toes" || h === "bounce"),
        );
        habit = choices[Math.floor(Math.random() * choices.length)];
      }
      side = Math.random() < 0.5 ? -1 : 1;
      habitStart = t;
      nextHabit = t + (habit === "nap" ? 6 : 2.4) + 1.2 + Math.random() * 3;
    }
    const ageIdle = t - habitStart;
    idleWeight = still ? 0 : damp(idleWeight, busy ? 0 : 1, busy ? 14 : 7, dt);
    const gesture = idleWeight * idle * envelope(ageIdle, 0, 2.25);
    const snooze =
      habit === "nap"
        ? idleWeight *
          idle *
          smooth(ageIdle, 0, 1.25) *
          (1 - smooth(ageIdle, 4.7, 5.9))
        : 0;
    const listen = habit === "listen" ? gesture * side : 0;
    const toes = habit === "toes" ? gesture : 0;
    const shy =
      habit === "peek" ? gesture * (1 - smooth(ageIdle, 1.15, 1.85)) : 0;
    const preen = habit === "preen" ? gesture : 0;
    const bob =
      habit === "bounce" ? gesture * Math.max(0, Math.sin(ageIdle * 6.5)) : 0;
    const sniff =
      habit === "sniff" ? gesture * (0.5 + 0.5 * Math.sin(13 * ageIdle)) : 0;
    const stretch = habit === "stretch" ? gesture : 0;
    nuzzle = still
      ? 0
      : damp(
          nuzzle,
          pressed && pending === "head" && !intro
            ? smooth(now - heldSince, 120, 550)
            : 0,
          10,
          dt,
        );
    // Follow a slow stroke into the visitor’s hand, then settle back.
    lean = still ? 0 : damp(lean, stroke * nuzzle, 9, dt);
    idleTilt = damp(
      idleTilt,
      listen * 1.45 + side * (preen + toes * 0.5),
      10,
      dt,
    );
    const tilt = still ? 0 : idleTilt;
    const smileIdle = Math.max(
      nuzzle,
      stretch,
      preen * (0.85 + 0.15 * Math.sin(ageIdle * 9)),
      bob,
    );
    const carry = smooth(handoff.progress, 0, 1);
    const tuckAway = 1 - carry;
    const reachDown = 4 * carry * tuckAway;
    const show = (id: string) => (handoff.section === id ? carry : 0);
    // Keep a firm grip through the first part of the arc. Fold the item
    // edge-on, then tuck it under the flipper as the paws go back to walking.
    carried.visible = carry > 0;
    const five = show("hacktoberfest");
    if (five) {
      // A worn ribbon retracts into the collar, keeping its back loop
      // against the nape even when the penguin turns side-on.
      carried.rotation.set(0, 0, 0);
      carried.scale.set(0.76 + 0.24 * five, five, 0.72 + 0.28 * five);
      carried.position.set(0, 1.42 * tuckAway, 0);
    } else if (carried.visible) {
      // Rotate about the grip, not the world origin down at the feet.
      carried.rotation.set(-0.47 * tuckAway, -0.57 * tuckAway, 0.24 * tuckAway);
      const size = smooth(handoff.progress, 0, 0.65);
      carried.scale.setScalar(size);
      gripOffset
        .set(0, 0.96, 1.19)
        .multiplyScalar(size)
        .applyQuaternion(carried.quaternion);
      carried.position
        .set(-0.65 * tuckAway, 0.96 - 0.21 * reachDown, 1.19 - 0.74 * tuckAway)
        .sub(gripOffset);
    }
    const eventAge = (now - cueAt) / 1000;
    const action = eventAge < 1.65 ? button.dataset.cue : undefined;
    const weight =
      still || crossing || walking || !action
        ? 0
        : envelope(eventAge, 0, 1.65) * (1 - affection);
    const moon = action === "night" ? weight : 0;
    const sunshine = action === "day" ? weight : 0;
    const peek =
      action === "credential" ||
      action === "photo" ||
      action === "source" ||
      action === "shortcut"
        ? weight
        : 0;
    const bounce =
      action === "project" ||
      action === "cricket" ||
      action === "music" ||
      action === "coffee" ||
      action === "home"
        ? weight
        : 0;
    const wiggle = bounce ? bounce * Math.sin(12 * eventAge) : 0;
    const stretchUp = action === "mountains" ? weight : sunshine;
    const wave =
      Number((home || chapter === "experience") && !crossing) *
      reaction *
      (1 - weight) *
      Number(!still || now - greeting < 1900);
    const waveTime = tapAge < 2.1 ? tapAge : since;
    const about = show("about"),
      mail = show("contacts");
    const hug = about * (still ? 0.75 : envelope(age, 0.06, 1.94));
    const pulse =
      hug * Math.sin(age * 13) + about * 0.35 * Math.sin(t * 4) ** 8;
    heart.visible = !!about;
    heart.position.set(0, 0.87 + 0.115 * hug, 1.08 + 0.12 * hug);
    heart.scale.setScalar(1 + 0.16 * hug + 0.069 * pulse);
    heart.rotation.z = 0.1 * Math.sin(3 * t);
    const sentAge = (now - sentAt) / 1000;
    const joy = still ? 0 : mail * envelope(sentAge, 0.36, 1.55);
    // Two little hops while the envelope is airborne.
    root.position.set(0, 0.13 * joy * Math.sin((sentAge - 0.36) * 6.2) ** 2, 0);
    root.rotation.x = 0;
    if (bounce) root.position.y += 0.15 * bounce * Math.sin(6 * eventAge) ** 2;
    // Only a confirmed send launches the envelope. An ordinary tap
    // peeks inside, without implying that a draft has been sent.
    const peekMail = mail * envelope(age, 0.04, 2.06) * Number(sentAge > 2.1);
    hinge.rotation.x = -Math.PI * peekMail;
    hinge.position.z = 0.055 - 0.118 * peekMail;
    note.visible = peekMail > 0;
    note.position.set(0, 0.08 + 0.34 * smooth(peekMail, 0.7, 1), 0.023);
    const tossMail = still ? 0 : mail * envelope(sentAge, 0.1, 1.77);
    const air = still ? 0 : smooth(sentAge, 0.26, 1.54);
    const arc = 4 * air * (1 - air);
    letter.visible = !!mail;
    letter.position.set(
      1.61 * arc,
      0.86 + 1.66 * arc + 0.045 * Math.sin(t * 3) - 0.072 * peekMail,
      1.14,
    );
    letter.rotation.z = -0.11 + air * Math.PI * 2;
    letter.rotation.y = 0.34 * arc;
    const contact =
      five * smooth(age, 0.06, 0.29) * (1 - smooth(age, 0.36, 0.72));
    const reach =
      five * (still ? 0.86 : 0.68 + 0.32 * Math.max(reaction, contact));
    const swap = highFiveRight ? envelope(age, 0, 1.76) : 0;
    tie.scale.setScalar(1 - smooth(five, 0, 0.65));
    tie.visible = five < 0.65;
    const music = show("my-fun-facts");
    const scratchTarget = scratching ? drag : reaction * Math.sin(age * 14);
    scratch = still ? 0 : damp(scratch, music * scratchTarget, 22, dt);
    if (music && !still) {
      for (let i = 0; i < 2; i++) {
        const brake =
          scratchSide === (i ? 1 : -1)
            ? Math.max(reaction, Number(scratching))
            : 0;
        spin[i] = (spin[i] + dt * 3.4 * (1 - brake)) % (2 * Math.PI);
      }
    }
    const groove = touch === "headphones" ? affection : 0;
    const dance = Math.max(
      groove,
      music * (still ? 0 : 0.16 + 0.84 * reaction),
    );
    const beat = dance * Math.sin(t * 9);

    const focus = show("skills");
    glasses.visible = !!focus;
    glasses.scale.setScalar(smooth(focus, 0, 0.68));
    glasses.position.y = -0.24 * (1 - focus);
    const typing =
      focus * (1 - point) * (still ? 0 : envelope(age, 0.02, 1.02));
    const heartOutput =
      !explaining &&
      focus > 0.5 &&
      (still ? now - greeting < 1800 : age > 0.64 && age < 2.3);
    const scan = focus * travel * (1 - point) * Math.abs(alongLane);
    const graduate = show("education");
    cap.visible = !!graduate;
    cap.scale.setScalar(smooth(graduate, 0.08, 0.93));
    const toss = explaining
      ? 0
      : graduate * Math.max(0, 1 - ((age - 0.79) / 0.51) ** 2);
    const catchCap = explaining
      ? 0
      : graduate * Math.max(0, 1 - ((age - 1.36) / 0.16) ** 2);
    hatScale = still
      ? 1 - 0.15 * graduate
      : damp(hatScale, 1 - 0.15 * graduate, 15, dt);
    root.scale.setScalar(hatScale);
    cap.position.y = 1.16 + 0.43 * toss - 0.31 * tuckAway;
    cap.rotation.z = -0.14 + 0.32 * toss;
    cap.rotation.y =
      -0.2 + (explaining ? 0 : Math.PI * 2 * smooth(age, 0.28, 1.3));
    const launch = (1 - point) * show("projects");
    const flight = smooth(age, 0.32, 1.24);
    const watch = launch * envelope(age, 0.15, 1.61);
    crouch = still ? 0 : damp(crouch, pressed ? 1 : 0, 16, dt);
    // Keep the last viewport pointer location across scrolls, then aim
    // from the new position even if the mouse hasn't moved.
    const attention = explaining
      ? 1
      : pointer
        ? resting *
          (1 - affection) *
          (1 - reaction) *
          (1 - smooth(t - pointerAt, 1.2, 2.4))
        : 0;
    if (explaining) {
      targetX =
        pointingSide *
        Math.min(1.58, 0.42 + (Math.abs(dxCard) / innerWidth) * 1.93) *
        Math.min(1, Math.abs(dxCard) / (unit * 0.65));
      targetY = Math.max(
        -1.15,
        Math.min(
          1.35,
          Math.atan2(dyCard + unit * 0.14, Math.abs(dxCard)) * 1.6,
        ),
      );
    } else if (pointer && attention && Number.isFinite(x + y)) {
      // The guide already computed the transformed 5:4 canvas bounds.
      // Reading them back from the DOM here would force layout mid-frame.
      const height = unit * 0.8;
      const top = y - scroll - height;
      targetX = Math.tanh((pointer.x - x) / Math.max(96, unit * 0.4));
      targetY = Math.tanh(
        (pointer.y - top - height * 0.39) / Math.max(86, height * 0.42),
      );
    }
    const glanceX = 0.86 * listen + side * (preen + toes * 0.48);
    const glanceY =
      toes +
      preen * 0.78 -
      0.48 * stretch +
      0.4 * sniff +
      wiggleFeet +
      scan * 0.58 * Math.sin(t * 4);
    // Pupils find the target before the heavier head catches up.
    eyeX = damp(eyeX, attention * targetX + glanceX, 24, dt);
    eyeY = damp(eyeY, attention * targetY + glanceY, 24, dt);
    const curiosity = Math.sin(t * 1.43) * Math.sin(t * 0.74);
    const gazeX =
      attention * targetX +
      glanceX +
      (1 - idle) *
        (1 - attention) *
        (curiosity * 0.54 + (home ? -0.12 : facing * 0.45));
    lookX = still
      ? explaining
        ? targetX
        : 0
      : damp(
          lookX,
          (gazeX * (1 - reaction) +
            mail * arc +
            watch +
            0.16 * typing * Math.sin(age * 9)) *
            (1 - travel),
          8,
          dt,
        );
    lookY = still
      ? explaining
        ? targetY
        : 0
      : damp(
          lookY,
          (attention * targetY +
            glanceY +
            (1 - idle) * 0.25 * Math.sin(t * 1.84)) *
            (1 - reaction) -
            mail * arc * 0.65 -
            watch * flight -
            toss * 0.7 +
            0.66 * typing,
          8,
          dt,
        );
    root.rotation.y =
      heading * 1.24 +
      alongLane * 0.38 +
      ((home ? -0.14 : crossing ? 0 : facing * 0.13) * (1 - idle) +
        lookX * 0.13) *
        (1 - Math.abs(heading)) *
        (1 - five);
    gait.update(
      dx,
      dy,
      dt,
      travel,
      x,
      (unit * hatScale) / 4.8,
      root.rotation.y,
    );
    const step = gait.step;
    const sway = travel * Math.sin(step);
    const landing = gait.feet[0].landed ? gait.feet[0] : gait.feet[1];
    if (landing.landed && pose?.hasAttribute("data-trail")) {
      const print = document.createElement("i");
      print.setAttribute("aria-hidden", "true");
      print.className = "paw-print";
      const mobile = pose.parentElement?.hasAttribute("data-guiding");
      if (mobile) {
        print.style.position = "fixed";
        print.style.zIndex = "29";
        print.style.scale = "0.7";
      }
      print.style.left =
        landing.groundX - (mobile ? 0 : layout?.anchorLeft ?? 0) + "px";
      print.style.top =
        y -
        scroll -
        (mobile ? 0 : layout?.anchorTop ?? 0) -
        unit * 0.059 +
        (landing === gait.feet[0] ? 4 : -4) +
        "px";
      print.style.rotate =
        direction * 90 + (landing === gait.feet[0] ? 12 : -12) + "deg";
      pose.before(print);
      print.animate(
        [{ opacity: 0 }, { opacity: 0.38, offset: 0.25 }, { opacity: 0 }],
        { duration: 940, easing: "ease-out" },
      ).onfinish = () => print.remove();
    }
    torso.position.x = 0.072 * sway + 0.084 * beat - 0.062 * contact;
    torso.position.y =
      travel * (0.05 + 0.058 * Math.sin(step) ** 2) + 0.054 * Math.abs(beat);
    root.position.y += 0.18 * hop + gait.bound;
    torso.rotation.z =
      -0.071 * sway +
      0.019 * Math.sin(t * 2) +
      0.059 * wave +
      0.15 * beat +
      0.08 * contact +
      0.054 * giggle -
      0.085 * flap;
    torso.scale.y =
      1 +
      0.011 * Math.sin(t * 3) +
      0.029 * stretch -
      squash -
      0.035 * travel -
      0.07 * catchCap -
      0.076 * hug -
      0.045 * contact -
      0.071 * pat -
      0.046 * tickle +
      0.031 * giggle;
    torso.scale.y +=
      0.041 * rise - 0.235 * sleep + 0.026 * breath - 0.062 * settle;
    torso.position.x -= side * toes * 0.12;
    torso.position.y += bob * 0.13;
    torso.scale.y -=
      snooze * (0.14 + 0.018 * Math.sin(t * 3)) + 0.04 * preen + 0.105 * shy;
    torso.rotation.z += 0.085 * cuddle * Math.sin(elapsed * 5);
    torso.rotation.z += side * (toes * 0.065 + snooze * 0.06);
    // Keep the skull round while the belly compresses over the feet.
    head.scale.y = 1 + 0.26 * sleep - 0.022 * breath;
    head.scale.x = 1 - 0.055 * sleep;
    head.position.y = 2.095 - 0.07 * sleep + 0.074 * stir - 0.018 * sniff;
    head.position.z = 0.076 + 0.1 * sniff + 0.048 * nuzzle;
    head.position.x = -0.14 * sleep + 0.12 * lean;
    torso.rotation.z += 0.056 * sleep - 0.05 * stir + 0.05 * rise;
    torso.position.y += 0.062 * rise;
    torso.scale.x = 1 + 0.45 * squash + 0.051 * tickle + 0.054 * sleep;
    // A quick dip, then a smaller lift before settling back into the gaze.
    const nodAge = (now - noddedAt) / 1000;
    const dip = still
      ? 0
      : mail *
        (0.32 * envelope(nodAge, 0, 0.51) -
          0.09 * envelope(nodAge, 0.22, 0.66));
    head.rotation.set(
      dip +
        0.049 -
        0.084 * idle -
        0.09 * stretch +
        0.155 * hug +
        0.21 * peekMail -
        0.17 * toss +
        lookY * 0.23 +
        0.09 * beat +
        0.11 * crouch +
        0.13 * contact +
        pat * (0.16 + (still ? 0 : 0.077 * Math.sin(elapsed * 10))) -
        0.155 * tickle,
      lookX * 0.39 +
        (1 - idle) * 0.045 * Math.sin(t * 1.4) +
        heading * 0.09 +
        0.42 * (headLead - heading),
      -0.046 +
        0.067 * Math.sin(t * 1.9) +
        0.2 * tilt * (1 - point) -
        wave * 0.11 +
        0.12 * contact +
        0.076 * lookX +
        0.063 * sway -
        0.15 * beat +
        (playful ? -0.28 : 0.19) * pat +
        0.083 * giggle +
        0.145 * flap,
    );
    // Look up at the moon, blink into daylight, or tip the head for a photo.
    head.rotation.x -= 0.32 * moon + 0.16 * stretchUp;
    if (!still) head.rotation.x += groove * 0.13 * Math.sin(t * 18);
    head.rotation.y += 0.26 * groove;
    head.rotation.z += 0.24 * peek - 0.16 * moon + 0.1 * wiggle;
    head.rotation.x +=
      0.225 * sleep -
      0.14 * stir -
      0.305 * yawn +
      0.16 * settle -
      0.03 * breath;
    head.rotation.z += 0.29 * sleep - 0.12 * stir - 0.185 * yawn + 0.1 * settle;
    head.rotation.x +=
      0.21 * snooze + 0.12 * preen * Math.sin(ageIdle * 9) - 0.1 * nuzzle;
    head.rotation.z +=
      side * 0.24 * snooze +
      side * 0.21 * shy +
      nuzzle * 0.15 * Math.sin(t * 5) -
      0.21 * lean;
    head.rotation.z += 0.13 * pawHold;
    head.rotation.x += 0.055 * sniff + 0.028 * velocity - 0.34 * recoil;
    head.position.z -= 0.24 * recoil;
    head.rotation.z += 0.17 * boop - 0.085 * reachDown;
    head.rotation.x += 0.19 * reachDown + music * (0.07 + 0.075 * scratch);
    if (carried.visible)
      presentProp(
        handoff.section,
        t,
        contact + toss,
        beat,
        layout?.skill ?? "",
        heartOutput,
        typing,
        spin[0] + (scratchSide < 0 ? scratch * 1.34 : 0),
        spin[1] + (scratchSide > 0 ? scratch * 1.34 : 0),
      );
    const talk = intro
      ? 2.02 * yawn
      : still || crossing
        ? 0
        : Math.max(speech.current?.(now) ?? 0, boop * 0.53);
    chin.position.y = -0.252 - talk * 0.117 - 0.098 * tickle - 0.045 * giggle;
    bill.position.y = -0.201 + 0.019 * talk;
    // Bridge the upper and lower bill as they part, including belly laughs.
    const opening = Math.max(talk, tickle + 0.35 * giggle);
    mouth.visible = opening > 0.025;
    mouth.position.y = (bill.position.y + chin.position.y) / 2;
    mouth.scale.y = 0.04 + 0.072 * opening;
    mouth.scale.x = 0.132 - 0.027 * yawn;
    mouth.position.z = 1.066 + 0.032 * yawn;
    tongue.visible = opening > 0.61;
    if (tongue.visible) {
      tongue.position.y = chin.position.y + 0.068;
      tongue.scale.y = 0.034 * smooth(opening, 0.61, 1.18);
    }
    chin.rotation.x = talk * 0.23;
    bill.rotation.x = -0.21 * talk - 0.12 * sniff;
    bill.position.y += 0.017 * sniff;

    if (!intro && !still && t > nextBlink) {
      blinkAt = t;
      nextBlink = t + 2.1 + Math.random() * 4.3;
    }
    const blink =
      still || intro ? 1 : Math.min(1, Math.abs(t - blinkAt - 0.095) * 11);
    for (const {
      eye,
      wing,
      palm,
      posePaw,
      foot,
      sign,
      lid,
      pupil,
      badge,
    } of sides) {
      const paw = gait.feet[sign < 0 ? 0 : 1];
      const { lift, load, roll } = paw;
      foot.position.set(
        paw.x,
        0.204 -
          0.013 * load +
          0.2 * lift +
          0.14 * Math.max(0, sign * beat) +
          0.15 * Math.max(0, sign * flap),
        paw.z,
      );
      foot.rotation.x =
        0.135 + 0.48 * roll - 0.115 * lift - 0.28 * Math.max(0, sign * beat);
      foot.rotation.y = sign * (0.24 - 0.17 * travel);
      // Spread the toes as weight settles on a planted foot.
      foot.scale.x = 1 + 0.055 * load - 0.025 * lift;
      foot.scale.y = 1 - 0.064 * load;
      const kick =
        wiggleFeet * (still ? 0.8 : 0.5 + sign * 0.5 * Math.sin(elapsed * 11));
      foot.position.z += 0.53 * sleep + 0.46 * kick;
      foot.position.x += sign * (0.085 * sleep + 0.08 * kick);
      foot.position.y += 0.184 * sleep + 0.245 * kick;
      foot.rotation.x -= 1.47 * sleep + 0.14 * rise + 1.38 * kick;
      foot.rotation.z = sign * (0.1 * sleep + 0.16 * kick);
      if (sign === side) {
        const tapToe = toes * Math.sin(ageIdle * 7) ** 2;
        foot.position.y += 0.168 * tapToe;
        foot.position.z += 0.275 * tapToe;
        foot.rotation.x -= 0.83 * tapToe;
      }
      const hand = sign === (home ? 1 : facing) ? wave : 0;
      const raised = sign < 0 ? 1 - swap : swap;
      const up = raised * reach;
      const present = sign === 1 ? launch : 0;
      // The medal hangs from its ribbon. Both paws can move freely.
      // Two-handed items stay cradled until the downward reach.
      const holding =
        about + mail * (1 - tossMail) + music + graduate + 0.89 * focus;
      const keyPress = typing * (0.5 + sign * 0.5 * Math.sin(age * 21));
      const pointing = sign === pointingSide ? point : 0;
      const flutterHand = both ? Math.abs(flap) : Math.max(0, sign * flap);
      const held = Math.max(0, sign * pawHold);
      const shaking = shake ? flutterHand : 0;
      // Rotate about the shoulder, then swing the raised flipper forward
      // for contact. The other wing balances the weight shift.
      wing.rotation.set(
        -0.14 -
          1.04 * holding -
          0.32 * hug +
          sign * travel * (1 - holding) * 0.49 * Math.cos(step - 0.18) -
          0.08 * beat -
          0.17 * keyPress,
        -sign * (0.19 * hand + 0.3 * up + 0.67 * contact * up),
        sign *
          (0.47 +
            0.052 * Math.sin(t * 2 + sign * 0.3) +
            travel * (1 - holding) * 0.32 +
            flutterHand *
              (sign === -1
                ? 1.68
                : 1.38 + 0.28 * Math.sin(elapsed * (playful ? 13 : 9))) -
            holding * 0.99 -
            0.16 * hug +
            (sign === 1 ? 1.15 : 0.37) * tossMail +
            joy * (0.52 + 0.29 * Math.sin(sentAge * 20)) +
            0.56 * tickle +
            0.22 * giggle -
            0.21 * pat +
            stretch * (0.81 + 0.12 * Math.sin(t * 12)) +
            crouch * 0.27 +
            dance * (music ? 0.06 : 0.75) +
            sign * (music ? 0.1 : 0.52) * beat +
            hand * (1.61 + 0.36 * Math.sin(waveTime * 7.5)) +
            up * 1.88 +
            toss * 0.07 +
            focus * 0.46 -
            0.12 * keyPress),
        "YXZ",
      );
      // Trace the near arc of the selected record with the wrist. The other
      // paw rides the mixer while the headphones move with the beat.
      const mix = music * (1 - affection) * (1 - pointing);
      const onDisc = sign === scratchSide;
      wing.rotation.x += mix * (0.1 + (onDisc ? 0.09 * scratch : 0.055 * beat));
      wing.rotation.z +=
        mix *
        (onDisc ? sign * 0.13 + 0.22 * scratch : -sign * 0.16 + 0.14 * beat);
      wing.rotation.x -= 0.31 * reachDown;
      wing.rotation.z -= sign * reachDown * 0.21;
      // Match the projected angle from shoulder to card. Compensate for
      // the body turn so the pointing flipper stays in front of the coat.
      wing.rotation.z = T.MathUtils.lerp(
        wing.rotation.z,
        sign * (Math.PI / 2 - T.MathUtils.clamp(aim, -1.12, 1.12)),
        pointing,
      );
      // Release the prop with the pointing flipper so it extends
      // sideways instead of reaching forward toward the camera.
      wing.rotation.x += 1.04 * holding * pointing;
      wing.rotation.y -= pointing * root.rotation.y;
      wing.scale.y =
        1 + 0.15 * pointing + 0.09 * hand + 0.08 * up + 0.11 * up * contact;
      wing.position.x = sign * 0.907;
      wing.position.y =
        1.395 +
        0.12 * up +
        0.07 * hand +
        0.15 * toss +
        0.04 * music -
        0.13 * graduate;
      wing.position.y -=
        0.19 * reachDown + focus * 0.26 * (1 - pointing) - 0.06 * keyPress;
      wing.position.z =
        0.294 +
        0.415 * holding +
        0.52 * up * contact +
        0.16 * hand +
        0.19 * mix;
      wing.position.x -= 0.095 * reachDown;
      wing.rotation.z +=
        sign *
        (1 - holding) *
        (1 - pointing) *
        (1 - up) *
        (1.15 * stretchUp + 0.48 * moon + 0.55 * bounce + 0.25 * wiggle);
      // The second wing follows slightly later. Fold both around the belly.
      const wingTime = t - (sign === 1 ? 0.21 : 0);
      const reachUp = intro
        ? smooth(wingTime, 3.56, 5.16) * (1 - smooth(wingTime, 5.88, 7.04))
        : 0;
      if (sign === -1) {
        const slap = (flutterHand - shaking) * envelope(elapsed, 0.12, 0.8);
        wing.rotation.y += 0.78 * slap;
        wing.position.z += 0.46 * slap;
        wing.scale.y += 0.19 * slap;
      }
      wing.position.z += sleep * 0.46 + 0.34 * reachUp;
      wing.position.y += reachUp * 0.14 - sleep * 0.085;
      wing.rotation.z += sign * (reachUp * 1.43 - sleep * 1.16 + 0.19 * settle);
      wing.rotation.x -= sleep * 0.96 + 0.25 * reachUp;
      wing.rotation.z +=
        sign * (bob * 0.63 + (sign === side ? preen * 1.58 : 0));
      wing.rotation.x -= 0.74 * snooze + (sign === side ? preen * 0.68 : 0);
      // Tuck the flippers over the cheeks, peeking out one eye first.
      const tuck =
        Math.max(cuddle, nuzzle, shy) * (1 - holding) * (1 - pointing);
      wing.position.z += 0.63 * tuck;
      wing.rotation.x -= 1.57 * tuck;
      wing.rotation.z -= sign * (0.77 * tuck + 0.41 * shy);
      wing.position.y += 0.24 * shy;
      // Offer the palm on a hold. Dragging raises or lowers the paw, then
      // a short handshake follows the release instead of a second wave.
      const givePaw = Math.max(held, shaking);
      wing.rotation.z = T.MathUtils.lerp(
        wing.rotation.z,
        sign * (1.15 - 0.56 * pull + 0.2 * Math.sin(elapsed * 14) * shaking),
        givePaw,
      );
      wing.rotation.x -= 0.74 * givePaw;
      wing.rotation.z += sign * 0.42 * recoil;
      wing.position.z += 0.25 * givePaw;
      // Empty paws curl in against the belly. The pads show only when
      // offering a gesture, with the fingertips opening last.
      const openArms = five * (1 - pointing) * (1 - affection);
      wing.rotation.z +=
        sign * (1 - raised) * openArms * (0.63 + 0.14 * Math.sin(t * 3));
      const offer = Math.max(
        hand,
        up,
        openArms,
        flutterHand,
        held,
        joy,
        pointing * 0.9,
        0.92 * reachUp,
      );
      const open = smooth(offer, 0.03, 0.94);
      const loose = 0.1 * (1 + Math.sin(t * 2.5 + sign));
      const curl =
        (1 - smooth(open, 0.22, 0.96)) *
        (0.79 + 0.18 * sleep - loose - 0.3 * pointing);
      posePaw(open, curl);
      palm.rotation.x = -0.18 - 0.07 * curl + 0.15 * givePaw + 0.28 * open;
      palm.rotation.z = sign * (-0.11 * curl + 0.045 * sway - 0.06 * hand);
      const width =
        0.96 + 0.12 * open + 0.06 * Math.max(held, contact * up, flutterHand);
      palm.scale.set(width, 1, width);
      if (present) {
        // Cup the presenting paw upward and clear the headphone with the wrist.
        wing.position.x += 0.33 * present;
        wing.position.y -= 0.18 * present;
        wing.rotation.z = T.MathUtils.lerp(wing.rotation.z, Math.PI / 2, present);
        palm.rotation.y = T.MathUtils.lerp(
          palm.rotation.y,
          -1.5 * Math.PI,
          present,
        );
        palm.rotation.z *= 1 - present;
        palm.rotation.x *= 1 - present;
      }
      const smile = Math.max(
        shy * (sign === side ? 1 - smooth(ageIdle, 0.63, 0.88) : 1),
        sunshine * (1 - smooth(eventAge, 0.48, 0.8)),
        sign === 1 ? peek * envelope(eventAge, 0.26, 1.04) : 0,
        bounce,
        smileIdle,
        wiggleFeet * (sign === 1 ? 0.5 : 1),
        still ? 0 : boop * envelope(elapsed, 0.34, 1.3),
        dip * 4,
        joy,
        pat,
        tickle,
        flutterHand,
        hug,
        dance * 0.94,
        catchCap,
        sign === -1 && heartOutput ? envelope(age, 0.64, 1.42) : 0,
        sign === -1 ? contact : 0,
        sign === 1 && waveTime < 0.94 && waveTime > 0.64 ? wave : 0,
      );
      const eyeTime = t - (sign === 1 ? 0.085 : 0);
      const awake = intro
        ? Math.max(
            sign === 1 ? 0.49 * stir : 0,
            smooth(eyeTime, 6.61, 7.34) *
              (1 - 0.91 * (1 - smooth(Math.abs(eyeTime - 7.55), 0, 0.22))),
          )
        : 1 - snooze;
      lid.visible = awake < 0.11 || smile > 0.73;
      lid.scale.y = intro || snooze > 0.85 ? -0.77 : 1;
      eye.visible = !lid.visible;
      eye.scale.x = 1.1 + 0.05 * watch;
      pupil.scale.x = 0.17 + 0.008 * (nuzzle + Math.abs(pawHold) + sniff);
      lid.scale.x = 1.1;
      eye.rotation.y = sign * 0.29 + eyeX * 0.17;
      eye.rotation.x = eyeY * 0.14;
      pupil.position.x =
        eyeX * 0.015 + lookX * 0.006 - sign * (typing * 0.012 + boop * 0.018);
      pupil.position.y =
        0.016 +
        0.022 * moon -
        eyeY * 0.014 -
        lookY * 0.005 +
        toss * 0.016 -
        0.022 * typing;
      badge.material.emissive
        .setRGB(0.6, 0.32, 0.08)
        .multiplyScalar(0.14 + 0.85 * Math.abs(beat) + 0.74 * contact);
      eye.scale.y =
        0.065 +
        1.028 *
          awake *
          blink *
          (1 - 0.78 * crouch + 0.13 * watch + 0.1 * typing + 0.13 * boop);
    }
    if (danceStart !== null) {
      dancePose(Math.max(0, now - danceStart));
    }
    // The randomized strands are evenly distributed. Skip subpixel
    // detail in the smaller section guide, keeping full detail in the hero.
    const detailWidth = pose?.parentElement?.hasAttribute("data-guiding")
      ? canvas.width
      : canvasWidth;
    const density = home ? 1 : Math.min(1, Math.max(0.35, detailWidth / 480));
    const fraction = walking ? Math.min(density, 1 / 3) : density;
    for (const coat of coats) {
      const vertices = coat.attributes.position.count;
      coat.setDrawRange(0, 3 * Math.floor((vertices * fraction) / 3));
    }
    for (const { fitArm } of sides) fitArm();
    rocket.visible = launch > 0;
    if (rocket.visible) {
      // fitArm has resolved both local matrices. Follow the pad in torso
      // space so the rocket stays upright as the wrist rolls underneath it.
      const { hand, palm, wing } = sides[1];
      const returning = age >= 1.55;
      const lift = returning ? 0 : flight;
      const size = 1.18 * smooth(launch, 0, 0.64);
      const base = returning ? smooth(age, 1.55, 1.99) : 1;
      rocket.position.copy(hand.position);
      rocket.position.z += 0.17;
      rocket.position.applyMatrix4(palm.matrix).applyMatrix4(wing.matrix);
      rocket.position.x += 0.33 * lift;
      rocket.position.y += 0.35 * size * base + 2.44 * lift * lift;
      rocket.rotation.z =
        -0.13 * lift -
        (1 - launch) * 0.77 +
        0.055 * envelope(age, 0, 0.58) * Math.sin(44 * age);
      rocket.scale.setScalar(size * base * (1 - lift));
      flame.visible = lift > 0 && lift < 1;
      flame.scale.y = 0.19 + 0.07 * Math.sin(t * 47);
    }
    fitLegs();
    shadow.update(night);
    const slap =
      (touch === "left" || (both && touch === "right")) && !shake && !still;
    flash.update(
      sides[five && highFiveRight ? 1 : 0].wing,
      slap ? elapsed : five ? age : 10,
    );
    renderer.render(scene, camera);
    if (danceStart !== null && !renderer.getContext().isContextLost())
      onDanceFrame();
    if (!rendered) {
      rendered = true;
      onFirstFrame();
    }
  }
  function refresh() {
    cancelAnimationFrame(frame);
    if (visible && (!covered || !rendered)) draw(performance.now(), true);
  }
  const dialogs = new MutationObserver(() => {
    const open = !!document.querySelector("dialog[open]");
    if (open === covered) return;
    covered = open;
    refresh();
  });
  dialogs.observe(document.body, {
    subtree: true,
    attributes: true,
    attributeFilter: ["open"],
  });
  const viewport = new IntersectionObserver(([entry]) => {
    if (visible === entry.isIntersecting) return;
    visible = entry.isIntersecting;
    refresh();
  });
  viewport.observe(button);
  const resize = new ResizeObserver(() => {
    if (
      canvasWidth === button.clientWidth &&
      renderer.domElement.height ===
        Math.floor(button.clientHeight * renderer.getPixelRatio())
    )
      return;
    canvasWidth = button.clientWidth;
    renderer.setSize(canvasWidth, button.clientHeight, false);
    refresh();
  });
  // Start the hero directly. Observers only manage later resizes and pauses.
  renderer.setSize(canvasWidth, button.clientHeight, false);
  refresh();
  resize.observe(button);
  smallScreen.addEventListener("change", updateDensity);
  function track(e: PointerEvent) {
    if (!e.isPrimary) return;
    const horizontal = e.clientX - pressX;
    if (scratching)
      drag = T.MathUtils.clamp(horizontal / (canvasWidth * 0.1), -1, 1);
    const flipper = pending === "left" || pending === "right";
    if (
      pressed &&
      e.pointerType === "touch" &&
      (pending === "head" || flipper) &&
      Math.abs(horizontal) > 12 &&
      Math.abs(horizontal) > Math.abs(e.clientY - pressY)
    )
      stroked = true;
    if (pressed && flipper)
      pull = T.MathUtils.clamp(
        (stroked ? -Math.abs(horizontal) : e.clientY - pressY) /
          (0.18 * canvasWidth),
        -1,
        1,
      );
    if (pressed && pending === "head")
      stroke = T.MathUtils.clamp(
        (e.clientX - pressX) / (0.16 * canvasWidth),
        -1,
        1,
      );
    // A touch has no hover phase. Follow the fingertip during a stroke
    // and let native vertical pans cancel the gesture.
    if (motion.matches) return;
    pointer = { x: e.clientX, y: e.clientY };
    pointerAt = time;
  }
  function forgetPointer() {
    pointer = undefined;
    scratching = false;
    pressed = false;
  }
  let resetPose = 0;
  // Resolve the hit before the button chooses the matching line.
  function greet(event: MouseEvent) {
    if (danceStart !== null) {
      pending = undefined;
      event.stopPropagation();
      return;
    }
    wake(false);
    window.clearTimeout(resetPose);
    preview = false;
    const rubbed = stroked;
    const zone = event.detail || rubbed ? pending : undefined;
    pending = undefined;
    stroked = false;
    // Meet the paw that was tapped. Long holds still get a handshake.
    const highFive =
      pose?.dataset.chapter === "hacktoberfest" &&
      !pose.hasAttribute("data-crossing");
    highFiveRight = highFive && zone === "right";
    if (
      zone &&
      !(
        highFive &&
        (zone === "left" || zone === "right") &&
        !rubbed &&
        performance.now() - heldSince < 380
      )
    ) {
      event.preventDefault();
      touch = zone;
      const now = performance.now();
      excited = lastZone === zone && now - touchedAt < 2400;
      shake =
        (zone === "left" || zone === "right") &&
        (rubbed || now - heldSince >= 380);
      both =
        !shake &&
        now - touchedAt < 2200 &&
        ((zone === "left" && lastZone === "right") ||
          (zone === "right" && lastZone === "left"));
      lastZone = shake ? undefined : zone;
      touchedAt = now;
      greeting = -10000;
      cuddled = zone === "head" && (rubbed || now - heldSince >= 480);
      if (!motion.matches && (zone === "belly" || zone === "head"))
        velocity += 0.68;
      button.dataset.touch = cuddled
        ? "cuddle"
        : shake
          ? "shake"
          : both
            ? "both"
            : zone;
      resetPose = window.setTimeout(() => {
        touch = undefined;
        delete button.dataset.touch;
        if (motion.matches) refresh();
      }, 1550);
    } else {
      touch = undefined;
      delete button.dataset.touch;
      greeting = performance.now();
      if (motion.matches) resetPose = window.setTimeout(refresh, 1950);
    }
    if (motion.matches) refresh();
  }
  window.addEventListener("contact-corrected", nod);
  window.addEventListener("blur", forgetPointer);
  document.documentElement.addEventListener("pointerleave", forgetPointer);
  window.addEventListener("pointermove", track);
  motion.addEventListener("change", refresh);
  button.addEventListener("pointerdown", press);
  window.addEventListener("pointerup", release);
  window.addEventListener("pointercancel", release);
  button.addEventListener("click", greet, true);
  button.addEventListener("dance", startDance);
  button.addEventListener("cancel-dance", cancelDance);
  document.addEventListener("visibilitychange", refresh);
  window.addEventListener("pageshow", refresh);
  button.addEventListener("guide-cue", react);
  button.addEventListener("mail-sent", celebrateMail);
  button.addEventListener("guide-stop", pointToSection);
  button.addEventListener("guide-aim", refresh);
  return () => {
    cancelAnimationFrame(frame);
    window.clearTimeout(resetPose);
    window.clearTimeout(finishStroke);
    button.removeEventListener("cancel-dance", cancelDance);
    document.removeEventListener("visibilitychange", refresh);
    window.removeEventListener("pageshow", refresh);
    button.removeEventListener("dance", startDance);
    themeObserver.disconnect();
    button.removeEventListener("guide-cue", react);
    dialogs.disconnect();
    viewport.disconnect();
    smallScreen.removeEventListener("change", updateDensity);
    resize.disconnect();
    window.removeEventListener("contact-corrected", nod);
    window.removeEventListener("blur", forgetPointer);
    document.documentElement.removeEventListener("pointerleave", forgetPointer);
    window.removeEventListener("pointermove", track);
    motion.removeEventListener("change", refresh);
    button.removeEventListener("pointerdown", press);
    window.removeEventListener("pointerup", release);
    window.removeEventListener("pointercancel", release);
    button.removeEventListener("click", greet, true);
    button.removeEventListener("mail-sent", celebrateMail);
    button.removeEventListener("guide-stop", pointToSection);
    button.removeEventListener("guide-aim", refresh);
    root.traverse((mesh) => {
      if (mesh instanceof T.Mesh) {
        if (mesh instanceof T.InstancedMesh) mesh.dispose();
        mesh.geometry.dispose();
        mesh.material.dispose();
      }
    });
    flash.dispose();
    shadow.dispose();
    renderer.dispose();
  };
}
