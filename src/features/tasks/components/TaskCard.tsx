"use client";

import React from "react";
import type { TaskWithPriority, TaskStatus } from "../types";

interface TaskCardProps {
  task: TaskWithPriority;
  onStatusChange: (id: string, status: TaskStatus) => void;
  onEdit: (task: TaskWithPriority) => void;
  onDelete: (id: string) => void;
}

const statusColors: Record<TaskStatus, string> = {
  pendiente: "bg-gray-100 text-gray-800",
  "en-progreso": "bg-blue-100 text-blue-800",
  completada: "bg-green-100 text-green-800",
  cancelada: "bg-red-100 text-red-800",
};

const priorityColors: Record<string, string> = {
  "alta-alta": "bg-red-500",
  "alta-media": "bg-orange-500",
  "alta-baja": "bg-yellow-500",
  "media-alta": "bg-orange-500",
  "media-media": "bg-yellow-400",
  "media-baja": "bg-lime-400",
  "baja-alta": "bg-yellow-500",
  "baja-media": "bg-lime-400",
  "baja-baja": "bg-green-400",
};

export function TaskCard({
  task,
  onStatusChange,
  onEdit,
  onDelete,
}: TaskCardProps) {
  const priorityKey = `${task.priority.urgency}-${task.priority.importance}`;
  const priorityColor = priorityColors[priorityKey] || "bg-gray-400";

  return (
    <div className="border rounded-lg p-4 bg-white shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <h3 className="font-semibold text-lg">{task.title}</h3>
          {task.description && (
            <p className="text-sm text-gray-600 mt-1">{task.description}</p>
          )}
          <div className="flex items-center gap-2 mt-3">
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[task.status]}`}>
              {task.status}
            </span>
            <div className={`w-4 h-4 rounded ${priorityColor}`} title={`Urgencia: ${task.priority.urgency}, Importancia: ${task.priority.importance}`} />
            {task.dueDate && (
              <span className="text-xs text-gray-500">
                {new Date(task.dueDate).toLocaleDateString("es-ES")}
              </span>
            )}
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => onEdit(task)}
            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
          >
            Editar
          </button>
          <button
            onClick={() => onDelete(task.id)}
            className="text-red-600 hover:text-red-800 text-sm font-medium"
          >
            Eliminar
          </button>
        </div>
      </div>
      <div className="flex gap-2 mt-4">
        {(["pendiente", "en-progreso", "completada"] as const).map((status) => (
          <button
            key={status}
            onClick={() => onStatusChange(task.id, status)}
            className={`text-xs px-3 py-1 rounded transition-colors ${
              task.status === status
                ? "bg-blue-500 text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {status}
          </button>
        ))}
      </div>
    </div>
  );
}
