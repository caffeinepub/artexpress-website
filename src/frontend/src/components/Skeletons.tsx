import { Skeleton } from "@/components/ui/skeleton";

export function ArtworkCardSkeleton() {
  return (
    <div className="border border-gold/20 rounded bg-surface-1 overflow-hidden">
      <Skeleton className="w-full h-64 bg-surface-3 animate-pulse" />
      <div className="p-4 space-y-2">
        <Skeleton className="h-5 w-3/4 bg-surface-3" />
        <Skeleton className="h-4 w-1/2 bg-surface-3" />
        <Skeleton className="h-4 w-1/3 bg-surface-3" />
      </div>
    </div>
  );
}

export function ArtistCardSkeleton() {
  return (
    <div className="flex flex-col items-center gap-3">
      <Skeleton className="w-24 h-24 rounded-full bg-surface-3" />
      <Skeleton className="h-5 w-32 bg-surface-3" />
      <Skeleton className="h-4 w-48 bg-surface-3" />
      <Skeleton className="h-4 w-40 bg-surface-3" />
    </div>
  );
}
