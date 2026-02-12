export function Spinner({ className = "" }: { className?: string }) {
  return (
    <div
      className={`h-6 w-6 animate-spin rounded-full border-2 border-zinc-300 border-t-zinc-800 ${className}`}
      role="status"
      aria-label="Loading"
    />
  );
}
