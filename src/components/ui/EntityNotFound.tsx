'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, FileQuestion } from 'lucide-react';
import { PageContainer } from '@/components/ui/PageContainer';
import { ROUTES } from '@/routes';

interface EntityNotFoundProps {
  entityLabel?: string;
  description?: string;
  backHref?: string;
  backLabel?: string;
  primaryHref?: string;
  primaryLabel?: string;
}

export function EntityNotFound({
  entityLabel = 'Page',
  description,
  backHref,
  backLabel = 'Go back',
  primaryHref = ROUTES.dashboard,
  primaryLabel = 'Go to dashboard',
}: EntityNotFoundProps) {
  const router = useRouter();

  return (
    <PageContainer>
      <div className="mx-auto flex max-w-lg flex-col items-center rounded-2xl border border-surface-border bg-surface px-8 py-16 text-center shadow-card dark:border-slate-700 dark:bg-slate-900/50">
        <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800">
          <FileQuestion className="h-8 w-8 text-slate-500 dark:text-slate-400" strokeWidth={1.75} />
        </div>
        <h2 className="text-page-title">{entityLabel} not found</h2>
        <p className="text-supporting mt-3">
          {description ??
            "We couldn't find what you're looking for. It may have been removed or the link is incorrect."}
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button type="button" onClick={() => (backHref ? router.push(backHref) : router.back())} className="btn-secondary">
            <ArrowLeft className="h-4 w-4" />
            {backLabel}
          </button>
          <Link href={primaryHref} className="btn-primary">
            {primaryLabel}
          </Link>
        </div>
      </div>
    </PageContainer>
  );
}
