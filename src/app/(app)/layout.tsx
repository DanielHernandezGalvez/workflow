import { Suspense } from "react";
import { BottomNav } from "@/components/bottom-nav";

export const instant = false;

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-full pb-32">
      {children}
      <Suspense fallback={null}>
        <BottomNav />
      </Suspense>
    </div>
  );
}
