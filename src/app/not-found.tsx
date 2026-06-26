import { EntityNotFound } from '@/components/ui/EntityNotFound';
import { ROUTES } from '@/routes';

export default function NotFound() {
  return (
    <EntityNotFound
      entityLabel="Page"
      description="The page you're looking for doesn't exist or may have been moved."
      primaryHref={ROUTES.dashboard}
      primaryLabel="Go to dashboard"
    />
  );
}
