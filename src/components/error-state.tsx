interface ErrorStateProps {
  message: string;
  rateLimitMessage?: string;
}

export function ErrorState({ message, rateLimitMessage }: ErrorStateProps) {
  return (
    <div className="rounded-xl border border-rose-300 bg-rose-50 p-4 text-rose-800 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200">
      <p className="font-semibold">Unable to load GitHub data</p>
      <p className="text-sm">{message}</p>
      {rateLimitMessage ? <p className="mt-2 text-sm">{rateLimitMessage}</p> : null}
    </div>
  );
}
