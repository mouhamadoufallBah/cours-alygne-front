import { Loader2 } from "lucide-react";

export default function AsyncState({
  loading,
  error,
  empty = false,
  loadingFallback = <Loader2 className="animate-spin mx-auto my-10" />,
  emptyMessage = "Aucune donnée disponible.",
  errorMessage,
  onRetry,
  children,
}) {
  if (loading) return loadingFallback;
  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-destructive font-medium">{errorMessage || error}</p>
        {onRetry && (
          <button onClick={onRetry} className="mt-3 text-sm underline">
            Réessayer
          </button>
        )}
      </div>
    );
  }
  if (empty) {
    return <p className="text-center text-muted-foreground py-12">{emptyMessage}</p>;
  }
  return children;
}