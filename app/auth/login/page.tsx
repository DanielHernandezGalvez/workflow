import { Metadata } from "next";
import Heading from "@/components/typography/Heading";
import { generatePAgeTitle } from "@/src/shared/utils/Metadata";
import LoginForm from "@/src/features/auth/components/LoginForm";

export const metadata: Metadata = {
  title: generatePAgeTitle("Iniciar Sesión")
}

export default function LoginPage() {
  return (
    <>
      <Heading level={1}>Iniciar Sesión</Heading>

      <LoginForm />
    </>
  )
}