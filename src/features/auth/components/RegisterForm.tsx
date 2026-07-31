"use client"

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Form, FormError, FormInput, FormLabel, FormSubmit } from "@/src/shared/components/forms"
import { SignUpSchema } from '../schemas/authSchema'

export default function RegisterForm() {

    const { register, handleSubmit, formState: { errors } } = useForm({
        resolver: zodResolver(SignUpSchema),
        mode: 'all'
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
            {errors.name && <FormError>{errors.name.message}</FormError>}

            <FormLabel htmlFor="email">E-mail</FormLabel>
            <FormInput
                id="email"
                type="email"
                placeholder="Ingresa tu E-mail"
                {...register('email')}
            />
            {errors.email && <FormError>{errors.email.message}</FormError>}

            <FormLabel htmlFor="password">Contraseña</FormLabel>
            <FormInput
                id="password"
                type="password"
                placeholder="Min - 8 caracteres"
                {...register('password')}
            />
            {errors.password && <FormError>{errors.password.message}</FormError>}

            <FormLabel htmlFor="password_confirmation">Repetir contraseña</FormLabel>
            <FormInput
                id="password_confirmation"
                type="password"
                placeholder="Repite tu contraseña"
                {...register('passwordConfirmation')}
            />
            {errors.passwordConfirmation && <FormError>{errors.passwordConfirmation.message}</FormError>}

            <FormSubmit value='registrarme' />
        </Form>
    )
}
