import { cn } from '@/lib/utils';

interface TableScrollProps {
  children: React.ReactNode;
  className?: string;
  minWidth?: string;
}

/** Horizontal scroll wrapper for wide data tables */
export function TableScroll({
  children,
  className,
  minWidth = '640px',
}: TableScrollProps) {
  return (
    <div className={cn('-mx-1 overflow-x-auto px-1 [&_table]:table-premium', className)}>
      <div style={{ minWidth }}>{children}</div>
    </div>
  );
}

interface DataTableProps extends React.TableHTMLAttributes<HTMLTableElement> {
  children: React.ReactNode;
}

export function DataTable({ children, className, ...props }: DataTableProps) {
  return (
    <table className={cn('table-premium', className)} {...props}>
      {children}
    </table>
  );
}
