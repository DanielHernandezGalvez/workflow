import { FormSkeleton } from "@/components/skeleton";

export default function Loading() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4">
      <div className="card">
        <FormSkeleton rows={3} />
      </div>
    </main>
  );
}
