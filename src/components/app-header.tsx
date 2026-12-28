import Link from "next/link";

export function AppHeader({ title }: { title: string }) {
  return (
    <header className="sticky top-0 z-10 bg-background/95 px-4 py-4">
      <div className="mx-auto flex max-w-xl items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs uppercase tracking-[0.18em] text-accent">
            Selftrack
          </p>
          <h1 className="truncate text-xl font-semibold">{title}</h1>
        </div>
        <Link href="/tablero" className="btn btn-ghost px-4 text-sm">
          Tablero
        </Link>
      </div>
    </header>
  );
}
