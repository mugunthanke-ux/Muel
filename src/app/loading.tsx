import { LoadingSkeleton } from "@/components/loading-skeleton";

export default function Loading() {
  return (
    <div className="mx-auto w-full max-w-6xl p-4">
      <LoadingSkeleton />
    </div>
  );
}
