import { TentAvatar } from '../ui/TentAvatar';
import { AmountText } from '../ui/AmountText';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { VOCAB } from '../../theme/vocabulary';

export const MemberRow = ({ member, balance = 0, isCurrentUser = false, isAdmin = false }) => (
  <div className="flex items-center gap-3 px-4 py-3 hover:bg-muted/30 transition-colors duration-150">
    <TentAvatar name={member.name} userId={member.userId} size="md" />
    <div className="flex-1 min-w-0">
      <div className="flex items-center gap-2">
        <p className="text-sm font-medium text-foreground truncate">
          {member.name}
          {isCurrentUser && <span className="text-muted-foreground font-normal"> (you)</span>}
        </p>
        {isAdmin && (
          <Badge variant="secondary" className="text-xs px-1.5 py-0 h-4">
            admin
          </Badge>
        )}
      </div>
      <p className="text-xs text-muted-foreground truncate">{member.email}</p>
    </div>
    <AmountText amount={balance} size="sm" showSign />
  </div>
);
