"use client"

import { Form, FormInput, FormLabel, FormSubmit } from "@/src/shared/components/forms"


export default function ForgotPasswordForm() {
  return (
    <Form>
        <FormLabel htmlFor="email">E-mail</FormLabel>
        <FormInput  
            type="email"
            id="email"
            placeholder="Ingresa tu e-mail"
        />

        <FormSubmit value={'Enviar instrucciones'} />
    </Form>
  )
}
