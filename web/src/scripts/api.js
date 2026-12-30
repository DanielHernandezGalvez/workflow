const API = import.meta.env.PUBLIC_API_URL || '/api';

export async function api(path, options = {}) {
  const response = await fetch(`${API}${path}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const payload = await response.json().catch(() => ({ ok: false, error: 'Respuesta inválida' }));
  if (!response.ok || payload.ok === false) {
    const error = new Error(payload.error || 'No se pudo completar la acción');
    error.status = response.status;
    throw error;
  }
  return payload;
}

export function formatHours(seconds) {
  const total = Math.max(0, Math.floor(seconds || 0));
  const h = String(Math.floor(total / 3600)).padStart(2, '0');
  const m = String(Math.floor((total % 3600) / 60)).padStart(2, '0');
  const s = String(total % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

export function hoursLabel(value) {
  return `${Number(value || 0).toFixed(1)} h`;
}

export function toast(message, ok = true) {
  let node = document.getElementById('toast');
  if (!node) {
    node = document.createElement('div');
    node.id = 'toast';
    node.className = 'fixed bottom-4 right-4 z-50 rounded border px-4 py-2 text-sm';
    document.body.appendChild(node);
  }
  node.textContent = message;
  node.style.background = ok ? '#003915' : '#68000a';
  node.style.borderColor = ok ? '#21c45d' : '#ff5451';
  node.hidden = false;
  setTimeout(() => { node.hidden = true; }, 2400);
}

export async function requireSession() {
  try {
    const me = await api('/auth/me');
    return me.user;
  } catch {
    window.location.href = '/';
    return null;
  }
}
