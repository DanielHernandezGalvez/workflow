import { z } from "zod";

export const CreateTaskSchema = z.object({
  title: z
    .string()
    .min(3, "El título debe tener al menos 3 caracteres")
    .max(255, "El título no puede exceder 255 caracteres"),
  description: z
    .string()
    .max(2000, "La descripción no puede exceder 2000 caracteres")
    .optional(),
  urgency: z.enum(["baja", "media", "alta"], {
    errorMap: () => ({ message: "Urgencia inválida" }),
  }),
  importance: z.enum(["baja", "media", "alta"], {
    errorMap: () => ({ message: "Importancia inválida" }),
  }),
  dueDate: z.date().optional(),
  status: z
    .enum(["pendiente", "en-progreso", "completada", "cancelada"])
    .default("pendiente"),
});

export const UpdateTaskSchema = CreateTaskSchema.partial();

export const TaskFilterSchema = z.object({
  status: z.enum(["pendiente", "en-progreso", "completada", "cancelada"]).optional(),
  urgency: z.enum(["baja", "media", "alta"]).optional(),
  importance: z.enum(["baja", "media", "alta"]).optional(),
  search: z.string().optional(),
});

export type CreateTaskInput = z.infer<typeof CreateTaskSchema>;
export type UpdateTaskInput = z.infer<typeof UpdateTaskSchema>;
export type TaskFilter = z.infer<typeof TaskFilterSchema>;
