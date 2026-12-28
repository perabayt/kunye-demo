/* KÜNYE ana ekran uygulaması için arka plan çalışanı.
   Sayfa ve dosyalar önce ağdan istenir; bağlantı yoksa son kopya önbellekten verilir.
   Demo verisi zaten tarayıcının kendi deposunda (IndexedDB) tutulduğu için burada önbelleğe alınmaz. */
const ONBELLEK = 'kunye-v2' // 28.12.2026: yeni harf işareti; eski simgeler önbellekten silinir

self.addEventListener('install', () => self.skipWaiting())

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((adlar) => Promise.all(adlar.filter((a) => a !== ONBELLEK).map((a) => caches.delete(a))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (e) => {
  const istek = e.request
  if (istek.method !== 'GET') return
  const url = new URL(istek.url)
  if (url.origin !== location.origin || url.pathname.includes('/demo/')) return
  e.respondWith(
    fetch(istek)
      .then((yanit) => {
        if (yanit.ok) {
          const kopya = yanit.clone()
          caches.open(ONBELLEK).then((c) => c.put(istek, kopya))
        }
        return yanit
      })
      .catch(() => caches.match(istek).then((k) => k || caches.match('./'))),
  )
})
