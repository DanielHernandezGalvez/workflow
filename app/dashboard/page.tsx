"use client";

import React, { useState } from "react";
import { useTasks } from "@/features/tasks";
import {
  TaskList,
  TaskForm,
  TaskActions,
  PriorityMatrix,
} from "@/features/tasks/components";
import type { CreateTaskInput } from "@/features/tasks/schemas/taskSchema";
import type { TaskWithPriority } from "@/features/tasks/types";

export default function DashboardPage() {
  const {
    tasks,
    loading,
    error,
    createTask,
    updateTask,
    deleteTask,
    updateTaskStatus,
    fetchTasks,
  } = useTasks();

  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState<TaskWithPriority | null>(null);
  const [view, setView] = useState<"list" | "matrix">("list");

  const handleCreateTask = async (data: CreateTaskInput) => {
    try {
      await createTask(data);
      setShowForm(false);
      setEditingTask(null);
    } catch (error) {
      console.error("Error creando tarea:", error);
    }
  };

  const handleUpdateTask = async (data: CreateTaskInput) => {
    if (!editingTask) return;
    try {
      await updateTask(editingTask.id, data);
      setShowForm(false);
      setEditingTask(null);
    } catch (error) {
      console.error("Error actualizando tarea:", error);
    }
  };

  const handleDeleteTask = async (id: string) => {
    if (confirm("¿Estás seguro de que deseas eliminar esta tarea?")) {
      try {
        await deleteTask(id);
      } catch (error) {
        console.error("Error eliminando tarea:", error);
      }
    }
  };

  const handleEditTask = (task: TaskWithPriority) => {
    setEditingTask(task);
    setShowForm(true);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-4xl font-bold text-gray-900">Dashboard de Tareas</h1>
          <div className="flex gap-2">
            <button
              onClick={() => setView("list")}
              className={`px-4 py-2 rounded-md font-medium transition-colors ${
                view === "list"
                  ? "bg-blue-600 text-white"
                  : "bg-white text-gray-600 border hover:bg-gray-50"
              }`}
            >
              Lista
            </button>
            <button
              onClick={() => setView("matrix")}
              className={`px-4 py-2 rounded-md font-medium transition-colors ${
                view === "matrix"
                  ? "bg-blue-600 text-white"
                  : "bg-white text-gray-600 border hover:bg-gray-50"
              }`}
            >
              Matriz
            </button>
          </div>
        </div>

        {/* Error message */}
        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-md">
            <p className="text-red-600">Error: {error}</p>
          </div>
        )}

        {/* Actions */}
        <TaskActions
          onCreateNew={() => {
            setEditingTask(null);
            setShowForm(true);
          }}
          onRefresh={() => fetchTasks()}
          loading={loading}
        />

        {/* Form */}
        {showForm && (
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold">
                {editingTask ? "Editar Tarea" : "Nueva Tarea"}
              </h2>
              <button
                onClick={() => {
                  setShowForm(false);
                  setEditingTask(null);
                }}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>
            <TaskForm
              onSubmit={editingTask ? handleUpdateTask : handleCreateTask}
              initialTask={editingTask}
            />
          </div>
        )}

        {/* Content */}
        {view === "list" ? (
          <TaskList
            tasks={tasks}
            onStatusChange={updateTaskStatus}
            onEdit={handleEditTask}
            onDelete={handleDeleteTask}
            loading={loading}
          />
        ) : (
          <PriorityMatrix tasks={tasks} />
        )}
      </div>
    </div>
  );
}
