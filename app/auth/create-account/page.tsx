import Heading from "@/src/shared/components/typography/Heading";
import { Metadata } from "next";
import { generatePAgeTitle } from "@/src/shared/utils/Metadata";

export const metadata: Metadata = {
  title: generatePAgeTitle("Crear Cuenta")
}

export default function RegisterPage() {
  return (
    <>
      <Heading level={1}>Crear Cuenta</Heading>
    </>
  )
}