import { TentIcon } from './icons';

const sizeMap = {
  xs:  { px: 'w-6 h-6',   text: 'text-xs', icon: 12 },
  sm:  { px: 'w-8 h-8',   text: 'text-xs', icon: 14 },
  md:  { px: 'w-10 h-10', text: 'text-sm', icon: 16 },
  lg:  { px: 'w-12 h-12', text: 'text-base', icon: 18 },
  xl:  { px: 'w-16 h-16', text: 'text-lg', icon: 24 },
};

const getInitials = (name) => {
  if (!name) return '?';
  const parts = name.trim().split(' ');
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

/** TentAvatar: indigo bg + tent icon backdrop + initials overlay */
export const TentAvatar = ({ name, userId, size = 'md', className = '' }) => {
  const s = sizeMap[size] ?? sizeMap.md;
  const initials = getInitials(name);

  return (
    <div
      className={`relative flex items-center justify-center rounded-full bg-accent flex-shrink-0 ${s.px} ${className}`}
      title={name}
      aria-label={name}
    >
      <TentIcon size={s.icon} className="absolute opacity-10 text-primary" />
      <span className={`relative z-10 font-heading font-semibold text-accent-foreground ${s.text}`}>
        {initials}
      </span>
    </div>
  );
};

/** AvatarRow: shows max N avatars with +X overflow */
export const AvatarRow = ({ members = [], max = 5, size = 'sm' }) => {
  const visible = members.slice(0, max);
  const overflow = members.length - max;
  const s = sizeMap[size] ?? sizeMap.sm;

  return (
    <div className="flex -space-x-2">
      {visible.map((m) => (
        <TentAvatar key={m.userId} name={m.name} userId={m.userId} size={size}
          className="ring-2 ring-background" />
      ))}
      {overflow > 0 && (
        <div className={`flex items-center justify-center rounded-full bg-muted text-muted-foreground
          ring-2 ring-background flex-shrink-0 ${s.px} ${s.text} font-medium`}>
          +{overflow}
        </div>
      )}
    </div>
  );
};
