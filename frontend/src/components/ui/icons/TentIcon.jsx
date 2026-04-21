export const TentIcon = ({ size = 24, color = 'currentColor', className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
    className={className}>
    {/* Main tent body */}
    <path d="M2 20L8 6l4 3 4-3 6 14H2z" />
    {/* Door opening */}
    <path d="M10 20v-4a2 2 0 0 1 4 0v4" />
    {/* Ground line */}
    <line x1="1" y1="20" x2="23" y2="20" strokeOpacity="0.5" />
    {/* Peak accent */}
    <path d="M12 4l1.5 2" strokeWidth="1" strokeOpacity="0.6" />
  </svg>
);
