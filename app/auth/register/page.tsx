"use client";

import React from "react";
import { AuthForm } from "@/shared/components/auth/AuthForm";

export default function RegisterPage() {
  return (
    <div className="min-h-screen bg-blue-50 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-3xl font-bold text-center mb-2">Workflow</h1>
          <p className="text-center text-gray-600 mb-8">Crea tu cuenta y comienza</p>

          <AuthForm isLogin={false} />

          <div className="mt-6 pt-6 border-t">
            <p className="text-xs text-center text-gray-500">
              Al registrarte, aceptas nuestros términos de servicio
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
