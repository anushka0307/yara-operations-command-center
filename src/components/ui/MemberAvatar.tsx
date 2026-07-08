import { cn } from '@/lib/utils';
import { getInitials } from '@/lib/format';

interface MemberAvatarProps {
  name: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeClasses = {
  sm: 'h-7 w-7 text-[11px]',
  md: 'h-8 w-8 text-caption',
  lg: 'h-10 w-10 text-secondary',
};

export function MemberAvatar({ name, size = 'md', className }: MemberAvatarProps) {
  return (
    <div
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full bg-primary font-medium text-primary-foreground',
        sizeClasses[size],
        className,
      )}
      aria-hidden
    >
      {getInitials(name)}
    </div>
  );
}
