import { Skeleton } from "../ui/Skeleton";

export function DashboardSkeleton() {
  return (
    <div aria-busy="true">
      <span className="sr-only" role="status">Carregando dashboard...</span>

      <div className="page-header">
        <Skeleton width={260} height={56} />
        <Skeleton width={110} height={46} />
      </div>

      <div className="summary-grid">
        <Skeleton height={108} />
        <Skeleton height={108} />
        <Skeleton height={108} />
      </div>

      <div className="charts-grid">
        <Skeleton height={400} />
        <Skeleton height={400} />
      </div>
    </div>
  );
}