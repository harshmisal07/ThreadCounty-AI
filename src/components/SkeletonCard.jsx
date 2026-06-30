export function SkeletonCard({ className = "" }) {
  return (
    <div className={`bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden ${className}`}>
      <div className="h-44 animate-shimmer" />
      <div className="p-4 space-y-3">
        <div className="h-4 animate-shimmer rounded-lg w-3/4" />
        <div className="h-3 animate-shimmer rounded-lg w-1/2" />
        <div className="grid grid-cols-2 gap-2">
          <div className="h-10 animate-shimmer rounded-lg" />
          <div className="h-10 animate-shimmer rounded-lg" />
          <div className="h-10 animate-shimmer rounded-lg" />
          <div className="h-10 animate-shimmer rounded-lg" />
        </div>
        <div className="h-8 animate-shimmer rounded-lg" />
      </div>
    </div>
  );
}

export function SkeletonStat({ className = "" }) {
  return (
    <div className={`bg-slate-900 rounded-2xl border border-slate-800 p-5 ${className}`}>
      <div className="w-8 h-8 animate-shimmer rounded-xl mb-3" />
      <div className="h-3 animate-shimmer rounded w-20 mb-2" />
      <div className="h-8 animate-shimmer rounded w-16" />
    </div>
  );
}

export function SkeletonText({ lines = 3, className = "" }) {
  return (
    <div className={`space-y-2 ${className}`}>
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className="h-4 animate-shimmer rounded"
          style={{ width: i === lines - 1 ? "60%" : "100%" }}
        />
      ))}
    </div>
  );
}

export function SkeletonRow() {
  return (
    <div className="flex items-center gap-3 p-4">
      <div className="w-12 h-12 rounded-lg animate-shimmer shrink-0" />
      <div className="flex-1 space-y-2">
        <div className="h-4 animate-shimmer rounded w-3/4" />
        <div className="h-3 animate-shimmer rounded w-1/2" />
      </div>
      <div className="w-16 h-6 animate-shimmer rounded" />
    </div>
  );
}

export default SkeletonCard;
