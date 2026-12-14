import MinimalFrame from "@/components/ui/layout/MinimalFrame";
import NamespacesPageSkeleton from '@/components/ui/feedback/skeletons/NamespacesPageSkeleton';

export default function Loading() {
  return (
    <MinimalFrame>
      <NamespacesPageSkeleton />
    </MinimalFrame>
  );
}
