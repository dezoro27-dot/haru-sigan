// 하루 일기 서비스 워커 — 앱을 닫아도 푸시 알림을 띄우고, 누르면 앱으로 돌아온다. (화면 캐시는 하지 않음: 배포하면 바로 새 버전)
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('push', (e) => {
  let d = {};
  try {
    d = e.data ? e.data.json() : {};
  } catch {
    d = { body: e.data ? e.data.text() : '' };
  }
  e.waitUntil(
    self.registration.showNotification(d.title || '하루 일기', {
      body: d.body || '',
      tag: d.tag,
      renotify: !!d.tag, // 같은 종류 알림이 다시 와도 소리·진동(미룬 비타민, 반복 몸챙기기 등)
      icon: 'icon-192.png',
      badge: 'icon-192.png',
      data: { url: self.registration.scope },
    }),
  );
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const c of list) if ('focus' in c) return c.focus();
      return self.clients.openWindow(self.registration.scope);
    }),
  );
});
