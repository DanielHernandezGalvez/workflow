"use client";

import React from "react";
import type { TaskWithPriority } from "../types";

interface PriorityMatrixProps {
  tasks: TaskWithPriority[];
}

const quadrants = {
  cuadrante1: {
    title: "Urgente e Importante",
    description: "Hacer primero",
    position: "top-left",
    color: "bg-red-100 border-red-300",
  },
  cuadrante2: {
    title: "No Urgente, Importante",
    description: "Planificar",
    position: "top-right",
    color: "bg-yellow-100 border-yellow-300",
  },
  cuadrante3: {
    title: "Urgente, No Importante",
    description: "Delegar",
    position: "bottom-left",
    color: "bg-orange-100 border-orange-300",
  },
  cuadrante4: {
    title: "No Urgente, No Importante",
    description: "Eliminar",
    position: "bottom-right",
    color: "bg-green-100 border-green-300",
  },
};

export function PriorityMatrix({ tasks }: PriorityMatrixProps) {
  const tasksByQuadrant = {
    cuadrante1: tasks.filter(
      (t) => t.priority.quadrant === "cuadrante1"
    ),
    cuadrante2: tasks.filter(
      (t) => t.priority.quadrant === "cuadrante2"
    ),
    cuadrante3: tasks.filter(
      (t) => t.priority.quadrant === "cuadrante3"
    ),
    cuadrante4: tasks.filter(
      (t) => t.priority.quadrant === "cuadrante4"
    ),
  };

  return (
    <div className="bg-white p-6 rounded-lg border">
      <h2 className="text-2xl font-bold mb-6">Matriz de Prioridades</h2>

      <div className="grid grid-cols-2 gap-4">
        {(
          Object.entries(quadrants) as Array<
            [keyof typeof quadrants, (typeof quadrants)[keyof typeof quadrants]]
          >
        ).map(([quadrant, config]) => (
          <div
            key={quadrant}
            className={`${config.color} border-2 rounded-lg p-4 min-h-64`}
          >
            <h3 className="font-bold text-lg mb-1">{config.title}</h3>
            <p className="text-sm text-gray-600 mb-4">{config.description}</p>

            <div className="space-y-2">
              {tasksByQuadrant[quadrant as keyof typeof tasksByQuadrant].length === 0 ? (
                <p className="text-gray-400 text-sm italic">Sin tareas</p>
              ) : (
                tasksByQuadrant[quadrant as keyof typeof tasksByQuadrant].map((task) => (
                  <div
                    key={task.id}
                    className="bg-white p-2 rounded border text-sm truncate hover:bg-gray-50"
                    title={task.title}
                  >
                    {task.title}
                  </div>
                ))
              )}
            </div>

            <div className="text-xs text-gray-600 mt-4 pt-4 border-t">
              Total: {tasksByQuadrant[quadrant as keyof typeof tasksByQuadrant].length} tarea
              {tasksByQuadrant[quadrant as keyof typeof tasksByQuadrant].length !== 1 ? "s" : ""}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
