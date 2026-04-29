// EAV Bus Manager - Service Worker v1
const CACHE_NAME = 'eav-bus-mobile-v1';
const urlsToCache = [
  './',
  './EAV-bus-MOBILE-v1.html',
  './manifest.json'
];

// Install event
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      console.log('[SW] Cache aperta');
      return cache.addAll(urlsToCache).catch(err => {
        console.log('[SW] Errore caching:', err);
      });
    })
  );
  self.skipWaiting();
});

// Activate event
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            console.log('[SW] Cancello cache vecchia:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Fetch event - Network first, fallback to cache
self.addEventListener('fetch', event => {
  // Solo GET requests
  if (event.request.method !== 'GET') return;

  event.respondWith(
    fetch(event.request)
      .then(response => {
        // Se online, aggiorna cache
        if (response.ok) {
          caches.open(CACHE_NAME).then(cache => {
            cache.put(event.request, response.clone());
          });
        }
        return response;
      })
      .catch(() => {
        // Se offline, usa cache
        return caches.match(event.request)
          .then(response => {
            if (response) return response;
            
            // Fallback per Google Maps (non disponibile offline)
            if (event.request.url.includes('maps.google.com')) {
              return new Response('Google Maps non disponibile offline', {
                status: 503,
                statusText: 'Service Unavailable'
              });
            }
            
            return new Response('Risorsa non disponibile offline', {
              status: 503,
              statusText: 'Service Unavailable'
            });
          });
      })
  );
});

// Background sync (future feature)
self.addEventListener('sync', event => {
  if (event.tag === 'sync-reports') {
    event.waitUntil(syncReports());
  }
});

async function syncReports() {
  console.log('[SW] Sincronizzazione report...');
  // TODO: Implementare sincronizzazione GitHub
}
