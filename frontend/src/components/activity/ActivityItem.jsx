import { useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { getCategoryIcon } from '../../utils/categoryMatcher';
import { VOCAB } from '../../theme/vocabulary';

const TYPE_STYLES = {
  EXPENSE:    'bg-amber-500/10 text-amber-500',
  SETTLEMENT: 'bg-primary/10  text-primary',
  JOIN:       'bg-emerald-500/10 text-emerald-500',
  LEAVE:      'bg-muted text-muted-foreground',
};

export const ActivityItem = ({ activity, groupName }) => {
  const navigate  = useNavigate();
  const timeAgo   = formatDistanceToNow(new Date(activity.createdAt), { addSuffix: true });
  const typeStyle = TYPE_STYLES[activity.type] ?? TYPE_STYLES.EXPENSE;

  const icon =
    activity.type === 'SETTLEMENT' ? '🤝' :
    activity.type === 'JOIN'       ? '⛺️' :
    activity.type === 'LEAVE'      ? '🏕' :
    getCategoryIcon(activity.category ?? 'OTHER');

  const handleClick = () => {
    if (activity.groupId) navigate(`/tents/${activity.groupId}`);
  };

  return (
    <button
      onClick={handleClick}
      className="w-full flex items-start gap-3 px-4 py-3.5 hover:bg-muted/30
        transition-colors duration-150 text-left"
    >
      {/* Icon */}
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center
        text-base flex-shrink-0 mt-0.5 ${typeStyle}`}>
        {icon}
      </div>

      {/* Message */}
      <div className="flex-1 min-w-0">
        <p className="text-sm text-foreground leading-snug">{activity.message}</p>
        <div className="flex items-center gap-2 mt-0.5">
          {groupName && (
            <span className="text-xs text-muted-foreground font-medium">{groupName}</span>
          )}
          <span className="text-xs text-muted-foreground">{timeAgo}</span>
        </div>
      </div>
    </button>
  );
};
