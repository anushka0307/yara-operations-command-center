import { Card, CardHeader } from '@/components/features/shared/Card';

interface DetailSectionProps {
  title: string;
  children: React.ReactNode;
  className?: string;
  action?: React.ReactNode;
  description?: string;
}

export function DetailSection({ title, children, className, action, description }: DetailSectionProps) {
  return (
    <Card className={className} padding="md">
      <CardHeader title={title} description={description} action={action} />
      {children}
    </Card>
  );
}

interface DetailFieldProps {
  label: string;
  children: React.ReactNode;
}

export function DetailField({ label, children }: DetailFieldProps) {
  return (
    <div>
      <dt className="text-meta font-medium uppercase tracking-wide">{label}</dt>
      <dd className="mt-1.5 text-sm font-medium text-slate-900 dark:text-slate-100">{children}</dd>
    </div>
  );
}

export function DetailGrid({ children }: { children: React.ReactNode }) {
  return <dl className="grid grid-cols-1 gap-5 sm:grid-cols-2">{children}</dl>;
}
