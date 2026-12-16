/* eLogística · avisos (notificações).
   Este arquivo fica ao lado do index.html. Ele recebe os avisos mesmo com o site fechado.
   Não guarda nada do site e não muda como as páginas carregam. */
const ICONE = 'icone-192.png', SELO = 'icone-aviso-96.png';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('push', e => {
  let a = {};
  try { a = e.data ? e.data.json() : {}; } catch (_) { a = { texto: e.data ? e.data.text() : '' }; }
  const titulo = String(a.titulo || 'eLogística').slice(0, 120);
  const url = typeof a.url === 'string' && a.url.startsWith('./#') ? a.url : './';
  e.waitUntil((async () => {
    await self.registration.showNotification(titulo, {
      body: String(a.texto || '').slice(0, 200),
      icon: ICONE, badge: SELO,
      tag: a.tag ? String(a.tag).slice(0, 80) : undefined,
      renotify: !!a.tag,
      data: { url },
    });
    // se o site estiver aberto, ele recarrega os dados para o pedido aparecer na hora
    const abertos = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    abertos.forEach(c => c.postMessage({ tipo: 'aviso' }));
  })());
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const alvo = new URL((e.notification.data && e.notification.data.url) || './', self.registration.scope).href;
  e.waitUntil((async () => {
    const abertos = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const daqui = abertos.find(c => c.url.startsWith(self.registration.scope));
    if (daqui) {
      try { await daqui.navigate(alvo); } catch (_) { /* alguns navegadores não deixam: só traz para frente */ }
      return daqui.focus();
    }
    return self.clients.openWindow(alvo);
  })());
});
