import { api, formatHours, requireSession, toast } from './api.js';

let timerStartedAt = null;
let timerTick = null;

export async function bootShell() {
  const user = await requireSession();
  if (!user) return;

  const name = document.getElementById('user-name');
  if (name) name.textContent = user.name;

  document.getElementById('lock-session')?.addEventListener('click', async () => {
    await api('/auth/logout', { method: 'POST', body: {} });
    window.location.href = '/';
  });

  document.getElementById('timer-stop')?.addEventListener('click', async () => {
    try {
      await api('/time/stop', { method: 'POST', body: {} });
      toast('Cronómetro detenido');
      await refreshTimer();
    } catch (error) {
      toast(error.message, false);
    }
  });

  bindSearch();
  await refreshTimer();
  setInterval(refreshTimer, 15000);
}

async function refreshTimer() {
  const widget = document.getElementById('timer-widget');
  if (!widget) return;
  try {
    const { data } = await api('/time/active');
    if (!data) {
      widget.classList.add('hidden');
      widget.classList.remove('flex');
      timerStartedAt = null;
      return;
    }
    widget.classList.remove('hidden');
    widget.classList.add('flex');
    document.getElementById('timer-label').textContent = `${data.task_title} · ${data.company || data.client_name}`;
    timerStartedAt = new Date(data.started_at.replace(' ', 'T')).getTime();
    tick();
    if (!timerTick) timerTick = setInterval(tick, 1000);
  } catch {
    widget.classList.add('hidden');
  }
}

function tick() {
  if (!timerStartedAt) return;
  const elapsed = Math.floor((Date.now() - timerStartedAt) / 1000);
  const clock = document.getElementById('timer-clock');
  if (clock) clock.textContent = formatHours(elapsed);
}

function bindSearch() {
  const panel = document.getElementById('search-panel');
  const input = document.getElementById('search-panel-input');
  const results = document.getElementById('search-results');
  const open = () => {
    panel?.classList.remove('hidden');
    input?.focus();
  };

  document.getElementById('global-search')?.addEventListener('focus', open);
  document.addEventListener('keydown', (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      open();
    }
    if (event.key === 'Escape') panel?.classList.add('hidden');
  });
  panel?.addEventListener('click', (event) => {
    if (event.target === panel) panel.classList.add('hidden');
  });
  input?.addEventListener('input', async () => {
    const q = input.value.trim();
    if (!q) {
      results.innerHTML = '';
      return;
    }
    const { data } = await api(`/search?q=${encodeURIComponent(q)}`);
    results.innerHTML = [
      ...data.clients.map((item) => `<a class="block hover:text-accent" href="/cliente?id=${item.id}">${item.company || item.name}</a>`),
      ...data.tasks.map((item) => `<a class="block hover:text-accent" href="/tareas">${item.title} · ${item.company || ''}</a>`),
      ...data.notes.map((item) => `<a class="block hover:text-accent" href="/ideas">${item.title}</a>`),
    ].join('') || '<p class="text-on-surface-variant">Sin resultados</p>';
  });
}

export { refreshTimer };
