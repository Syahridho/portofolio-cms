import { CertificateGridSkeleton } from "@/components/certificate-skeleton";

export default function Loading() {
  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <div className="space-y-2">
          <div className="h-8 w-48 animate-pulse rounded-md bg-muted" />
          <div className="h-4 w-64 animate-pulse rounded-md bg-muted" />
        </div>
        <div className="flex items-center justify-between gap-2">
          <div className="h-4 w-32 animate-pulse rounded-md bg-muted" />
          <div className="h-9 w-[220px] animate-pulse rounded-md bg-muted" />
        </div>
      </div>

      <CertificateGridSkeleton count={9} />

      <div className="flex flex-col items-center gap-2">
        <div className="h-9 w-64 animate-pulse rounded-md bg-muted" />
        <div className="h-3 w-40 animate-pulse rounded-md bg-muted" />
      </div>
    </div>
  );
}
