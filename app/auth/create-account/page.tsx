import Heading from "@/src/shared/components/typography/Heading";
import { Metadata } from "next";
import { generatePAgeTitle } from "@/src/shared/utils/Metadata";
import RegisterForm from "@/src/features/auth/components/RegisterForm";
import Link from "next/link";

export const metadata: Metadata = {
  title: generatePAgeTitle("Crear Cuenta")
}

export default function RegisterPage() {
  return (
    <>
      <Heading level={1}>Crear Cuenta</Heading>
      <RegisterForm />
      <nav className="mt-20 flex justify-between">
        <Link href={'/auth/login'} className="font-bold">Iniciar sesión</Link>
        <Link href={'/auth/forgot-password'} className="font-bold">Olvidé mi contraseña</Link>
      </nav>
    </>
  )
}