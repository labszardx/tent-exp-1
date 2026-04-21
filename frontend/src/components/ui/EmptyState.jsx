import { Button } from './button';

export const EmptyState = ({
  icon: Icon,
  title,
  subtitle,
  ctaLabel,
  onCta,
  className = '',
}) => (
  <div className={`flex flex-col items-center justify-center py-16 px-8 text-center ${className}`}>
    {Icon && (
      <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-5">
        <Icon size={28} className="text-muted-foreground" />
      </div>
    )}
    <h3 className="font-heading text-md font-semibold text-foreground mb-1.5">{title}</h3>
    {subtitle && <p className="text-sm text-muted-foreground max-w-xs">{subtitle}</p>}
    {ctaLabel && onCta && (
      <Button onClick={onCta} variant="outline" className="mt-6 text-sm">
        {ctaLabel}
      </Button>
    )}
  </div>
);
