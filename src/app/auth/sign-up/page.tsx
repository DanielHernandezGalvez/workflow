"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";

export default function SignUpPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(formData: FormData) {
    setPending(true);
    setError("");
    const { error: authError } = await authClient.signUp.email({
      name: String(formData.get("name") ?? ""),
      email: String(formData.get("email") ?? ""),
      password: String(formData.get("password") ?? ""),
    });
    setPending(false);
    if (authError) {
      setError(authError.message || "No se pudo crear la cuenta.");
      return;
    }
    router.push("/hoy");
    router.refresh();
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4">
      <p className="text-xs uppercase tracking-[0.18em] text-muted">Wolf 360</p>
      <h1 className="mt-2 text-3xl font-semibold">Crear tu acceso</h1>
      <form action={onSubmit} className="card mt-6 space-y-3">
        <input className="field" name="name" placeholder="Tu nombre" required />
        <input className="field" name="email" type="email" placeholder="Correo" required />
        <input
          className="field"
          name="password"
          type="password"
          placeholder="Contraseña de 8+ caracteres"
          minLength={8}
          required
        />
        {error ? <p className="text-sm text-warn">{error}</p> : null}
        <button className="btn btn-primary w-full" disabled={pending} type="submit">
          {pending ? "Creando…" : "Crear cuenta"}
        </button>
      </form>
      <p className="mt-4 text-sm text-muted">
        ¿Ya tienes cuenta?{" "}
        <Link className="text-accent" href="/auth/sign-in">
          Entrar
        </Link>
      </p>
    </main>
  );
}
