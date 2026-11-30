import { cn } from '../../utils/cn';

export function Input({
  leftIcon,
  label,
  className,
  ...props
}: {
  leftIcon?: React.ReactNode;
  label?: string;
  className?: string;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="space-y-1">
      {label && (
        <label className="label">{label}</label>
      )}
      <div className="relative">
        {leftIcon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate">
            {leftIcon}
          </div>
        )}
        <input
          className={cn(
            'w-full border border-slate/30 bg-paper text-ink font-body text-sm py-3.5 px-4 placeholder-slate/40 transition-colors focus:border-gold focus:ring-1 focus:ring-gold',
            leftIcon && 'pl-10',
            className
          )}
          {...props}
        />
      </div>
    </div>
  );
}
