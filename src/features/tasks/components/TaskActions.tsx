"use client";

import React from "react";

interface TaskActionsProps {
  onCreateNew: () => void;
  onRefresh: () => void;
  loading?: boolean;
}

export function TaskActions({
  onCreateNew,
  onRefresh,
  loading = false,
}: TaskActionsProps) {
  return (
    <div className="flex gap-3 mb-6">
      <button
        onClick={onCreateNew}
        className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 font-medium"
      >
        + Nueva Tarea
      </button>
      <button
        onClick={onRefresh}
        disabled={loading}
        className="bg-gray-200 text-gray-800 px-4 py-2 rounded-md hover:bg-gray-300 font-medium disabled:opacity-50"
      >
        {loading ? "Actualizando..." : "Actualizar"}
      </button>
    </div>
  );
}
