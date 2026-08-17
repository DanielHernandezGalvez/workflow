export type TaskStatus = "pendiente" | "en-progreso" | "completada" | "cancelada";
export type PriorityLevel = "baja" | "media" | "alta";
export type UrgencyLevel = "baja" | "media" | "alta";
export type ImportanceLevel = "baja" | "media" | "alta";

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  urgency: UrgencyLevel;
  importance: ImportanceLevel;
  dueDate?: Date;
  createdAt: Date;
  updatedAt: Date;
  userId: string;
}

export interface PriorityMatrix {
  urgency: UrgencyLevel;
  importance: ImportanceLevel;
  quadrant: "cuadrante1" | "cuadrante2" | "cuadrante3" | "cuadrante4";
}

export interface TaskWithPriority extends Task {
  priority: PriorityMatrix;
}
