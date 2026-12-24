"use client";

import { useRouter } from "next/navigation";
import { unstable_rethrow } from "next/navigation";
import { useRef } from "react";
import { useFormStatus } from "react-dom";
import { FormSkeleton } from "@/components/skeleton";
import { useToast } from "@/components/toast";
import type { ActionResult } from "@/lib/action-result";

type ActionFormProps = {
  action: (formData: FormData) => Promise<ActionResult | void>;
  successMessage: string;
  errorMessage?: string;
  className?: string;
  skeletonRows?: number;
  resetOnSuccess?: boolean;
  children: React.ReactNode;
};

export function ActionForm({
  action,
  successMessage,
  errorMessage = "No se pudo completar la acción.",
  className,
  skeletonRows = 4,
  resetOnSuccess = true,
  children,
}: ActionFormProps) {
  const router = useRouter();
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);

  async function onAction(formData: FormData) {
    try {
      const result = await action(formData);
      if (result && !result.ok) {
        toast(result.message, "error");
        return;
      }
      toast(result?.message || successMessage, "success");
      if (result?.redirectTo) {
        router.push(result.redirectTo);
        router.refresh();
        return;
      }
      if (resetOnSuccess) {
        formRef.current?.reset();
      }
      router.refresh();
    } catch (error) {
      unstable_rethrow(error);
      toast(error instanceof Error ? error.message : errorMessage, "error");
    }
  }

  return (
    <form
      ref={formRef}
      action={onAction}
      className={className?.includes("card") ? "card" : undefined}
    >
      <PendingGate rows={skeletonRows} layoutClassName={layoutClassName(className)}>
        {children}
      </PendingGate>
    </form>
  );
}

function layoutClassName(className?: string) {
  if (!className) return "stack";
  const layout = className
    .split(" ")
    .filter((token) => token && token !== "card")
    .join(" ");
  return layout || "stack";
}

function PendingGate({
  rows,
  layoutClassName,
  children,
}: {
  rows: number;
  layoutClassName: string;
  children: React.ReactNode;
}) {
  const { pending } = useFormStatus();
  return (
    <>
      <div className={pending ? "hidden" : layoutClassName}>{children}</div>
      {pending ? <FormSkeleton rows={rows} /> : null}
    </>
  );
}

export function SubmitButton({
  children,
  className = "btn btn-primary w-full",
  pendingLabel = "Guardando…",
  name,
  value,
}: {
  children: React.ReactNode;
  className?: string;
  pendingLabel?: string;
  name?: string;
  value?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      className={className}
      disabled={pending}
      name={name}
      type="submit"
      value={value}
    >
      {pending ? pendingLabel : children}
    </button>
  );
}
