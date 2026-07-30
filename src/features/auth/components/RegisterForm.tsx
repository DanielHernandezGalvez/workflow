"use client"

import { useForm } from 'react-hook-form'
import {zodResolver} from '@hookform/resolvers/zod'
import { Form, FormInput, FormLabel, FormSubmit } from "@/src/shared/components/forms"
import { SignUpSchema } from '../schemas/authSchema'

export default function RegisterForm() {

    const { register, handleSubmit, formState: { errors } } = useForm({
        resolver: zodResolver(SignUpSchema)
    });

    const onSubmit = () => {
        console.log('submit...')
    }

    return (
        <Form
            onSubmit={handleSubmit(onSubmit)}
        >
            <FormLabel htmlFor="name">Nombre</FormLabel>
            <FormInput
                id="name"
                type="text"
                placeholder="Ingresa tu nombre"
                {...register('name')}
            />

            <FormLabel htmlFor="email">E-mail</FormLabel>
            <FormInput
                id="email"
                type="email"
                placeholder="Ingresa tu E-mail"
                {...register('email')}

            />

            <FormLabel htmlFor="password">Contraseña</FormLabel>
            <FormInput
                id="password"
                type="password"
                placeholder="Min - 8 caracteres"
                {...register('password')}
            />

            <FormLabel htmlFor="password_confirmation">Repetir contraseña</FormLabel>
            <FormInput
                id="password_confirmation"
                type="password"
                placeholder="Repite tu contraseña"
                {...register('passwordConfirmation')}
            />

            <FormSubmit value='registrarme' />
        </Form>
    )
}
