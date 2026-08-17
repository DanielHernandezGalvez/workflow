"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export default function Home() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch("/api/auth/session");
        setIsAuthenticated(response.ok);
      } catch {
        setIsAuthenticated(false);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  return (
    <div className="min-h-screen bg-blue-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-blue-600">Workflow</h1>
          <div className="space-x-4">
            {!loading && (
              <>
                {isAuthenticated ? (
                  <Link
                    href="/dashboard"
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                  >
                    Ir al Dashboard
                  </Link>
                ) : (
                  <>
                    <Link
                      href="/auth/login"
                      className="px-4 py-2 text-blue-600 hover:text-blue-700 font-medium"
                    >
                      Iniciar sesión
                    </Link>
                    <Link
                      href="/auth/register"
                      className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                    >
                      Crear cuenta
                    </Link>
                  </>
                )}
              </>
            )}
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center space-y-8">
          <h2 className="text-5xl font-bold text-gray-900">
            Gestiona tus tareas de forma inteligente
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Usa la matriz de Eisenhower para priorizar tus tareas y aumentar tu productividad
          </p>

          <div className="flex gap-4 justify-center">
            {!loading && !isAuthenticated && (
              <>
                <Link
                  href="/auth/register"
                  className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium text-lg"
                >
                  Comenzar gratis
                </Link>
                <Link
                  href="/auth/login"
                  className="px-8 py-3 bg-white text-blue-600 border-2 border-blue-600 rounded-lg hover:bg-blue-50 font-medium text-lg"
                >
                  Iniciar sesión
                </Link>
              </>
            )}
          </div>

          <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-6 rounded-lg shadow-md">
              <div className="text-3xl mb-4">📋</div>
              <h3 className="text-xl font-bold mb-2">Listas de Tareas</h3>
              <p className="text-gray-600">
                Organiza todas tus tareas en una interfaz clara e intuitiva
              </p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md">
              <div className="text-3xl mb-4">🎯</div>
              <h3 className="text-xl font-bold mb-2">Matriz de Prioridades</h3>
              <p className="text-gray-600">
                Visualiza qué es urgente e importante en una matriz 2x2
              </p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md">
              <div className="text-3xl mb-4">⚡</div>
              <h3 className="text-xl font-bold mb-2">Máxima Productividad</h3>
              <p className="text-gray-600">
                Aumenta tu productividad con mejor gestión de tareas
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
