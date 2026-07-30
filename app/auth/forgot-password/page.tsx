import ForgotPasswordForm from '@/src/features/auth/components/ForgotPasswordForm'
import Heading from '@/src/shared/components/typography/Heading'
import { generatePAgeTitle } from '@/src/shared/utils/Metadata'
import { Metadata } from 'next'
import Link from 'next/link'
import React from 'react'

export const metadata : Metadata = {
    title: generatePAgeTitle("Reestablecer contraseña")
}

export default function page() {
  return (
    <>
        <Heading>Recupera tu acceso a Meeti</Heading>
        <ForgotPasswordForm/>
        <nav className="mt-20 flex justify-between">
        <Link href={'/auth/login'} className="font-bold">Iniciar sesión</Link>
        <Link href={'/auth/create-account'} className="font-bold">Crear cuenta</Link>
      </nav>
    </>
  )
}
