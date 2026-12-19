import type { SpeechClock } from "./PenguinSpeech";
import { createPicker, type TouchZone } from "./penguinTouch";
import { createRocket, highFiveFlash, keepsakes } from "./penguinAccessories";
import * as T from "three";
import { createPenguin, yieldToPage } from "./penguinModel";

export async function mountPenguin(
  canvas: HTMLCanvasElement,
  button: HTMLButtonElement,
  speech: SpeechClock,
  signal: AbortSignal,
  onFirstFrame: () => void,
) {
  await yieldToPage();
  signal.throwIfAborted();
  const model = await createPenguin();
  signal.throwIfAborted();
  await yieldToPage();
  signal.throwIfAborted();
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  await yieldToPage();
  if (signal.aborted) {
    renderer.dispose();
    signal.throwIfAborted();
  }
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-2.4, 2.4, 3.56, -0.28, 0.1, 30);
  camera.position.set(0, 1.22, 10);
  camera.rotation.x = -0.122;
  const { root, torso, head, sides, bill, chin, mouth, glasses, cap, bug } =
    model;
  const { rocket, flame } = createRocket();
  root.add(rocket);
  head.userData.zone = "head";
  torso.userData.zone = "belly";
  for (const { wing, sign } of sides)
    wing.userData.zone = sign < 0 ? "left" : "right";
  for (const prop of [bug, cap, glasses]) prop.userData.action = true;
  const { heart, letter } = keepsakes(torso);
  const pick = createPicker(root, camera, canvas);
  const flash = highFiveFlash(scene);
  const coats: T.BufferGeometry[] = [];
  root.traverse((part) => {
    if (part instanceof T.Mesh && part.geometry.name === "coat")
      coats.push(part.geometry);
  });
  const key = new T.DirectionalLight(0xffeee4, 2.18);
  key.position.set(-4, 6, 5);
  const rim = new T.DirectionalLight(0xb8baff, 3.75);
  rim.position.set(3, 4, -4);
  scene.add(root, key, rim, new T.HemisphereLight(0xfffaff, 0xffdfed, 1.86));

  // Compile programs before the first animated frame while the poster is visible.
  try {
    await yieldToPage();
    await renderer.compileAsync(scene, camera);
    signal.throwIfAborted();
  } catch (error) {
    renderer.dispose();
    throw error;
  }
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const smooth = T.MathUtils.smoothstep;
  let frame = 0,
    last = 0,
    time = 0,
    greeting = -10000;
  let targetX = 0,
    targetY = 0,
    lookX = 0,
    lookY = 0;
  let visible = false;
  let rendered = false;
  // Integrate travel and gaze in seconds so slow frames do not change the choreography.
  let preview = true;
  let arrival = 0,
    travel = 0,
    stride = 0,
    pathX = NaN,
    entryX = -0.38,
    heading = 0,
    lastMove = 0,
    lastScroll = scrollY,
    pathY = NaN,
    lastChapter = "",
    alongLane = 0,
    idleTilt = 0,
    idleStretch = 0,
    point = 0,
    aim = 0,
    headLead = 0;
  let pointer: { x: number; y: number } | undefined;
  let eyeX = 0,
    eyeY = 0;
  let pending: TouchZone | undefined;
  let touch: TouchZone | undefined;
  let touchedAt = -10000;
  let pointerAt = -10,
    pressed = false,
    crouch = 0,
    hatScale = 1;
  const damp = T.MathUtils.damp;
  const pose = button.parentElement;
  function press(event: PointerEvent) {
    pending = pick(event);
    if (event.pointerType === "touch") pointer = undefined;
    pressed = true;
  }
  function release() {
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
    preview = pose?.dataset.chapter !== "contacts";
    arrival = time;
    greeting = -10000;
    if (motion.matches) refresh();
  }
  let canvasWidth = button.clientWidth;
  function draw(now: number) {
    const still = motion.matches;
    if (!still) frame = requestAnimationFrame(draw);
    const crossing = !!pose?.hasAttribute("data-crossing");
    const walking = !!pose?.hasAttribute("data-walking");
    if (
      !still &&
      now - last <
        (speech.current ||
        walking ||
        Math.abs(heading) > 0.01 ||
        time < 3 ||
        now - noddedAt < 650 ||
        now - greeting < 2400 ||
        now - touchedAt < 1700 ||
        time - pointerAt < 0.45 ||
        time - arrival < 2.4
          ? 14
          : 30)
    )
      return;
    const dt = Math.min((now - last) / 1000, 0.1);
    time += dt;
    last = now;
    const t = still ? 0 : time;
    const chapter = pose?.dataset.chapter ?? "home";
    const facing = pose?.dataset.side === "left" ? 1 : -1;
    const home = chapter === "home";
    const x = Number(pose?.dataset.pathX);
    const unit = Number(pose?.dataset.unit) || button.clientWidth;
    const previousX = entryX;
    entryX =
      still || !home || greeting > 0 ? 0 : -0.38 * (1 - smooth(t, 0, 0.56));
    const dx = home
      ? entryX - previousX
      : crossing && Number.isFinite(pathX)
        ? ((x - pathX) * 4.8) / unit
        : 0;
    // In longer sections the guide follows a vertical margin. March
    // in depth here without displacing the caption or the action props.
    const y = Number(pose?.dataset.pathY);
    const dy =
      !home &&
      !crossing &&
      chapter === lastChapter &&
      Number.isFinite(pathY) &&
      scrollY !== lastScroll
        ? ((y - pathY) * 1.55) / unit
        : 0;
    alongLane = still
      ? 0
      : damp(alongLane, dy && Math.abs(dy) < 3 ? Math.sign(dy) : 0, 12, dt);
    pathY = y;
    lastChapter = chapter;
    pathX = x;
    const direction = entryX < 0 ? 1 : Number(pose?.dataset.heading) || 0;
    // The gaze leads the shoulders into a turn. Feet settle before
    // the head turns back to the visitor on a pause.
    if (scrollY !== lastScroll || walking || entryX !== 0) lastMove = t;
    if (scrollY !== lastScroll || walking) touch = undefined;
    lastScroll = scrollY;
    const idleTime = t - lastMove;
    const pivot = direction && heading * direction < 0;
    heading = still
      ? 0
      : damp(heading, direction, pivot ? 9 : direction ? 14 : 8, dt);
    headLead = still ? 0 : damp(headLead, direction, 24, dt);
    // One step is 0.56 model units. Measure translation in camera space,
    // so even a slow wheel or a reversal keeps the stance foot stationary.
    const distance = Math.abs(dx || dy);
    const lastStep = Math.floor(stride);
    if (distance < 4.8) stride += (dx || dy) / 0.56;
    if (
      !still &&
      pose?.hasAttribute("data-trail") &&
      lastStep !== Math.floor(stride)
    ) {
      const print = document.createElement("i");
      print.setAttribute("aria-hidden", "true");
      print.className = "webbed-print";
      print.style.left =
        (pose.dataset.pathX
          ? x - (pose.parentElement?.getBoundingClientRect().left ?? 0)
          : 0) + "px";
      print.style.top =
        Number(pose.dataset.pathY) -
        scrollY -
        (pose.parentElement?.getBoundingClientRect().top ?? 0) -
        unit * 0.059 +
        (lastStep % 2 ? 4 : -4) +
        "px";
      print.style.rotate = direction * 90 + (lastStep % 2 ? 12 : -12) + "deg";
      pose.before(print);
      print.animate(
        [{ opacity: 0 }, { opacity: 0.38, offset: 0.25 }, { opacity: 0 }],
        { duration: 940, easing: "ease-out" },
      ).onfinish = () => print.remove();
    }
    travel = still
      ? 0
      : damp(
          travel,
          distance > 0.0001 ? 1 : walking ? travel : 0,
          distance > 0.0001 ? 35 : 14,
          dt,
        );
    const step = stride * Math.PI;
    const sway = travel * Math.sin(step);
    const tapAge = still || crossing ? 10 : (now - greeting) / 1000;
    const since = home && arrival === 0 ? t - 0.91 : t - arrival;
    const envelope = (v: number, start: number, end: number) =>
      smooth(v, start, start + 0.26) * (1 - smooth(v, end - 0.38, end));
    const elapsed = (now - touchedAt) / 1000;
    const affection = touch
      ? still
        ? 0.85
        : smooth(elapsed, 0, 0.14) * (1 - smooth(elapsed, 1.04, 1.52))
      : 0;
    const pat = touch === "head" ? affection : 0;
    const tickle = touch === "belly" ? affection : 0;
    const flap =
      touch === "left" ? -affection : touch === "right" ? affection : 0;
    const giggle = still ? 0 : tickle * Math.sin(elapsed * 22);
    // Preview once per arrival. A pat can interrupt the action, and
    // selecting the prop or the caption replays it from the beginning.
    const explaining = !crossing && pose?.dataset.aimX !== undefined;
    const dxCard = Number(pose?.dataset.aimX) || 0;
    const dyCard = Number(pose?.dataset.aimY) || 0;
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
      preview && !still && !crossing && chapter !== "hacktoberfest"
        ? since
        : tapAge;
    const tap = envelope(tapAge, 0, 2.08);
    const reaction = explaining ? 0 : Math.max(cue, tap);
    // Let explicit gestures finish. Between them, glance at the
    // visitor, tilt inquisitively and occasionally do a sleepy stretch.
    const resting = still ? 0 : smooth(idleTime, 0.06, 0.32);
    const idle = resting * (1 - reaction) * (1 - affection);
    const cycle = idleTime % 9.6;
    const tiltTarget =
      idle * (envelope(cycle, 0.48, 1.92) - 0.76 * envelope(cycle, 5.62, 7.04));
    idleTilt = damp(idleTilt, tiltTarget, 16, dt);
    idleStretch = damp(idleStretch, idle * envelope(cycle, 3.03, 4.38), 16, dt);
    const tilt = still ? 0 : idleTilt;
    const stretch = still || !home || pointer ? 0 : idleStretch;
    const smileIdle = pointer || !home ? 0 : idle * envelope(cycle, 3.31, 4.2);
    const show = (id: string) => (chapter === id && !crossing ? 1 : 0);
    const wave = show("home") * reaction;
    const waveTime = tapAge < 2.1 ? tapAge : since;
    const about = show("about"),
      mail = show("contacts");
    const hug = about * (still ? 0.75 : envelope(age, 0.06, 1.94));
    const pulse = hug * Math.sin(age * 13);
    heart.visible = !!about;
    heart.position.set(0, 0.87 + 0.115 * hug, 1.08 + 0.12 * hug);
    heart.scale.setScalar(1 + 0.16 * hug + 0.069 * pulse);
    heart.rotation.z = 0.1 * Math.sin(3 * t);
    const sentAge = (now - sentAt) / 1000;
    const joy = still ? 0 : mail * envelope(sentAge, 0.36, 1.55);
    // Two little hops while the envelope is airborne.
    root.position.y = 0.13 * joy * Math.sin((sentAge - 0.36) * 6.2) ** 2;
    const tossMail = mail * envelope(age, 0.1, 1.77);
    const air = smooth(age, 0.26, 1.54);
    const arc = 4 * air * (1 - air);
    letter.visible = !!mail;
    letter.position.set(
      1.61 * arc,
      0.86 + 1.66 * arc + 0.076 * Math.sin(t * 3),
      1.14,
    );
    letter.rotation.z = -0.11 + air * Math.PI * 2;
    letter.rotation.y = 0.34 * arc;
    const holding = about + mail * (1 - tossMail);
    const five = show("hacktoberfest");
    const contact =
      five * smooth(age, 0.06, 0.29) * (1 - smooth(age, 0.36, 0.72));
    const reach = five * (0.9 + 0.1 * reaction);
    const dance =
      show("my-fun-facts") * (still ? 0.54 : 0.18 + 0.82 * reaction);
    const beat = dance * Math.sin(t * 9);
    const focus = show("skills");
    glasses.visible = bug.visible = !!focus;
    const land = explaining ? 0 : focus * envelope(age, 0.27, 1.99);
    const flutter = focus * Math.sin(land * Math.PI);
    bug.position.set(
      0.87 * (1 - land) + 0.22 * flutter,
      0.85 - 0.87 * land + 0.32 * flutter + 0.024 * Math.cos(t * 5),
      0.48 + 0.7 * land + 0.39 * flutter,
    );
    bug.rotation.set(0, 0.36 * Math.sin(t * 4), -0.81 + 0.81 * land);
    const graduate = show("education");
    cap.visible = !!graduate;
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
    cap.position.y = 1.16 + 0.43 * toss;
    cap.rotation.z = -0.14 + 0.32 * toss;
    cap.rotation.y =
      -0.2 + (explaining ? 0 : Math.PI * 2 * smooth(age, 0.28, 1.3));
    const launch = explaining ? 0 : show("projects");
    const flight = smooth(age, 0.32, 1.24);
    rocket.visible = !!launch;
    rocket.position.set(
      1.68 + 0.33 * flight,
      1.88 + 2.44 * flight * flight + 0.032 * Math.sin(t * 4),
      0.43,
    );
    rocket.rotation.z = -0.08 - 0.13 * flight;
    rocket.scale.setScalar(1 - flight + smooth(age, 1.55, 1.99));
    if (age > 1.4) {
      rocket.position.set(1.68, 1.88 + 0.032 * Math.sin(t * 4), 0.43);
      rocket.rotation.z = -0.08;
    }
    flame.visible = age < 1.28;
    flame.scale.y = 0.19 + 0.07 * Math.sin(t * 47);
    const watch = launch * envelope(age, 0.15, 1.61);
    crouch = still ? 0 : damp(crouch, pressed ? 1 : 0, 16, dt);
    // Keep the last viewport pointer location across scrolls, then aim
    // from the new position even if the mouse hasn't moved.
    const attention = explaining
      ? 1
      : pointer
        ? resting * (1 - affection) * (1 - reaction)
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
    } else if (pointer && attention) {
      const rect = canvas.getBoundingClientRect();
      targetX = Math.tanh(
        (pointer.x - rect.left - rect.width * 0.5) /
          Math.max(96, rect.width * 0.4),
      );
      targetY = Math.tanh(
        (pointer.y - rect.top - rect.height * 0.39) /
          Math.max(86, rect.height * 0.42),
      );
    }
    // Pupils find the target before the heavier head catches up.
    eyeX = damp(eyeX, attention * targetX, 24, dt);
    eyeY = damp(eyeY, attention * targetY, 24, dt);
    const curiosity = Math.sin(t * 1.43) * Math.sin(t * 0.74);
    const gazeX =
      attention * targetX +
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
            focus * (0.6 - land) * (1 - idle)) *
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
          (attention * targetY + (1 - idle) * 0.25 * Math.sin(t * 1.84)) *
            (1 - reaction) -
            mail * arc * 0.65 -
            watch * flight -
            toss * 0.7 +
            0.5 * land,
          8,
          dt,
        );
    root.position.x = entryX;
    root.rotation.y =
      heading * 1.24 +
      facing * alongLane * 0.38 +
      ((home ? -0.14 : facing * 0.13) * (1 - idle) + lookX * 0.13) *
        (1 - Math.abs(heading)) *
        (1 - five);
    torso.position.x = 0.072 * sway + 0.084 * beat - 0.062 * contact;
    torso.position.y =
      0.058 * travel * Math.sin(step) ** 2 + 0.054 * Math.abs(beat);
    torso.rotation.z =
      -0.071 * sway +
      0.019 * Math.sin(t * 2) +
      0.059 * wave +
      0.11 * beat +
      0.08 * contact +
      0.054 * giggle -
      0.085 * flap;
    torso.scale.y =
      1 +
      0.011 * Math.sin(t * 3) +
      0.029 * stretch -
      0.12 * crouch -
      0.035 * travel -
      0.07 * catchCap -
      0.076 * hug -
      0.045 * contact -
      0.071 * pat -
      0.046 * tickle +
      0.031 * giggle;
    torso.scale.x = 1 + 0.05 * crouch + 0.051 * tickle;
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
        0.155 * hug -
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
        0.11 * beat +
        0.19 * pat +
        0.083 * giggle +
        0.145 * flap,
    );
    const talk = still || crossing ? 0 : (speech.current?.(now) ?? 0);
    chin.position.y = -0.252 - talk * 0.117 - 0.098 * tickle - 0.045 * giggle;
    bill.position.y = -0.201 + 0.019 * talk;
    // Bridge the upper and lower bill as they part, including belly laughs.
    const opening = Math.max(talk, tickle + 0.35 * giggle);
    mouth.visible = opening > 0.025;
    mouth.position.y = (bill.position.y + chin.position.y) / 2;
    mouth.scale.y = 0.04 + 0.072 * opening;
    chin.rotation.x = talk * 0.23;
    bill.rotation.x = -0.21 * talk;

    const blink = Math.min(
      1,
      Math.abs(((t + 0.6) % 3.64) - 1.76) * 9,
      Math.abs((t % 8.24) - 5.26) * 11,
    );
    for (const { eye, wing, foot, sign, lid, pupil, badge } of sides) {
      // Stance travels backwards at ground speed. Swing returns twice the
      // stride with zero relative velocity at toe-off and touchdown.
      const phase = T.MathUtils.euclideanModulo(stride + (sign < 0 ? 1 : 0), 2);
      const swing = Math.max(0, phase - 1);
      const offset = 0.56 * (0.5 - phase + 2 * smooth(swing, 0, 1)) * travel;
      const lift = travel * Math.sin(Math.PI * swing) ** 2;
      foot.position.set(
        sign * 0.45 +
          (crossing || home ? offset * Math.cos(root.rotation.y) : 0),
        0.12 +
          0.187 * lift +
          0.14 * Math.max(0, sign * beat) +
          0.15 * Math.max(0, sign * flap),
        0.39 + offset * (crossing || home ? Math.sin(root.rotation.y) : 1),
      );
      foot.rotation.x =
        lift * 0.47 * Math.cos(Math.PI * swing) * (direction || alongLane) -
        0.28 * Math.max(0, sign * beat);
      const hand = sign === (home ? 1 : facing) ? wave : 0;
      const up = sign === -1 ? reach : 0;
      const present = sign === 1 ? launch : 0;
      const pointing = sign === pointingSide ? point : 0;
      const flutterHand = Math.max(0, sign * flap);
      // Rotate about the shoulder, then swing the raised flipper forward
      // for contact. The other wing balances the weight shift.
      wing.rotation.set(
        -0.14 -
          1.04 * holding -
          0.32 * hug +
          sign * travel * 0.48 * Math.cos(step) -
          0.26 * beat -
          0.42 * focus,
        -sign * (0.19 * hand + 0.3 * up + 0.67 * contact * up),
        sign *
          (0.52 +
            0.076 * Math.sin(t * 2) +
            travel * 0.32 +
            flutterHand * (0.47 + 0.21 * Math.sin(elapsed * 12)) -
            holding * 0.99 -
            0.16 * hug +
            (sign === 1 ? 1.15 : 0.37) * tossMail +
            joy * (0.52 + 0.29 * Math.sin(sentAge * 20)) +
            0.56 * tickle +
            0.22 * giggle -
            0.21 * pat +
            stretch * (0.81 + 0.12 * Math.sin(t * 12)) +
            crouch * 0.27 +
            dance * 0.75 +
            sign * 0.52 * beat +
            hand * (1.61 + 0.36 * Math.sin(waveTime * 11)) +
            up * 1.88 +
            present * 0.99 +
            toss * 1.3 +
            focus * (sign === 1 ? 0.46 : 0)),
        "YXZ",
      );
      // Match the projected angle from shoulder to card. Compensate for
      // the body turn so the pointing flipper stays in front of the coat.
      wing.rotation.z = T.MathUtils.lerp(
        wing.rotation.z,
        sign * (Math.PI / 2 - aim),
        pointing,
      );
      // Release the envelope with the pointing flipper so it extends
      // sideways instead of reaching forward toward the camera.
      wing.rotation.x += 1.04 * holding * pointing;
      wing.rotation.y -= pointing * root.rotation.y;
      wing.scale.y =
        1 + 0.36 * pointing + 0.16 * hand + 0.13 * up + 0.27 * up * contact;
      wing.position.y = 1.395 + 0.12 * up + 0.07 * hand;
      wing.position.z =
        0.16 + 0.45 * holding + 0.52 * up * contact + 0.16 * hand;
      const smile = Math.max(
        smileIdle,
        dip * 4,
        joy,
        pat,
        tickle,
        flutterHand,
        hug,
        dance * 0.94,
        catchCap,
        sign === -1 ? contact : 0,
        sign === 1 && waveTime < 0.94 && waveTime > 0.64 ? wave : 0,
      );
      lid.visible = smile > 0.73;
      eye.visible = !lid.visible;
      eye.scale.x = 1 + 0.08 * watch;
      eye.rotation.y = sign * 0.29 + eyeX * 0.17;
      eye.rotation.x = eyeY * 0.14;
      pupil.position.x = eyeX * 0.015 + lookX * 0.006 - sign * land * 0.028;
      pupil.position.y =
        0.016 - eyeY * 0.014 - lookY * 0.005 + toss * 0.016 - 0.022 * land;
      badge.material.emissive
        .setRGB(0.6, 0.32, 0.08)
        .multiplyScalar(0.14 + 0.85 * Math.abs(beat) + 0.74 * contact);
      eye.scale.y =
        0.065 + 0.935 * blink * (1 - 0.78 * crouch + 0.13 * watch + 0.1 * land);
    }
    // The randomized strands are evenly distributed. Skip subpixel
    // detail in the smaller section guide, keeping full detail in the hero.
    const density = home ? 1 : Math.min(1, Math.max(0.35, canvasWidth / 480));
    const fraction = walking ? Math.min(density, 1 / 3) : density;
    for (const coat of coats) {
      const vertices = coat.attributes.position.count;
      coat.setDrawRange(0, 3 * Math.floor((vertices * fraction) / 3));
    }
    if (entryX || button.style.getPropertyValue("--step")) {
      button.style.setProperty(
        "--step",
        entryX ? (root.position.x / 4.8) * 100 + "%" : "",
      );
    }
    flash.update(sides[0].wing, five ? age : 10);
    renderer.render(scene, camera);
    if (!rendered) {
      rendered = true;
      onFirstFrame();
    }
  }
  function refresh() {
    cancelAnimationFrame(frame);
    if (visible) draw(performance.now());
  }
  const viewport = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    refresh();
  });
  viewport.observe(button);
  const resize = new ResizeObserver(() => {
    canvasWidth = button.clientWidth;
    renderer.setSize(canvasWidth, button.clientHeight, false);
    refresh();
  });
  resize.observe(button);
  function track(e: PointerEvent) {
    if (e.pointerType === "touch" || motion.matches) return;
    pointer = { x: e.clientX, y: e.clientY };
    pointerAt = time;
  }
  function forgetPointer() {
    pointer = undefined;
    pressed = false;
  }
  let resetPose = 0;
  function greet(event: MouseEvent) {
    window.clearTimeout(resetPose);
    preview = false;
    const zone = event.detail ? pending : undefined;
    pending = undefined;
    // The offered high five remains a direct tap on that flipper.
    if (
      zone &&
      !(
        zone === "left" &&
        pose?.dataset.chapter === "hacktoberfest" &&
        !pose.hasAttribute("data-crossing")
      )
    ) {
      event.preventDefault();
      touch = zone;
      touchedAt = performance.now();
      greeting = -10000;
      button.dataset.touch = zone;
      resetPose = window.setTimeout(() => {
        touch = undefined;
        delete button.dataset.touch;
        if (motion.matches) refresh();
      }, 1550);
    } else {
      touch = undefined;
      delete button.dataset.touch;
      greeting = performance.now();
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
  button.addEventListener("click", greet);
  button.addEventListener("mail-sent", celebrateMail);
  button.addEventListener("guide-stop", pointToSection);
  button.addEventListener("guide-aim", refresh);
  return () => {
    cancelAnimationFrame(frame);
    window.clearTimeout(resetPose);
    viewport.disconnect();
    resize.disconnect();
    window.removeEventListener("contact-corrected", nod);
    window.removeEventListener("blur", forgetPointer);
    document.documentElement.removeEventListener("pointerleave", forgetPointer);
    window.removeEventListener("pointermove", track);
    motion.removeEventListener("change", refresh);
    button.removeEventListener("pointerdown", press);
    window.removeEventListener("pointerup", release);
    window.removeEventListener("pointercancel", release);
    button.removeEventListener("click", greet);
    button.removeEventListener("mail-sent", celebrateMail);
    button.removeEventListener("guide-stop", pointToSection);
    button.removeEventListener("guide-aim", refresh);
    root.traverse((mesh) => {
      if (mesh instanceof T.Mesh) {
        mesh.geometry.dispose();
        mesh.material.dispose();
      }
    });
    flash.dispose();
    renderer.dispose();
  };
}
