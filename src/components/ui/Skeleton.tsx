interface SkeletonProps {
  height: number;
  width?: number | string;
}

export function Skeleton({ height, width = "100%" }: SkeletonProps) {
  return <div className="skeleton" style={{ height, width }} aria-hidden="true" />;
}