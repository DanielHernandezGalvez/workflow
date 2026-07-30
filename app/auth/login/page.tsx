import { Metadata } from "next";
import Heading from "@/components/typography/Heading";
import { generatePAgeTitle } from "@/src/shared/utils/Metadata";
import LoginForm from "@/src/features/auth/components/LoginForm";
import Link from "next/link";

export const metadata: Metadata = {
  title: generatePAgeTitle("Iniciar Sesión")
}

export default function LoginPage() {
  return (
    <>
      <Heading level={1}>Iniciar Sesión</Heading>

      <LoginForm />

      <nav className="mt-20 flex justify-between">
        <Link href={'/auth/create-account'} className="font-bold">Crear Cuenta</Link>
        <Link href={'/auth/forgot-password'} className="font-bold">Olvidé mi contraseña</Link>
      </nav>
    </>
  )
}