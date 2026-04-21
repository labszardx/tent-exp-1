export const BackpackIcon = ({ size = 24, color = 'currentColor', className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
    className={className}>
    <path d="M9 4a3 3 0 0 1 6 0" />
    <rect x="4" y="4" width="16" height="17" rx="3" />
    <path d="M8 4v1a4 4 0 0 0 8 0V4" />
    <path d="M9 13h6" />
    <path d="M12 10v6" />
  </svg>
);
