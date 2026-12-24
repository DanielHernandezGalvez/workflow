export const CLIENT_STATUSES = [
  "activo",
  "pausa",
  "mantenimiento",
  "cerrado",
] as const;

export const PROJECT_TYPES = [
  "landing",
  "sitio",
  "rediseño",
  "ecommerce",
  "correo",
  "mantenimiento",
] as const;

export const PROJECT_STATUSES = [
  "brief",
  "diseno",
  "desarrollo",
  "revision",
  "publicado",
  "mantenimiento",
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

export const CREDENTIAL_KINDS = [
  "hostinger",
  "cpanel",
  "wordpress",
  "ftp",
  "basedatos",
  "correo",
  "registrador",
  "mercadopago",
  "otro",
] as const;

export const RESOURCE_KINDS = [
  "whatsapp",
  "drive",
  "marca",
  "repo",
  "pdf",
  "taqtic",
  "referencia",
  "otro",
] as const;

export const TECHNOLOGY_CATALOG = [
  { slug: "html", name: "HTML" },
  { slug: "tailwind", name: "Tailwind" },
  { slug: "javascript", name: "JavaScript" },
  { slug: "wordpress", name: "WordPress" },
  { slug: "woocommerce", name: "WooCommerce" },
  { slug: "astro", name: "Astro" },
  { slug: "php", name: "PHP" },
  { slug: "mysql", name: "MySQL" },
  { slug: "hostinger", name: "Hostinger" },
  { slug: "cpanel", name: "cPanel" },
  { slug: "mercadopago", name: "Mercado Pago" },
  { slug: "correo", name: "Correo" },
] as const;

export const CHECKLISTS: Record<string, string[]> = {
  landing: [
    "Brief y objetivo",
    "Textos y fotos",
    "Maquetación",
    "Formulario o WhatsApp",
    "Publicación y PDF",
  ],
  sitio: [
    "Brief y mapa del sitio",
    "Diseño de páginas",
    "Desarrollo",
    "Revisión con cliente",
    "Publicación y PDF",
  ],
  rediseño: [
    "Auditoría del sitio actual",
    "Brief y objetivos",
    "Diseño",
    "Desarrollo",
    "Revisión con cliente",
    "Publicación y PDF",
  ],
  ecommerce: [
    "Catálogo y pagos",
    "WooCommerce",
    "Mercado Pago",
    "Pruebas de compra",
    "Publicación",
  ],
  correo: ["Cuentas", "DNS", "Prueba de envío", "Entrega al cliente"],
  mantenimiento: ["Accesos", "Respaldos", "Renovaciones", "Cambios del mes"],
};

export const LABELS: Record<string, string> = {
  activo: "Activo",
  pausa: "En pausa",
  mantenimiento: "Mantenimiento",
  cerrado: "Cerrado",
  landing: "Landing",
  sitio: "Sitio",
  rediseño: "Rediseño",
  ecommerce: "Ecommerce",
  correo: "Correo",
  brief: "Brief",
  diseno: "Diseño",
  desarrollo: "Desarrollo",
  revision: "Revisión",
  publicado: "Publicado",
  dominio: "Dominio",
  hosting: "Hosting",
  ssl: "SSL",
  cobro: "Cobro",
  entrega: "Entrega",
  junta: "Junta",
  oficina: "Oficina",
  comercial: "Fecha comercial",
  hostinger: "Hostinger",
  cpanel: "cPanel",
  wordpress: "WordPress",
  ftp: "FTP",
  basedatos: "Base de datos",
  registrador: "Registrador",
  mercadopago: "Mercado Pago",
  whatsapp: "WhatsApp",
  drive: "Drive",
  marca: "Marca",
  repo: "Repo",
  pdf: "PDF",
  taqtic: "Taqtic",
  referencia: "Referencia",
  otro: "Otro",
  abierta: "Abierta",
  hecha: "Hecha",
};
