import { FilterSkeleton, MetricCardSkeleton, PageHeaderSkeleton, TableSkeleton } from "@/components/ui";

export default function DashboardLoading() {
  return (
    <div className="space-y-6 animate-pulse" aria-busy="true" aria-label="Loading dashboard page">
      <span className="sr-only">Loading dashboard page...</span>
      <PageHeaderSkeleton />
      <FilterSkeleton />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <MetricCardSkeleton key={index} />
        ))}
      </div>
      <TableSkeleton rows={5} columns={6} />
      <TableSkeleton rows={4} columns={5} />
    </div>
  );
}
