export function ProductCardSkeleton() {
  return (
    <div className="card-surface rounded-3xl overflow-hidden animate-pulse">
      <div className="h-48 bg-muted/70" />
      <div className="p-4 space-y-3">
        <div className="h-4 bg-muted/70 rounded w-3/4" />
        <div className="h-3 bg-muted/70 rounded w-1/2" />
        <div className="h-6 bg-muted/70 rounded w-1/4" />
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function DashboardCardSkeleton() {
  return (
    <div className="card-surface rounded-3xl p-6 animate-pulse">
      <div className="flex items-center justify-between mb-4">
        <div className="h-4 bg-muted/70 rounded w-1/3" />
        <div className="h-8 w-8 bg-muted/70 rounded" />
      </div>
      <div className="h-8 bg-muted/70 rounded w-1/2 mb-2" />
      <div className="h-3 bg-muted/70 rounded w-2/3" />
    </div>
  );
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center space-x-4 animate-pulse">
          <div className="h-12 bg-muted/70 rounded flex-1" />
        </div>
      ))}
    </div>
  );
}
