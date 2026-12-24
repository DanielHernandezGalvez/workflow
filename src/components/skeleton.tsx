export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`skeleton ${className}`} />;
}

export function FormSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-4" aria-hidden="true">
      {Array.from({ length: rows }).map((_, index) => (
        <Skeleton key={index} className="h-12 w-full rounded-2xl" />
      ))}
      <Skeleton className="h-11 w-full rounded-full" />
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="mx-auto flex max-w-xl flex-col gap-4 px-4 py-4">
      <Skeleton className="h-8 w-40 rounded-full" />
      <div className="card space-y-4">
        <Skeleton className="h-4 w-24 rounded-full" />
        <Skeleton className="h-6 w-3/4 rounded-full" />
        <Skeleton className="h-4 w-1/2 rounded-full" />
      </div>
      <div className="card space-y-4">
        <Skeleton className="h-4 w-28 rounded-full" />
        <Skeleton className="h-6 w-2/3 rounded-full" />
        <Skeleton className="h-4 w-1/3 rounded-full" />
      </div>
      <div className="card space-y-4">
        <Skeleton className="h-12 w-full rounded-2xl" />
        <Skeleton className="h-11 w-full rounded-full" />
      </div>
    </div>
  );
}
