import { createClientAction } from "@/app/actions";
import { AppHeader } from "@/components/app-header";
import { PROJECT_TYPES } from "@/lib/constants";

export default function NuevoClientePage() {
  return (
    <>
      <AppHeader title="Nuevo cliente" />
      <main className="mx-auto max-w-xl px-4 py-4">
        <form action={createClientAction} className="card space-y-3">
          <input className="field" name="name" placeholder="Nombre del cliente" required />
          <input className="field" name="contactName" placeholder="Contacto" />
          <input className="field" name="phone" placeholder="Teléfono" />
          <input className="field" name="email" type="email" placeholder="Correo" />
          <input className="field" name="whatsappUrl" placeholder="Link del grupo de WhatsApp" />
          <input className="field" name="projectName" placeholder="Nombre del primer proyecto" />
          <select className="field" name="projectType" defaultValue="sitio">
            {PROJECT_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
          <input className="field" name="domain" placeholder="Dominio" />
          <input className="field" name="liveUrl" placeholder="URL en vivo" />
          <input className="field" name="hosting" placeholder="Hostinger o cPanel" />
          <input className="field" name="startedAt" type="date" />
          <textarea className="field min-h-24" name="notes" placeholder="Notas" />
          <button className="btn btn-primary w-full" type="submit">
            Guardar expediente
          </button>
        </form>
      </main>
    </>
  );
}
