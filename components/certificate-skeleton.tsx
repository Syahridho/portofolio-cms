import { Skeleton } from "@/components/ui/skeleton";

export function CertificateCardSkeleton() {
  return (
    <div className="group relative overflow-hidden rounded-lg">
      <div className="aspect-video w-full overflow-hidden bg-muted">
        <Skeleton className="h-full w-full rounded-none" />
      </div>
    </div>
  );
}

export function CertificateGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <CertificateCardSkeleton key={i} />
      ))}
    </div>
  );
}
