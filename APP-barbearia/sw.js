// Service Worker para Barbearia Premium
// Fornece funcionalidade offline e cache de recursos

// Define o nome do cache para a aplicação. 
// É uma boa prática versionar o nome do cache para facilitar a atualização de recursos.
const CACHE_NAME = 'barbearia-premium-v1';

// Lista de URLs que devem ser cacheadas na instalação do Service Worker.
// Inclui recursos essenciais para o funcionamento offline da aplicação.
const urlsToCache = [
    '/',
    '/index.html',
    '/styles.css',
    '/script.js',
    'https://cdn.tailwindcss.com',
    'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css'
];

// Evento 'install' - é acionado quando o Service Worker é instalado.
// Utilizado para cachear os recursos da aplicação.
self.addEventListener('install', event => {
    // event.waitUntil espera a Promise resolver para garantir que a instalação não termine antes do cache ser populado.
    event.waitUntil(
        caches.open(CACHE_NAME) // Abre o cache com o nome definido.
            .then(cache => {
                console.log('Cache opened');
                // Adiciona todas as URLs da lista ao cache.
                return cache.addAll(urlsToCache);
            })
    );
});

// Evento 'fetch' - é acionado para cada requisição feita pela página.
// Permite interceptar a requisição e servir uma resposta do cache se disponível.
self.addEventListener('fetch', event => {
    // event.respondWith intercepta a requisição e fornece uma resposta personalizada.
    event.respondWith(
        caches.match(event.request) // Procura por uma resposta correspondente no cache.
            .then(response => {
                // Se a resposta for encontrada no cache, a retorna.
                // Caso contrário, faz a requisição à rede.
                return response || fetch(event.request);
            }
        )
    );
});

// Evento 'activate' - é acionado quando o Service Worker é ativado.
// Utilizado para limpar caches antigos e garantir que a nova versão do Service Worker esteja no controle.
self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys().then(cacheNames => {
            // Promise.all aguarda a conclusão de todas as exclusões de cache.
            return Promise.all(
                cacheNames.map(cacheName => {
                    // Se o nome do cache não for o atual, ele é excluído.
                    if (cacheName !== CACHE_NAME) {
                        console.log('Deleting old cache:', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
});

// Evento 'sync' para sincronização em segundo plano (funcionalidade futura).
// Seria usado para sincronizar agendamentos feitos offline quando a conexão for restaurada.
self.addEventListener('sync', event => {
    if (event.tag === 'background-sync') {
        event.waitUntil(doBackgroundSync());
    }
});

// Função para executar a sincronização em segundo plano.
function doBackgroundSync() {
    // Aqui seria implementada a lógica para sincronizar os dados.
    console.log('Background sync triggered');
    return Promise.resolve();
}

// Evento 'push' para notificações push (funcionalidade futura).
// É acionado quando o servidor envia uma notificação push.
self.addEventListener('push', event => {
    // Opções para a notificação.
    const options = {
        body: event.data ? event.data.text() : 'Nova notificação da Barbearia Premium',
        icon: '/icon-192x192.png',
        badge: '/badge-72x72.png',
        vibrate: [100, 50, 100],
        data: {
            dateOfArrival: Date.now(),
            primaryKey: 1
        },
        actions: [
            {
                action: 'explore',
                title: 'Ver Agendamento',
                icon: '/check-icon.png'
            },
            {
                action: 'close',
                title: 'Fechar',
                icon: '/close-icon.png'
            }
        ]
    };

    // Exibe a notificação.
    event.waitUntil(
        self.registration.showNotification('Barbearia Premium', options)
    );
});

// Evento 'notificationclick' - é acionado quando o usuário clica na notificação.
self.addEventListener('notificationclick', event => {
    // Fecha a notificação.
    event.notification.close();

    // Se a ação for 'explore', abre a aplicação.
    if (event.action === 'explore') {
        event.waitUntil(
            clients.openWindow('/')
        );
    }
});
