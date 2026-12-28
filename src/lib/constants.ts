export const PROPERTY_TYPES = [
  "title",
  "text",
  "number",
  "select",
  "date",
  "checkbox",
  "url",
  "time",
] as const;

export const DATE_KINDS = [
  "dominio",
  "hosting",
  "ssl",
  "cobro",
  "entrega",
  "junta",
  "oficina",
  "comercial",
] as const;

export const DEFAULT_STATUS_OPTIONS = [
  { name: "Por hacer", color: "#f5e6a8" },
  { name: "Haciendo", color: "#f3c6a5" },
  { name: "Hecho", color: "#c9e4c5" },
] as const;

export const LABELS: Record<string, string> = {
  title: "Título",
  text: "Texto",
  number: "Número",
  select: "Selección",
  date: "Fecha",
  checkbox: "Casilla",
  url: "URL",
  time: "Tiempo",
  dominio: "Dominio",
  hosting: "Hosting",
  ssl: "SSL",
  cobro: "Cobro",
  entrega: "Entrega",
  junta: "Junta",
  oficina: "Oficina",
  comercial: "Fecha comercial",
};
