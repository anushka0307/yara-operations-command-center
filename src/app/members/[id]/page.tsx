import { use } from 'react';
import { MemberProfilePage } from '@/components/features/members/MemberProfilePage';

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <MemberProfilePage memberId={id} />;
}
