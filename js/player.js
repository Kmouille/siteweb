// Lecteur audio : l'album affiché, sa pochette et ses morceaux sont dans content/player.json.
//
// Format : { "active": "id-de-l-album", "albums": [ { "id", "title", "cover", "tracks": [ { "title", "file" } ] } ] }
//   active   id de l'album affiché sur le site
//   cover    image carrée de la pochette
//   tracks   morceaux dans l'ordre d'écoute (la numérotation 01, 02... est automatique)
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

    if (typeof module !== 'undefined') {
        module.exports = { isValidAlbum: isValidAlbum, pickAlbum: pickAlbum, formatTrackNumber: formatTrackNumber };
    }
    if (typeof document === 'undefined') return;

    function buildPlayer(album) {
        var cover = document.getElementById('player-cover');
        var heading = document.getElementById('player-heading');
        var audio = document.getElementById('audioPlayer');
        var list = document.getElementById('trackList');
        if (!cover || !audio || !list) return;

        cover.src = album.cover;
        cover.alt = 'Pochette : ' + album.title + ' - Rosacanine';
        if (heading) heading.textContent = 'Écouter : ' + album.title;

        var items = [];
        var currentIndex = 0;

        function select(index, shouldPlay) {
            currentIndex = index;
            audio.src = album.tracks[index].file;
            items.forEach(function (item, itemIndex) {
                item.classList.toggle('active', itemIndex === index);
                item.firstChild.setAttribute('aria-current', itemIndex === index ? 'true' : 'false');
            });
            if (shouldPlay) {
                var playing = audio.play();
                if (playing && playing.catch) playing.catch(function () { /* lecture bloquée par le navigateur */ });
            }
        }

        album.tracks.forEach(function (track, index) {
            var item = document.createElement('li');
            var button = document.createElement('button');
            var number = document.createElement('em');
            button.type = 'button';
            number.textContent = formatTrackNumber(index);
            button.appendChild(number);
            button.appendChild(document.createTextNode(' - ' + track.title));
            button.addEventListener('click', function () { select(index, true); });
            item.appendChild(button);
            list.appendChild(item);
            items.push(item);
        });

        audio.addEventListener('ended', function () {
            if (currentIndex + 1 < album.tracks.length) select(currentIndex + 1, true);
        });

        select(0, false);
    }

    function showUnavailable() {
        var player = document.getElementById('player');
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
