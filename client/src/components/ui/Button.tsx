import { cn } from '../../utils/cn';

export function Button({
  variant = 'ghost',
  size = 'md',
  fullWidth = false,
  disabled = false,
  children,
  className,
  ...props
}: {
  variant?: 'ghost' | 'gold' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  disabled?: boolean;
  children: React.ReactNode;
  className?: string;
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const base =
    'inline-flex items-center justify-center rounded-none border border-ink text-xs font-body uppercase tracking-widest transition-colors active:scale-[0.97]';
  const variants = {
    ghost: 'bg-transparent text-ink hover:bg-bone',
    gold: 'bg-gold text-ink border-gold hover:bg-gold-dark',
    outline: 'bg-transparent text-ink border-ink hover:bg-bone',
  } as const;
  const sizes = {
    sm: 'h-7 px-3',
    md: 'h-9 px-6',
    lg: 'h-10 px-8',
  } as const;

  return (
    <button
      disabled={disabled}
      className={cn(base, variants[variant], sizes[size], fullWidth && 'w-full', disabled && 'opacity-50 pointer-events-none', className)}
      {...props}
    >
      {children}
    </button>
  );
}
