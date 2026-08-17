import { NextRequest, NextResponse } from "next/server";
import { db, tasks } from "@/db";
import { auth } from "@/lib/auth/config";
import { eq, and } from "drizzle-orm";
import { UpdateTaskSchema } from "@/features/tasks/schemas/taskSchema";

/**
 * GET /api/tasks/[id]
 * Obtiene una tarea específica
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth.api.getSession({ headers: request.headers });

    if (!session || !session.user) {
      return NextResponse.json(
        { error: "No autorizado" },
        { status: 401 }
      );
    }

    const task = await db.query.tasks.findFirst({
      where: and(
        eq(tasks.id, parseInt(params.id)),
        eq(tasks.userId, session.user.id)
      ),
    });

    if (!task) {
      return NextResponse.json(
        { error: "Tarea no encontrada" },
        { status: 404 }
      );
    }

    const taskWithPriority = {
      ...task,
      priority: {
        urgency: task.urgency,
        importance: task.importance,
        quadrant: getQuadrant(task.urgency, task.importance),
      },
    };

    return NextResponse.json(taskWithPriority);
  } catch (error) {
    console.error("Error en GET /api/tasks/[id]:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/tasks/[id]
 * Actualiza una tarea
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth.api.getSession({ headers: request.headers });

    if (!session || !session.user) {
      return NextResponse.json(
        { error: "No autorizado" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const validatedData = UpdateTaskSchema.parse(body);

    const [updatedTask] = await db
      .update(tasks)
      .set({
        title: validatedData.title,
        description: validatedData.description,
        urgency: validatedData.urgency,
        importance: validatedData.importance,
        dueDate: validatedData.dueDate ? validatedData.dueDate.toISOString().split('T')[0] : undefined,
        status: validatedData.status,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(tasks.id, parseInt(params.id)),
          eq(tasks.userId, session.user.id)
        )
      )
      .returning();

    if (!updatedTask) {
      return NextResponse.json(
        { error: "Tarea no encontrada" },
        { status: 404 }
      );
    }

    const taskWithPriority = {
      ...updatedTask,
      priority: {
        urgency: updatedTask.urgency,
        importance: updatedTask.importance,
        quadrant: getQuadrant(updatedTask.urgency, updatedTask.importance),
      },
    };

    return NextResponse.json(taskWithPriority);
  } catch (error) {
    console.error("Error en PUT /api/tasks/[id]:", error);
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
 * DELETE /api/tasks/[id]
 * Elimina una tarea
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth.api.getSession({ headers: request.headers });

    if (!session || !session.user) {
      return NextResponse.json(
        { error: "No autorizado" },
        { status: 401 }
      );
    }

    await db
      .delete(tasks)
      .where(
        and(
          eq(tasks.id, parseInt(params.id)),
          eq(tasks.userId, session.user.id)
        )
      );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error en DELETE /api/tasks/[id]:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}

function getQuadrant(
  urgency: string,
  importance: string
): "cuadrante1" | "cuadrante2" | "cuadrante3" | "cuadrante4" {
  if (urgency === "alta" && importance === "alta") return "cuadrante1";
  if (urgency === "baja" && importance === "alta") return "cuadrante2";
  if (urgency === "alta" && importance === "baja") return "cuadrante3";
  return "cuadrante4";
}
