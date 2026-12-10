/// <reference types="@sveltejs/kit" />
import { build, files, version } from '$service-worker';

const CACHE_NAME = `autostudio-pwa-${version}`;
const ASSETS = [...build, ...files];

self.addEventListener('install', (event) => {
	const swEvent = event as ExtendableEvent;
	swEvent.waitUntil(
		caches
			.open(CACHE_NAME)
			.then((cache) => cache.addAll(ASSETS))
			.then(() => {
				(self as unknown as ServiceWorkerGlobalScope).skipWaiting();
			})
	);
});

self.addEventListener('activate', (event) => {
	const swEvent = event as ExtendableEvent;
	swEvent.waitUntil(
		caches.keys().then(async (keys) => {
			for (const key of keys) {
				if (key !== CACHE_NAME) await caches.delete(key);
			}
			await (self as unknown as ServiceWorkerGlobalScope).clients.claim();
		})
	);
});

self.addEventListener('fetch', (event) => {
	const fetchEvent = event as FetchEvent;
	if (fetchEvent.request.method !== 'GET') return;

	const url = new URL(fetchEvent.request.url);
	if (url.origin !== self.location.origin) return;

	// Never cache tokenized client APIs or auth redirects aggressively
	if (url.pathname.startsWith('/api/')) return;

	fetchEvent.respondWith(
		(async () => {
			const cache = await caches.open(CACHE_NAME);
			if (ASSETS.includes(url.pathname)) {
				const cached = await cache.match(url.pathname);
				if (cached) return cached;
			}

			try {
				const response = await fetch(fetchEvent.request);
				if (response.status === 200 && response.type === 'basic') {
					cache.put(fetchEvent.request, response.clone());
				}
				return response;
			} catch {
				const cached = await cache.match(fetchEvent.request);
				if (cached) return cached;
				return new Response('Modo Offline NextGen AutoStudio — Los cambios locales se sincronizarán al reconectar.', {
					status: 503,
					headers: { 'Content-Type': 'text/plain; charset=utf-8' }
				});
			}
		})()
	);
});
