// Lecteur audio : l'album affiché, sa pochette et ses morceaux sont dans content/player.json.
//
// Format : { "active": "id-de-l-album", "albums": [ { "id", "title", "cover", "tracks": [ { "title", "file" } ] } ] }
//   active   id de l'album affiché sur le site
//   cover    image carrée de la pochette
//   tracks   morceaux dans l'ordre d'écoute (la numérotation 01, 02... est automatique)
//
// Les boutons, la barre de position et le volume sont dans index.html et stylés dans style.css.
// L'élément <audio> ne sert que de moteur : ses commandes natives sont masquées.
(function () {
    function isValidAlbum(album) {
        return Boolean(album) && typeof album.id === 'string' && album.id !== ''
            && typeof album.title === 'string' && album.title !== ''
            && typeof album.cover === 'string' && album.cover !== ''
            && Array.isArray(album.tracks) && album.tracks.length > 0
            && album.tracks.every(function (track) {
                return track && typeof track.title === 'string' && track.title !== ''
                    && typeof track.file === 'string' && track.file !== '';
            });
    }

    // Album actif, ou le premier album valide si "active" est absent ou inconnu.
    function pickAlbum(config) {
        var albums = (config && Array.isArray(config.albums) ? config.albums : []).filter(isValidAlbum);
        var active = albums.filter(function (album) { return album.id === config.active; })[0];
        return active || albums[0] || null;
    }

    function formatTrackNumber(index) {
        return String(index + 1).padStart(2, '0');
    }

    // 188.8 -> "3:08"
    function formatTime(seconds) {
        if (!isFinite(seconds) || seconds < 0) return '0:00';
        var whole = Math.floor(seconds);
        var rest = whole % 60;
        return Math.floor(whole / 60) + ':' + (rest < 10 ? '0' : '') + rest;
    }

    // Nom du fichier téléchargé : "Rosacanine - Réponds-moi.mp3" (sans les caractères interdits dans un nom de fichier)
    function downloadName(title) {
        return 'Rosacanine - ' + title.replace(/[\\/:*?"<>|]/g, '').trim() + '.mp3';
    }

    if (typeof module !== 'undefined') {
        module.exports = {
            downloadName: downloadName,
            isValidAlbum: isValidAlbum,
            pickAlbum: pickAlbum,
            formatTrackNumber: formatTrackNumber,
            formatTime: formatTime
        };
    }
    if (typeof document === 'undefined') return;

    function byId(id) { return document.getElementById(id); }

    function setFill(range) {
        var max = Number(range.max) || 1;
        range.style.setProperty('--fill', (Number(range.value) / max * 100) + '%');
    }

    function buildPlayer(album) {
        var cover = byId('player-cover');
        var heading = byId('player-heading');
        var audio = byId('audioPlayer');
        var list = byId('trackList');
        var playButton = byId('player-play');
        var previousButton = byId('player-prev');
        var nextButton = byId('player-next');
        var seek = byId('player-seek');
        var currentTime = byId('player-current');
        var totalTime = byId('player-total');
        var muteButton = byId('player-mute');
        var volume = byId('player-volume');
        var menuButton = byId('player-menu-button');
        var menuPanel = byId('player-menu-panel');
        var downloadLink = byId('player-download');
        if (!cover || !audio || !list || !playButton || !seek) return;

        cover.src = album.cover;
        cover.alt = 'Pochette : ' + album.title + ' - Rosacanine';
        if (heading) heading.textContent = 'Écouter : ' + album.title;

        var items = [];
        var currentIndex = 0;

        function play() {
            var playing = audio.play();
            if (playing && playing.catch) playing.catch(function () { /* lecture bloquée par le navigateur */ });
        }

        function select(index, shouldPlay) {
            currentIndex = index;
            audio.src = album.tracks[index].file;
            items.forEach(function (item, itemIndex) {
                item.classList.toggle('active', itemIndex === index);
                item.firstChild.setAttribute('aria-current', itemIndex === index ? 'true' : 'false');
            });
            previousButton.disabled = false;
            nextButton.disabled = index + 1 >= album.tracks.length;
            seek.value = 0;
            seek.max = 100;
            setFill(seek);
            currentTime.textContent = '0:00';
            totalTime.textContent = '0:00';
            downloadLink.href = album.tracks[index].file;
            downloadLink.setAttribute('download', downloadName(album.tracks[index].title));
            updateMediaSession();
            if (shouldPlay) play();
        }

        album.tracks.forEach(function (track, index) {
            var item = document.createElement('li');
            var button = document.createElement('button');
            var number = document.createElement('em');
            button.type = 'button';
            number.textContent = formatTrackNumber(index);
            button.appendChild(number);
            var dash = document.createElement('span');
            var title = document.createElement('span');
            dash.textContent = '-';
            title.textContent = track.title;
            button.appendChild(dash);
            button.appendChild(title);
            button.addEventListener('click', function () { select(index, true); });
            item.appendChild(button);
            list.appendChild(item);
            items.push(item);
        });

        // Lecture, pause, précédent, suivant
        playButton.addEventListener('click', function () {
            if (audio.paused) play(); else audio.pause();
        });
        audio.addEventListener('play', function () {
            playButton.classList.add('is-playing');
            playButton.setAttribute('aria-label', 'Pause');
        });
        audio.addEventListener('pause', function () {
            playButton.classList.remove('is-playing');
            playButton.setAttribute('aria-label', 'Lecture');
        });
        previousButton.addEventListener('click', function () {
            // Comme sur la plupart des lecteurs : après 3 secondes, un clic recommence le morceau.
            if (audio.currentTime > 3 || currentIndex === 0) audio.currentTime = 0;
            else select(currentIndex - 1, !audio.paused);
        });
        nextButton.addEventListener('click', function () {
            if (currentIndex + 1 < album.tracks.length) select(currentIndex + 1, !audio.paused);
        });
        audio.addEventListener('ended', function () {
            if (currentIndex + 1 < album.tracks.length) select(currentIndex + 1, true);
        });

        // Position dans le morceau
        function showProgress() {
            seek.value = audio.currentTime;
            setFill(seek);
            currentTime.textContent = formatTime(audio.currentTime);
            seek.setAttribute('aria-valuetext', formatTime(audio.currentTime) + ' sur ' + formatTime(audio.duration));
        }
        audio.addEventListener('loadedmetadata', function () {
            seek.max = audio.duration;
            totalTime.textContent = formatTime(audio.duration);
            showProgress();
        });
        audio.addEventListener('timeupdate', showProgress);
        seek.addEventListener('input', function () {
            audio.currentTime = Number(seek.value);
            showProgress();
        });

        // Volume, mémorisé dans le navigateur
        var storedVolume = null;
        try { storedVolume = window.localStorage.getItem('rosacanine-volume'); } catch (error) { /* stockage indisponible */ }
        if (storedVolume !== null && !isNaN(Number(storedVolume))) {
            audio.volume = Math.min(1, Math.max(0, Number(storedVolume)));
        }
        function showVolume() {
            volume.value = audio.muted ? 0 : audio.volume;
            setFill(volume);
            muteButton.classList.toggle('is-muted', audio.muted || audio.volume === 0);
            muteButton.setAttribute('aria-label', audio.muted ? 'Remettre le son' : 'Couper le son');
        }
        volume.addEventListener('input', function () {
            audio.muted = false;
            audio.volume = Number(volume.value);
            try { window.localStorage.setItem('rosacanine-volume', String(audio.volume)); } catch (error) { /* ignoré */ }
        });
        muteButton.addEventListener('click', function () { audio.muted = !audio.muted; });
        audio.addEventListener('volumechange', showVolume);
        showVolume();

        // Menu "..." : télécharger le morceau en cours
        function closeMenu(returnFocus) {
            menuPanel.hidden = true;
            menuButton.setAttribute('aria-expanded', 'false');
            if (returnFocus) menuButton.focus();
        }
        menuButton.addEventListener('click', function () {
            var willOpen = menuPanel.hidden;
            menuPanel.hidden = !willOpen;
            menuButton.setAttribute('aria-expanded', String(willOpen));
        });
        downloadLink.addEventListener('click', function () { closeMenu(false); });
        document.addEventListener('click', function (event) {
            if (!menuPanel.hidden && !event.target.closest('.player-menu')) closeMenu(false);
        });
        document.addEventListener('keydown', function (event) {
            if (event.key === 'Escape' && !menuPanel.hidden) closeMenu(true);
        });

        // Commandes de l'écran de verrouillage et du casque (quand le navigateur les propose)
        function updateMediaSession() {
            if (!('mediaSession' in navigator) || typeof MediaMetadata === 'undefined') return;
            navigator.mediaSession.metadata = new MediaMetadata({
                title: album.tracks[currentIndex].title,
                artist: 'Rosacanine',
                album: album.title,
                artwork: [{ src: album.cover }]
            });
        }
        if ('mediaSession' in navigator) {
            try {
                navigator.mediaSession.setActionHandler('play', play);
                navigator.mediaSession.setActionHandler('pause', function () { audio.pause(); });
                navigator.mediaSession.setActionHandler('previoustrack', function () { previousButton.click(); });
                navigator.mediaSession.setActionHandler('nexttrack', function () { nextButton.click(); });
            } catch (error) { /* action non gérée par ce navigateur */ }
        }

        select(0, false);
    }

    function showUnavailable() {
        var player = byId('player');
        if (player) player.textContent = 'Le lecteur est momentanément indisponible.';
    }

    fetch('content/player.json')
        .then(function (response) {
            if (!response.ok) throw new Error('HTTP ' + response.status);
            return response.json();
        })
        .then(function (config) {
            var album = pickAlbum(config);
            if (!album) throw new Error('Aucun album valide dans content/player.json');
            buildPlayer(album);
        })
        .catch(function (error) {
            console.error('Lecteur indisponible', error);
            showUnavailable();
        });
})();
