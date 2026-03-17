/**
 * PWA Service Worker
 * 支持离线运行和缓存
 */

const CACHE_NAME = 'vision-pro-v1';
const ASSETS = [
    '/',
    '/index.html',
    '/styles/main.css',
    '/js/main.js',
    '/js/webxr-module.js'
];

// 安装事件
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => {
                console.log('缓存资源');
                return cache.addAll(ASSETS);
            })
            .catch((error) => {
                console.log('缓存失败:', error);
            })
    );
});

// 激活事件
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    if (cacheName !== CACHE_NAME) {
                        console.log('删除旧缓存:', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
});

// 获取事件
self.addEventListener('fetch', (event) => {
    event.respondWith(
        caches.match(event.request)
            .then((response) => {
                if (response) {
                    return response;
                }
                return fetch(event.request);
            })
            .catch(() => {
                // 离线时返回缓存的首页
                if (event.request.mode === 'navigate') {
                    return caches.match('/index.html');
                }
            })
    );
});

// 后台同步
self.addEventListener('sync', (event) => {
    if (event.tag === 'sync-data') {
        event.waitUntil(syncData());
    }
});

async function syncData() {
    // 后台数据同步逻辑
    console.log('后台同步数据');
}

// 推送通知
self.addEventListener('push', (event) => {
    const options = {
        body: event.data?.text() || '新的空间体验可用',
        icon: '/icon-192.png',
        badge: '/badge-192.png',
        vibrate: [100, 50, 100],
        data: {
            dateOfArrival: Date.now(),
            primaryKey: 1
        }
    };

    event.waitUntil(
        self.registration.showNotification('Vision Pro 体验', options)
    );
});
