// Vidéos YouTube : une vignette (façade) est affichée, le lecteur YouTube n'est chargé qu'au clic.
// L'API YouTube sert à désactiver les sous-titres. Elle est chargée au premier survol ou clic sur une vignette.
// Un clic qui arrive avant la fin du chargement est mis en attente, puis exécuté.
(() => {
    let apiCallbacks = [];
    let apiRequested = false;

    function loadApi() {
        if (apiRequested) return;
        apiRequested = true;

        const previousReadyHandler = window.onYouTubeIframeAPIReady;
        window.onYouTubeIframeAPIReady = () => {
            if (typeof previousReadyHandler === 'function') previousReadyHandler();
            const callbacks = apiCallbacks;
            apiCallbacks = [];
            callbacks.forEach((callback) => callback());
        };

        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        tag.onerror = () => { apiRequested = false; }; // réseau bloqué : nouvel essai au prochain clic
        document.head.appendChild(tag);
    }

    function whenApiReady(callback) {
        if (window.YT && window.YT.Player) {
            callback();
            return;
        }
        apiCallbacks.push(callback);
        loadApi();
    }

    function startPlayer(containerId, videoId) {
        new YT.Player(containerId, {
            videoId,
            host: 'https://www.youtube-nocookie.com',
            playerVars: {
                autoplay: 1,
                rel: 0,
                cc_load_policy: 0, // pas de sous-titres par défaut
                hl: 'fr'
            },
            events: {
                onReady: (event) => {
                    const player = event.target;
                    player.playVideo();
                    // Force la désactivation de la piste de sous-titres dès la lecture
                    try {
                        player.unloadModule('captions');
                        player.setOption('captions', 'track', {});
                    } catch (error) { /* module de sous-titres non chargé */ }
                }
            }
        });
    }

    document.querySelectorAll('.youtube-facade').forEach((facade, index) => {
        facade.addEventListener('pointerenter', loadApi, { once: true });

        facade.addEventListener('click', () => {
            const videoId = facade.dataset.id;
            if (!videoId || facade.dataset.started) return;
            facade.dataset.started = 'true';

            // La vignette reste affichée tant que l'API n'est pas prête.
            whenApiReady(() => {
                const containerId = `yt-player-container-${index}`;
                const container = document.createElement('div');
                container.id = containerId;
                facade.textContent = '';
                facade.appendChild(container);
                startPlayer(containerId, videoId);
            });
        });
    });
})();
