import Link from "next/link";
import { signOutAction } from "@/app/actions";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { AppHeader } from "@/components/app-header";
import { requireSession } from "@/lib/session";

export default async function MasPage() {
  const session = await requireSession();

  return (
    <>
      <AppHeader title="Más" />
      <main className="mx-auto flex max-w-xl flex-col gap-3 px-4 py-4">
        <p className="text-sm text-muted">{session.user.email}</p>
        <Link href="/productividad" className="card block font-semibold">
          Productividad
        </Link>
        <Link href="/bandeja" className="card block font-semibold">
          Bandeja
        </Link>
        <Link href="/buscar" className="card block font-semibold">
          Buscar
        </Link>
        <ActionForm
          action={signOutAction}
          successMessage="Sesión cerrada."
          skeletonRows={1}
          resetOnSuccess={false}
        >
          <SubmitButton className="btn btn-ghost w-full">Cerrar sesión</SubmitButton>
        </ActionForm>
      </main>
    </>
  );
}
