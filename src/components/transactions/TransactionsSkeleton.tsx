import { Skeleton } from "../ui/Skeleton";

export function TransactionsSkeleton() {
  return (
    <div aria-busy="true">
      <span className="sr-only" role="status">Carregando transações...</span>

      <div className="page-header">
        <Skeleton width={260} height={56} />
        <Skeleton width={180} height={46} />
      </div>

      <div className="filters">
        <Skeleton height={46} />
      </div>

      <Skeleton height={520} />
    </div>
  );
}