export function EmptyState() {
  return (
    <section className="rounded-xl border border-dashed border-slate-300 p-6 text-center dark:border-slate-700">
      <h2 className="text-lg font-semibold">Analyze your GitHub contributions</h2>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
        Search by GitHub username to view profile metrics, pull request analytics, repository health, and
        unofficial contribution readiness signals.
      </p>
    </section>
  );
}
