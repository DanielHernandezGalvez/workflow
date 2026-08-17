import { NextRequest, NextResponse } from "next/server";
import { db, tasks } from "@/db";
import { auth } from "@/lib/auth/config";
import { eq, and } from "drizzle-orm";
import { CreateTaskSchema } from "@/features/tasks/schemas/taskSchema";

/**
 * GET /api/tasks
 * Obtiene todas las tareas del usuario actual
 */
export async function GET(request: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: request.headers });

    if (!session || !session.user) {
      return NextResponse.json(
        { error: "No autorizado" },
        { status: 401 }
      );
    }

    const userTasks = await db.query.tasks.findMany({
      where: eq(tasks.userId, session.user.id),
    });

    // Agregar información de matriz de prioridades
    const tasksWithPriority = userTasks.map((task) => ({
      ...task,
      priority: {
        urgency: task.urgency,
        importance: task.importance,
        quadrant: getQuadrant(task.urgency, task.importance),
      },
    }));

    return NextResponse.json(tasksWithPriority);
  } catch (error) {
    console.error("Error en GET /api/tasks:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/tasks
 * Crea una nueva tarea
 */
export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: request.headers });

    if (!session || !session.user) {
      return NextResponse.json(
        { error: "No autorizado" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const validatedData = CreateTaskSchema.parse(body);

    const [newTask] = await db
      .insert(tasks)
      .values({
        ...validatedData,
        userId: session.user.id,
      })
      .returning();

    const taskWithPriority = {
      ...newTask,
      priority: {
        urgency: newTask.urgency,
        importance: newTask.importance,
        quadrant: getQuadrant(newTask.urgency, newTask.importance),
      },
    };

    return NextResponse.json(taskWithPriority, { status: 201 });
  } catch (error) {
    console.error("Error en POST /api/tasks:", error);
    if (error instanceof Error && error.message.includes("validation")) {
      return NextResponse.json(
        { error: "Datos inválidos" },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}

/**
 * Calcula el cuadrante de la matriz basado en urgencia e importancia
 */
function getQuadrant(
  urgency: string,
  importance: string
): "cuadrante1" | "cuadrante2" | "cuadrante3" | "cuadrante4" {
  if (urgency === "alta" && importance === "alta") return "cuadrante1";
  if (urgency === "baja" && importance === "alta") return "cuadrante2";
  if (urgency === "alta" && importance === "baja") return "cuadrante3";
  return "cuadrante4";
}
