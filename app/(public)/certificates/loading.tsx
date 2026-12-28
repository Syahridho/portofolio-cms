import { CertificateGridSkeleton } from "@/components/certificate-skeleton";

export default function Loading() {
  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <div className="h-8 w-40 animate-pulse rounded-md bg-muted" />
        <div className="h-4 w-64 animate-pulse rounded-md bg-muted" />
      </div>
      <CertificateGridSkeleton count={6} />
      <div className="flex justify-center">
        <div className="h-9 w-28 animate-pulse rounded-md bg-muted" />
      </div>
    </div>
  );
}
