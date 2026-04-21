import { Button } from './button';

export const ErrorState = ({ message, onRetry, className = '' }) => (
  <div className={`flex flex-col items-center justify-center py-16 px-8 text-center ${className}`}>
    <div className="w-14 h-14 rounded-full bg-negative-muted flex items-center justify-center mb-4">
      <svg className="w-7 h-7 text-negative" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="9" strokeWidth="1.5" />
        <line x1="12" y1="8" x2="12" y2="12" strokeWidth="1.75" strokeLinecap="round" />
        <circle cx="12" cy="16" r="0.5" fill="currentColor" strokeWidth="1" />
      </svg>
    </div>
    <h3 className="font-heading text-md font-semibold text-foreground mb-1.5">
      Something went wrong
    </h3>
    <p className="text-sm text-muted-foreground max-w-xs mb-6">
      {message || 'Could not load data. Please try again.'}
    </p>
    {onRetry && (
      <Button onClick={onRetry} variant="outline" size="sm">Try again</Button>
    )}
  </div>
);
