"use client";

import React from "react";
import type { TaskWithPriority, TaskStatus } from "../types";
import { TaskCard } from "./TaskCard";

interface TaskListProps {
  tasks: TaskWithPriority[];
  onStatusChange: (id: string, status: TaskStatus) => void;
  onEdit: (task: TaskWithPriority) => void;
  onDelete: (id: string) => void;
  loading?: boolean;
}

export function TaskList({
  tasks,
  onStatusChange,
  onEdit,
  onDelete,
  loading = false,
}: TaskListProps) {
  if (loading) {
    return <div className="text-center py-8">Cargando tareas...</div>;
  }

  if (tasks.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No hay tareas. ¡Crea una nueva!
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {tasks.map((task) => (
        <TaskCard
          key={task.id}
          task={task}
          onStatusChange={onStatusChange}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
