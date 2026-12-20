// The thumb uses the same rendered model as the hero without a second canvas.
export default function PolarSwitch() {
  return (
    <span className="mode-rail" aria-hidden="true">
      <svg viewBox="0 0 88 36" className="polar-sky" preserveAspectRatio="none">
        <g className="day-sky">
          <circle cx="65" cy="13" r="10" fill="#fff4b4" opacity=".4" />
          <circle
            cx="65"
            cy="13"
            r="7"
            fill="#ffdd67"
            stroke="#fffad0"
            strokeWidth=".8"
          />
          <path
            d="M39 13h17a3 3 0 0 0-4-3 5 5 0 0 0-9 0q-4-1-4 3"
            fill="white"
          />
        </g>
        <g className="night-sky">
          <path d="M21 5a8 8 0 1 0 9 10A8 8 0 0 1 21 5" fill="#fff6ce" />
          <path d="m36 5 1 3 3 1-3 1-1 3-1-3-3-1 3-1Z" fill="#f0ffd4" />
          <circle cx="8" cy="17" r="1" fill="white" />
          <circle cx="46" cy="15" r="1" fill="white" />
          <circle cx="30" cy="4" r=".8" fill="white" />
        </g>
        <path
          fill="var(--ridge)"
          d="M0 28 11 20 21 26 37 14 54 28 62 24 74 14 88 25V36H0Z"
        />
        <path
          fill="var(--snow)"
          d="m28 21 9-7 9 7-7-2-2 3-3-3Zm39 0 7-7 8 6-6-2-2 3-2-3Z"
        />
        <path fill="var(--ice)" d="M0 25Q23 34 45 27T88 28V36H0Z" />
        <path fill="var(--snow)" d="M0 28Q24 24 44 31T88 27V36H0Z" />
      </svg>
      <span className="polar-traveller">
        <span />
      </span>
    </span>
  );
}
