// Nur für Benachrichtigungen (Android/iOS zeigen sie über den Service Worker an). Kein Offline-Cache.
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: 'window' }).then(w => (w[0] ? w[0].focus() : clients.openWindow('./'))));
});
