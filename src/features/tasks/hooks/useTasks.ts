"use client";

import { useState, useCallback, useEffect } from "react";
import { taskService } from "../services/taskService";
import type { TaskWithPriority, TaskStatus } from "../types";
import type { CreateTaskInput, UpdateTaskInput, TaskFilter } from "../schemas/taskSchema";

export function useTasks() {
  const [tasks, setTasks] = useState<TaskWithPriority[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Cargar tareas al montar
  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = useCallback(async (filters?: TaskFilter) => {
    try {
      setLoading(true);
      setError(null);
      const data = await taskService.getTasks(filters);
      setTasks(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido");
    } finally {
      setLoading(false);
    }
  }, []);

  const createTask = useCallback(async (data: CreateTaskInput) => {
    try {
      const newTask = await taskService.createTask(data);
      setTasks((prev) => [...prev, newTask]);
      return newTask;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al crear tarea");
      throw err;
    }
  }, []);

  const updateTask = useCallback(async (id: string, data: UpdateTaskInput) => {
    try {
      const updated = await taskService.updateTask(id, data);
      setTasks((prev) =>
        prev.map((task) => (task.id === id ? updated : task))
      );
      return updated;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al actualizar tarea");
      throw err;
    }
  }, []);

  const deleteTask = useCallback(async (id: string) => {
    try {
      await taskService.deleteTask(id);
      setTasks((prev) => prev.filter((task) => task.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al eliminar tarea");
      throw err;
    }
  }, []);

  const updateTaskStatus = useCallback(
    async (id: string, status: TaskStatus) => {
      return updateTask(id, { status });
    },
    [updateTask]
  );

  return {
    tasks,
    loading,
    error,
    fetchTasks,
    createTask,
    updateTask,
    deleteTask,
    updateTaskStatus,
  };
}
