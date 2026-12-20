export default function Logo({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" style={{ overflow: 'visible' }}>
      <circle cx="32" cy="32" r="26" fill="none" stroke="#4a4a5a" strokeWidth=".8" />
      <g className="orb">
        <path d="M15.3 12.1 A26 26 0 0 1 51.9 15.3" fill="none" stroke="url(#trA)" strokeWidth="6" strokeLinecap="round" filter="url(#fbS)" />
        <path d="M48.7 51.9 A26 26 0 0 1 12.1 48.7" fill="none" stroke="url(#trB)" strokeWidth="6" strokeLinecap="round" filter="url(#fbS)" />
        <circle cx="51.9" cy="15.3" r="6.5" fill="url(#og)" />
        <circle cx="12.1" cy="48.7" r="6.5" fill="url(#og)" />
      </g>
      <circle cx="32" cy="32" r="3.2" fill="#E9E0FF" />
    </svg>
  );
}
