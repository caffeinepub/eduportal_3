import { Skeleton } from "@/components/ui/skeleton";

export function CardSkeleton() {
  return (
    <div className="rounded-xl border border-border bg-card p-6 space-y-4">
      <Skeleton className="h-5 w-2/3 bg-muted" />
      <Skeleton className="h-3 w-full bg-muted" />
      <Skeleton className="h-3 w-4/5 bg-muted" />
      <div className="flex items-center gap-2 pt-2">
        <Skeleton className="h-6 w-16 rounded-full bg-muted" />
        <Skeleton className="h-8 w-24 rounded-md bg-muted ml-auto" />
      </div>
    </div>
  );
}

export function SubjectCardSkeleton() {
  return (
    <div className="rounded-xl border border-border bg-card p-6 space-y-3">
      <Skeleton className="h-6 w-1/2 bg-muted" />
      <Skeleton className="h-3 w-full bg-muted" />
      <Skeleton className="h-3 w-3/4 bg-muted" />
      <Skeleton className="h-9 w-full rounded-md bg-muted mt-2" />
    </div>
  );
}

export function ContentItemSkeleton() {
  return (
    <div
      className="rounded-xl border border-border bg-card p-5 space-y-3"
      data-ocid="content.loading_state"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-2 flex-1">
          <Skeleton className="h-5 w-3/4 bg-muted" />
          <Skeleton className="h-3 w-full bg-muted" />
          <Skeleton className="h-3 w-2/3 bg-muted" />
        </div>
        <Skeleton className="h-8 w-24 rounded-md bg-muted flex-shrink-0" />
      </div>
      <div className="flex items-center gap-2">
        <Skeleton className="h-5 w-14 rounded-full bg-muted" />
        <Skeleton className="h-3 w-24 bg-muted ml-auto" />
      </div>
    </div>
  );
}

interface PageSkeletonProps {
  count?: number;
}

export function GridSkeleton({ count = 6 }: PageSkeletonProps) {
  return (
    <div
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
      data-ocid="grid.loading_state"
    >
      {Array.from({ length: count }, (_, i) => `sk-${i}`).map((key) => (
        <SubjectCardSkeleton key={key} />
      ))}
    </div>
  );
}
