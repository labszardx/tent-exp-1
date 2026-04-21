/** Animated shimmer skeleton rows */
export const SkeletonRow = ({ lines = 2, showAvatar = true }) => (
  <div className="flex items-center gap-3 px-4 py-3">
    {showAvatar && (
      <div className="skeleton-shimmer w-10 h-10 rounded-full flex-shrink-0" />
    )}
    <div className="flex-1 space-y-2">
      <div className={`skeleton-shimmer h-4 rounded-md ${lines > 1 ? 'w-3/4' : 'w-1/2'}`} />
      {lines > 1 && <div className="skeleton-shimmer h-3 rounded-md w-1/2" />}
      {lines > 2 && <div className="skeleton-shimmer h-3 rounded-md w-1/3" />}
    </div>
    <div className="skeleton-shimmer h-5 w-16 rounded-md flex-shrink-0" />
  </div>
);

export const SkeletonCard = () => (
  <div className="bg-card border border-border rounded-xl p-4 space-y-3">
    <div className="flex items-center gap-3">
      <div className="skeleton-shimmer w-10 h-10 rounded-full" />
      <div className="flex-1 space-y-2">
        <div className="skeleton-shimmer h-4 rounded-md w-2/3" />
        <div className="skeleton-shimmer h-3 rounded-md w-1/3" />
      </div>
      <div className="skeleton-shimmer h-6 w-16 rounded-md" />
    </div>
    <div className="skeleton-shimmer h-3 rounded-md w-full" />
    <div className="skeleton-shimmer h-3 rounded-md w-4/5" />
  </div>
);

export const SkeletonList = ({ count = 6 }) => (
  <div className="divide-y divide-border">
    {Array.from({ length: count }).map((_, i) => (
      <SkeletonRow key={i} lines={2} showAvatar />
    ))}
  </div>
);
