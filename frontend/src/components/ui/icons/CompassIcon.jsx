export const CompassIcon = ({ size = 24, color = 'currentColor', className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
    className={className}>
    <circle cx="12" cy="12" r="9" />
    <polygon points="16.24,7.76 14.12,14.12 7.76,16.24 9.88,9.88" fill="currentColor" fillOpacity="0.15" />
    <polygon points="16.24,7.76 14.12,14.12 7.76,16.24 9.88,9.88" />
    <circle cx="12" cy="12" r="1" fill={color} />
  </svg>
);
