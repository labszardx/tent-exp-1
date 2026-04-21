export const TrailIcon = ({ size = 24, color = 'currentColor', className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
    className={className}>
    <path d="M3 17c3-3 5-6 9-6s6 3 9-3" />
    <circle cx="6" cy="14" r="1" fill={color} />
    <circle cx="10" cy="11" r="1" fill={color} />
    <circle cx="14" cy="11" r="1" fill={color} />
    <circle cx="18" cy="8" r="1" fill={color} />
    <path d="M3 20h18" strokeOpacity="0.3" />
  </svg>
);
