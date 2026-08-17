import { NextRequest } from "next/server";

// Importar el handler de better-auth
export async function GET(request: NextRequest) {
  // Por ahora, devolver un error informativo
  return new Response("Auth endpoint - configure better-auth properly", {
    status: 200,
  });
}

export async function POST(request: NextRequest) {
  return new Response("Auth endpoint - configure better-auth properly", {
    status: 200,
  });
}
