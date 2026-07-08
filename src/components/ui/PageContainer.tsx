import { cn } from '@/lib/utils';

interface PageContainerProps {
  children: React.ReactNode;
  className?: string;
}

export function PageContainer({ children, className }: PageContainerProps) {
  return (
    <div className={cn('mx-auto w-full max-w-content px-4 py-5 sm:px-5 lg:px-6 lg:py-8', className)}>
      {children}
    </div>
  );
}
