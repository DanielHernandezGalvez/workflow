"use client";

import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CreateTaskSchema } from "../schemas/taskSchema";
import type { CreateTaskInput, UpdateTaskInput } from "../schemas/taskSchema";
import type { TaskWithPriority } from "../types";

interface TaskFormProps {
  onSubmit: (data: CreateTaskInput | UpdateTaskInput) => Promise<void>;
  initialTask?: TaskWithPriority;
  loading?: boolean;
}

export function TaskForm({
  onSubmit,
  initialTask,
  loading = false,
}: TaskFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<CreateTaskInput>({
    resolver: zodResolver(CreateTaskSchema),
    defaultValues: initialTask
      ? {
          title: initialTask.title,
          description: initialTask.description,
          urgency: initialTask.priority.urgency,
          importance: initialTask.priority.importance,
          dueDate: initialTask.dueDate,
          status: initialTask.status,
        }
      : {},
  });

  const handleFormSubmit = async (data: CreateTaskInput) => {
    try {
      await onSubmit(data);
      reset();
    } catch (error) {
      console.error("Error enviando formulario:", error);
    }
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4 bg-white p-6 rounded-lg border">
      <div>
        <label htmlFor="title" className="block text-sm font-medium mb-1">
          Título *
        </label>
        <input
          id="title"
          type="text"
          placeholder="Ingresa el título de la tarea"
          {...register("title")}
          className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        {errors.title && (
          <p className="text-red-500 text-sm mt-1">{errors.title.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="description" className="block text-sm font-medium mb-1">
          Descripción
        </label>
        <textarea
          id="description"
          placeholder="Describe la tarea en detalle"
          {...register("description")}
          rows={4}
          className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        {errors.description && (
          <p className="text-red-500 text-sm mt-1">{errors.description.message}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="urgency" className="block text-sm font-medium mb-1">
            Urgencia *
          </label>
          <select
            id="urgency"
            {...register("urgency")}
            className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="baja">Baja</option>
            <option value="media">Media</option>
            <option value="alta">Alta</option>
          </select>
          {errors.urgency && (
            <p className="text-red-500 text-sm mt-1">{errors.urgency.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="importance" className="block text-sm font-medium mb-1">
            Importancia *
          </label>
          <select
            id="importance"
            {...register("importance")}
            className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="baja">Baja</option>
            <option value="media">Media</option>
            <option value="alta">Alta</option>
          </select>
          {errors.importance && (
            <p className="text-red-500 text-sm mt-1">{errors.importance.message}</p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="dueDate" className="block text-sm font-medium mb-1">
          Fecha de vencimiento
        </label>
        <input
          id="dueDate"
          type="date"
          {...register("dueDate", {
            setValueAs: (value) => (value ? new Date(value) : undefined),
          })}
          className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        {errors.dueDate && (
          <p className="text-red-500 text-sm mt-1">{errors.dueDate.message}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 disabled:opacity-50 font-medium"
      >
        {loading ? "Guardando..." : initialTask ? "Actualizar" : "Crear tarea"}
      </button>
    </form>
  );
}
