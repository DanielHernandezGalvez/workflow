"use client";

import { useState } from "react";
import { revealCredentialAction } from "@/app/actions";
import { useToast } from "@/components/toast";

type Props = {
  id: string;
  label: string;
  kind: string;
  url?: string | null;
  unlocked: boolean;
};

export function CredentialCard({ id, label, kind, url, unlocked }: Props) {
  const { toast } = useToast();
  const [revealed, setRevealed] = useState<{
    username: string;
    password: string;
    notes: string;
  } | null>(null);
  const [pending, setPending] = useState(false);

  async function reveal() {
    setPending(true);
    try {
      const data = await revealCredentialAction(id);
      setRevealed(data);
      toast("Acceso revelado por 15 segundos.", "success");
      window.setTimeout(() => setRevealed(null), 15000);
    } catch (err) {
      toast(err instanceof Error ? err.message : "No se pudo revelar.", "error");
    } finally {
      setPending(false);
    }
  }

  async function copy(value: string) {
    await navigator.clipboard.writeText(value);
    toast("Copiado al portapapeles.", "success");
  }

  return (
    <article className="card space-y-2">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-wide text-muted">{kind}</p>
          <h3 className="font-semibold">{label}</h3>
        </div>
        {url ? (
          <a className="text-sm text-accent" href={url} target="_blank">
            Abrir
          </a>
        ) : null}
      </div>
      {!unlocked ? (
        <p className="text-sm text-muted">Desbloquea la bóveda para verlo.</p>
      ) : revealed ? (
        <div className="space-y-2 text-sm">
          <p>Usuario: {revealed.username || "—"}</p>
          <p>Contraseña: {revealed.password || "—"}</p>
          {revealed.notes ? <p>{revealed.notes}</p> : null}
          <div className="flex gap-2">
            <button
              className="btn btn-ghost text-sm"
              type="button"
              onClick={() => copy(revealed.username)}
            >
              Copiar usuario
            </button>
            <button
              className="btn btn-ghost text-sm"
              type="button"
              onClick={() => copy(revealed.password)}
            >
              Copiar clave
            </button>
          </div>
        </div>
      ) : (
        <button className="btn btn-ghost text-sm" type="button" onClick={reveal} disabled={pending}>
          {pending ? "Revelando…" : "Revelar 15 s"}
        </button>
      )}
    </article>
  );
}
