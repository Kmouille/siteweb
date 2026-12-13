document.addEventListener('DOMContentLoaded', function () {

    // ─── 1. BIO TOGGLE (Déplier/Replier) ───
    var bioToggle = document.getElementById('bio-toggle');
    var bioSuite = document.getElementById('bio-suite');

    if (bioToggle && bioSuite) {
        bioToggle.addEventListener('click', function () {
            var isVisible = bioSuite.classList.toggle('visible');
            bioToggle.classList.toggle('active', isVisible);
            bioToggle.setAttribute('aria-expanded', isVisible);
            bioToggle.setAttribute('aria-label', isVisible ? 'Réduire la biographie' : 'Développer la biographie');
        });
    }

    // ─── 2. FAÇADE YOUTUBE (AVEC API POUR BLOQUER LES SOUS-TITRES) ───
    // L'API YouTube n'est chargée qu'au premier survol, focus ou clic sur une vignette.
    // Un clic qui arrive avant la fin du chargement est mis en attente, puis exécuté.
    var youtubeApiCallbacks = [];
    var youtubeApiRequested = false;

    function whenYouTubeApiReady(callback) {
        if (window.YT && window.YT.Player) {
            callback();
            return;
        }
        youtubeApiCallbacks.push(callback);
        loadYouTubeApi();
    }

    function loadYouTubeApi() {
        if (youtubeApiRequested) return;
        youtubeApiRequested = true;

        var previousReadyHandler = window.onYouTubeIframeAPIReady;
        window.onYouTubeIframeAPIReady = function () {
            if (typeof previousReadyHandler === 'function') previousReadyHandler();
            var callbacks = youtubeApiCallbacks;
            youtubeApiCallbacks = [];
            callbacks.forEach(function (callback) { callback(); });
        };

        var tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        tag.onerror = function () {
            // Réseau bloqué : on autorise un nouvel essai au prochain clic.
            youtubeApiRequested = false;
        };
        document.head.appendChild(tag);
    }

    function startYouTubePlayer(facade, containerId, videoId) {
        new YT.Player(containerId, {
            videoId: videoId,
            host: 'https://www.youtube-nocookie.com',
            playerVars: {
                'autoplay': 1,
                'rel': 0,
                'cc_load_policy': 0, // Désactive l'affichage par défaut des sous-titres
                'hl': 'fr'
            },
            events: {
                'onReady': function (event) {
                    var player = event.target;
                    player.playVideo();

                    // Force la désactivation de la piste de sous-titres dès la lecture
                    try {
                        player.unloadModule('captions');
                        player.setOption('captions', 'track', {});
                    } catch (e) {
                        // Sécurité si le module n'est pas chargé
                    }
                }
            }
        });
    }

    document.querySelectorAll('.youtube-facade').forEach(function (facade, index) {
        facade.addEventListener('pointerenter', loadYouTubeApi, { once: true });

        facade.addEventListener('click', function () {
            var videoId = facade.getAttribute('data-id');
            if (!videoId || facade.getAttribute('data-started')) return;
            facade.setAttribute('data-started', 'true');

            // Une seule fois par vignette. La vignette reste affichée tant que l'API n'est pas prête.
            whenYouTubeApiReady(function () {
                // ID unique pour chaque lecteur (ex: yt-player-container-0, yt-player-container-1)
                var containerId = 'yt-player-container-' + index;
                var playerContainer = document.createElement('div');
                playerContainer.id = containerId;

                facade.innerHTML = '';
                facade.appendChild(playerContainer);

                startYouTubePlayer(facade, containerId, videoId);
            });
        });
    });

    // ─── 3. CHARGEMENT DES CONCERTS ───
    // Les listes `concertsAvenir` et `concertsPasses` viennent de
    // https://rosacanine.github.io/data/js/concerts.js (chargé par index.html).
    var separatorIcon = '<img class="sep-icon" src="images/logo/icons/tiret2.svg" alt="" aria-hidden="true">';

    function renderConcerts(containerId, concertList) {
        var container = document.getElementById(containerId);
        if (!container || !Array.isArray(concertList)) return;
        container.innerHTML = '';
        concertList.forEach(function (concert) {
            var row = document.createElement('div');
            row.className = 'concert';
            row.innerHTML = '<time>' + concert.date + '</time>' + separatorIcon +
                '<span class="lieu">' + concert.lieu + '</span>' + separatorIcon +
                '<span class="ville">' + concert.ville + '</span>';
            container.appendChild(row);
        });
    }

    renderConcerts('concerts-avenir', typeof concertsAvenir !== 'undefined' ? concertsAvenir : []);
    renderConcerts('concerts-passes', typeof concertsPasses !== 'undefined' ? concertsPasses : []);

    // ─── 4. CONCERTS PASSÉS TOGGLE ───
    var concertsToggle = document.getElementById('concerts-toggle');
    var concertsPassesDiv = document.getElementById('concerts-passes');
    var titrePassesDiv = document.getElementById('titre-passes');

    if (concertsToggle && concertsPassesDiv) {
        concertsToggle.addEventListener('click', function () {
            var estVisible = concertsPassesDiv.style.display !== 'none';

            if (estVisible) {
                concertsPassesDiv.style.display = 'none';
                if (titrePassesDiv) {
                    titrePassesDiv.style.display = 'none';
                }
                concertsToggle.classList.remove('active');
                concertsToggle.setAttribute('aria-expanded', 'false');
                concertsToggle.setAttribute('aria-label', 'Afficher les concerts passés');
            } else {
                concertsPassesDiv.style.display = ''; // retour à l'affichage défini par le CSS
                if (titrePassesDiv) {
                    titrePassesDiv.textContent = '';
                    titrePassesDiv.style.borderBottom = '1px solid #FF008C';
                    titrePassesDiv.style.margin = '20px 0';
                    titrePassesDiv.style.display = 'block';
                }
                concertsToggle.classList.add('active');
                concertsToggle.setAttribute('aria-expanded', 'true');
                concertsToggle.setAttribute('aria-label', 'Masquer les concerts passés');
            }
        });
    }

    // ─── 5. LECTEUR AUDIO ───
    var playerAudio = document.querySelector('.player audio');
    var trackItems = document.querySelectorAll('.player .tracklist li');

    if (playerAudio && trackItems.length > 0) {
        var currentTrackIndex = 0;

        function jouerChanson(index) {
            if (index < 0 || index >= trackItems.length) return;

            currentTrackIndex = index;
            var item = trackItems[index];
            var audioSrc = item.getAttribute('data-src');

            if (audioSrc) {
                playerAudio.src = audioSrc;
                playerAudio.play();

                trackItems.forEach(function (el) {
                    el.classList.remove('active');
                });
                item.classList.add('active');
            }
        }

        trackItems.forEach(function (item, idx) {
            item.addEventListener('click', function () {
                jouerChanson(idx);
            });
        });

        playerAudio.addEventListener('ended', function () {
            var nextIndex = currentTrackIndex + 1;
            if (nextIndex < trackItems.length) {
                jouerChanson(nextIndex);
            }
        });
    }

});
