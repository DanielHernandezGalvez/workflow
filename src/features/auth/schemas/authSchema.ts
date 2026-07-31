import z from "zod"

export const BaseAuthSchema = z.object({
    name: z.string().min(1, { error: 'El nombre es obligatorio' }),
    email: z.email({ error: 'El correo no es valido' }),
    password: z.string().min(8, { error: 'La contraseña debe tener mínimo 8 caracteres' }),
    passwordConfirmation: z.string().min(1, { error: 'el password de confirmación no puede ir vacío' })
})

export const SignUpSchema = BaseAuthSchema.pick({
    name: true,
    email: true,
    password: true,
    passwordConfirmation: true
}).refine((data) => 
    data.password === data.passwordConfirmation, {
        error: "los passwords no son iguales",
        path: ['passwordConfirmation']
    }
)