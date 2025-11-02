import { cn } from '@/lib/utils';

interface DropletCardProps {
  children: React.ReactNode;
  className?: string;
  variant?: 'default' | 'result' | 'kpi';
}

export function DropletCard({ children, className, variant = 'default' }: DropletCardProps) {
  const variantStyles = {
    default: 'p-6',
    result: 'p-8',
    kpi: 'p-6 text-center',
  };

  return (
    <div
      className={cn(
        'glass-droplet rounded-3xl transition-all duration-300',
        'hover:shadow-2xl hover:scale-[1.02]',
        variantStyles[variant],
        className
      )}
    >
      {children}
    </div>
  );
}
