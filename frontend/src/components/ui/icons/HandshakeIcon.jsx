export const HandshakeIcon = ({ size = 24, color = 'currentColor', className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
    className={className}>
    <path d="M11 12l-3 3 1 1 3-3" />
    <path d="M13 10l3-3-1-1-3 3" />
    <path d="M6 13l-3 3 2 2 3-3" />
    <path d="M15 6l3-3-2-2-3 3" />
    <path d="M9 15l2 2" />
    <path d="M3 20l1 1" />
    <path d="M12 8l4 4c.5.5 1.5.5 2 0l2-2c.5-.5.5-1.5 0-2l-5-5c-.5-.5-1.5-.5-2 0L9 7" />
    <path d="M7 12l-4 4 3 3 4-4" />
  </svg>
);
