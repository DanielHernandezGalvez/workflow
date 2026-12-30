-- Semilla local para revisar pantallas. No se usa en producción.
SET NAMES utf8mb4;
INSERT INTO clients (name, company, email, primary_domain, status, service, monthly_hours, notes) VALUES
  ('Sofía Mendoza', 'Café Bruma', 'sofia@cafebruma.mx', 'cafebruma.mx', 'activo', 'Mantenimiento WP', 15.0, 'Contacto principal Sofía Mendoza. Stack WordPress + WooCommerce.'),
  ('Luis Ortega', 'Studio Nómada', 'luis@studionomada.mx', 'studionomada.mx', 'activo', 'Sitio + SEO', 20.0, 'Sitio institucional y analitica.'),
  ('Elena Ruiz', 'Clínica Veranda', 'elena@clinicaveranda.com', 'clinicaveranda.com', 'mantenimiento', 'Soporte WP', 10.0, 'Soporte mensual WordPress.'),
  ('Marco Díaz', 'Bodega Roble', 'marco@bodegaroble.es', 'bodegaroble.es', 'activo', 'WooCommerce', 16.0, 'Tienda y pasarela.'),
  ('Ana Sol', 'Tectónica Lab', 'ana@tectonicalab.io', 'tectonicalab.io', 'pausa', 'Landing Next.js', 8.0, 'Landing en pausa.'),
  ('Iván Cruz', 'Editorial Brújula', 'ivan@brujula.press', 'brujula.press', 'archivado', 'Migración', 20.0, 'Migración cerrada.');

INSERT INTO projects (client_id, title, type, budget_hours, status) VALUES
  (1, 'Mantenimiento Café Bruma', 'maintenance', 15.0, 'activo'),
  (2, 'SEO Studio Nómada', 'maintenance', 20.0, 'activo'),
  (3, 'Soporte Clínica Veranda', 'maintenance', 10.0, 'activo'),
  (4, 'Tienda Bodega Roble', 'maintenance', 16.0, 'activo');

INSERT INTO tasks (project_id, category_id, title, estimated_minutes, status) VALUES
  (1, 2, 'Optimización LCP y fuentes', 120, 'en_progreso'),
  (2, 3, 'Eventos GA4 y pixel', 90, 'pendiente'),
  (4, 4, 'Actualizar pasarela Stripe', 60, 'pendiente'),
  (3, 1, 'Maquetación casos clínicos', 180, 'pendiente');

INSERT INTO time_entries (task_id, started_at, ended_at, duration_seconds, billable) VALUES
  (1, '2026-12-30 09:10:00', '2026-12-30 10:52:00', 6138, 1),
  (4, '2026-12-30 11:15:00', '2026-12-30 14:12:00', 10620, 1),
  (2, '2026-12-30 14:30:00', '2026-12-30 15:15:00', 2700, 0);

INSERT INTO renewals_events (client_id, kind, title, due_at, amount, currency, remind_days, is_resolved) VALUES
  (3, 'hosting', 'Hosting VPS clinicaveranda.com', '2026-12-28 09:00:00', 145.00, 'USD', 30, 0),
  (2, 'domain', 'Dominio NIC studionomada.mx', '2027-01-04 09:00:00', 38.00, 'USD', 30, 0),
  (4, 'hosting', 'Hosting + SSL bodegaroble.es', '2027-01-09 09:00:00', 210.00, 'USD', 30, 0),
  (1, 'domain', 'Dominio cafebruma.mx', '2027-01-12 09:00:00', 22.00, 'USD', 30, 0),
  (1, 'call', 'Revisión mensual Café Bruma', '2026-12-30 16:30:00', NULL, 'USD', 3, 0),
  (4, 'call', 'Kickoff catálogo B2B', '2026-12-31 11:00:00', NULL, 'USD', 3, 0),
  (2, 'billing', 'Iguala Studio Nómada', '2027-01-04 09:00:00', 950.00, 'USD', 15, 0);

INSERT INTO personal_notes (title, body, tags, status) VALUES
  ('Purga selectiva Cloudflare Worker', 'Endpoint ligero para limpiar caché por surrogate-key al actualizar stock en WooCommerce.', '#performance', 'en_pruebas'),
  ('Checklist automático de Core Web Vitals', 'Script en Node con Lighthouse CI para correr auditoría tras cada deploy.', '#devops', 'listo'),
  ('Bloque Gutenberg de tabla comparativa', 'Componente nativo sin dependencias externas con soporte responsive.', '#wordpress', 'idea'),
  ('Monitor de expiración SSL por webhook', 'Cron diario que consulta certificados TLS y dispara alerta si faltan menos de 14 días.', '#devops', 'idea');

INSERT INTO client_resources (client_id, title, url, notes) VALUES
  (1, 'Manual de marca', 'https://drive.google.com', 'Tipografías y contratos de mantenimiento.');
