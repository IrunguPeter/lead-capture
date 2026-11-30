import { cn } from '../../utils/cn';

export function Card({
  className,
  children,
  ...props
}: { children: React.ReactNode; className?: string } & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('border border-slate/20 bg-paper overflow-hidden', className)} {...props}>
      {children}
    </div>
  );
}
