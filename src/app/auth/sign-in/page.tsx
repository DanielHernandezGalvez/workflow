"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FormSkeleton } from "@/components/skeleton";
import { useToast } from "@/components/toast";
import { authClient } from "@/lib/auth-client";

export default function SignInPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [pending, setPending] = useState(false);

  async function onSubmit(formData: FormData) {
    setPending(true);
    const { error: authError } = await authClient.signIn.email({
      email: String(formData.get("email") ?? ""),
      password: String(formData.get("password") ?? ""),
    });
    setPending(false);
    if (authError) {
      toast(
        authError.message === "Invalid email or password"
          ? "Correo o contraseña incorrectos."
          : authError.message || "No se pudo entrar.",
        "error",
      );
      return;
    }
    toast("Sesión iniciada.", "success");
    router.push("/espacio");
    router.refresh();
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4">
      <p className="text-xs uppercase tracking-[0.18em] text-muted">Wolf 360</p>
      <h1 className="mt-2 text-3xl font-semibold">Entrar a Selftrack</h1>
      <form action={onSubmit} className="card mt-6 space-y-4">
        <div className={pending ? "hidden" : "space-y-4"}>
          <input className="field" name="email" type="email" placeholder="Correo" required />
          <input
            className="field"
            name="password"
            type="password"
            placeholder="Contraseña"
            required
          />
          <button className="btn btn-primary w-full" type="submit">
            Entrar
          </button>
        </div>
        {pending ? <FormSkeleton rows={2} /> : null}
      </form>
      <p className="mt-4 text-sm text-muted">
        ¿Primera vez?{" "}
        <Link className="text-accent" href="/auth/sign-up">
          Crear cuenta
        </Link>
      </p>
    </main>
  );
}
