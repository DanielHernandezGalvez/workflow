import type { CreateTaskInput, UpdateTaskInput, TaskFilter } from "../schemas/taskSchema";
import type { TaskWithPriority } from "../types";

/**
 * Servicio de Tareas
 * Gestiona todas las operaciones CRUD de tareas
 * Nota: Se conectará con API endpoints una vez configurada la BD
 */

export class TaskService {
  private baseUrl = "/api/tasks";

  /**
   * Obtiene todas las tareas del usuario actual con filtros opcionales
   */
  async getTasks(filters?: TaskFilter): Promise<TaskWithPriority[]> {
    const params = new URLSearchParams();
    if (filters?.status) params.append("status", filters.status);
    if (filters?.urgency) params.append("urgency", filters.urgency);
    if (filters?.importance) params.append("importance", filters.importance);
    if (filters?.search) params.append("search", filters.search);

    const response = await fetch(`${this.baseUrl}?${params.toString()}`);
    if (!response.ok) throw new Error("Error al obtener tareas");
    return response.json();
  }

  /**
   * Obtiene una tarea específica por ID
   */
  async getTask(id: string): Promise<TaskWithPriority> {
    const response = await fetch(`${this.baseUrl}/${id}`);
    if (!response.ok) throw new Error("Error al obtener la tarea");
    return response.json();
  }

  /**
   * Crea una nueva tarea
   */
  async createTask(data: CreateTaskInput): Promise<TaskWithPriority> {
    const response = await fetch(this.baseUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error("Error al crear la tarea");
    return response.json();
  }

  /**
   * Actualiza una tarea existente
   */
  async updateTask(id: string, data: UpdateTaskInput): Promise<TaskWithPriority> {
    const response = await fetch(`${this.baseUrl}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error("Error al actualizar la tarea");
    return response.json();
  }

  /**
   * Elimina una tarea
   */
  async deleteTask(id: string): Promise<void> {
    const response = await fetch(`${this.baseUrl}/${id}`, {
      method: "DELETE",
    });
    if (!response.ok) throw new Error("Error al eliminar la tarea");
  }

  /**
   * Obtiene tareas agrupadas por cuadrante de la matriz de prioridades
   */
  async getTasksByMatrix(): Promise<Record<string, TaskWithPriority[]>> {
    const response = await fetch(`${this.baseUrl}/matrix`);
    if (!response.ok) throw new Error("Error al obtener matriz de prioridades");
    return response.json();
  }
}

export const taskService = new TaskService();
