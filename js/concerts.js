// Concerts : la liste est dans content/concerts.json.
// "À venir" et "passés" sont calculés avec la date du jour : il n'y a rien à déplacer à la main.
//
// Format d'une ligne : { "date": "2026-12-12", "endDate": "2026-12-14", "venue": "Salle", "city": "Ville (31)" }
//   date     jour du concert (ou premier jour), au format AAAA-MM-JJ
//   endDate  facultatif, dernier jour d'un concert ou d'une résidence sur plusieurs jours
//   venue    lieu
//   city     ville, peut rester vide
(function () {
    var monthNames = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet',
        'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];

    function parseIsoDate(isoDate) {
        var parts = isoDate.split('-');
        return new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    }

    function startOfDay(date) {
        return new Date(date.getFullYear(), date.getMonth(), date.getDate());
    }

    function lastDay(concert) {
        return parseIsoDate(concert.endDate || concert.date);
    }

    // "27 Mars 2026", "25 au 26 Novembre 2025", "30 Novembre au 2 Décembre 2025"
    function formatDateRange(concert) {
        var start = parseIsoDate(concert.date);
        var startText = start.getDate() + ' ' + monthNames[start.getMonth()] + ' ' + start.getFullYear();
        if (!concert.endDate || concert.endDate === concert.date) return startText;

        var end = parseIsoDate(concert.endDate);
        var endText = end.getDate() + ' ' + monthNames[end.getMonth()] + ' ' + end.getFullYear();
        if (start.getFullYear() !== end.getFullYear()) return startText + ' au ' + endText;
        if (start.getMonth() !== end.getMonth()) {
            return start.getDate() + ' ' + monthNames[start.getMonth()] + ' au ' + endText;
        }
        return start.getDate() + ' au ' + endText;
    }

    // Tri stable : à égalité de date, l'ordre du fichier est conservé.
    function splitConcerts(concerts, today) {
        var indexed = concerts.map(function (concert, index) { return { concert: concert, index: index }; });
        function byDate(direction) {
            return function (a, b) {
                var difference = parseIsoDate(a.concert.date) - parseIsoDate(b.concert.date);
                return direction * difference || a.index - b.index;
            };
        }
        function unwrap(item) { return item.concert; }
        return {
            upcoming: indexed.filter(function (item) { return lastDay(item.concert) >= today; })
                .sort(byDate(1)).map(unwrap),
            past: indexed.filter(function (item) { return lastDay(item.concert) < today; })
                .sort(byDate(-1)).map(unwrap)
        };
    }

    function isValidConcert(concert) {
        return concert && /^\d{4}-\d{2}-\d{2}$/.test(concert.date) && typeof concert.venue === 'string'
            && concert.venue.trim() !== '' && (concert.endDate === undefined || /^\d{4}-\d{2}-\d{2}$/.test(concert.endDate));
    }

    function buildMusicEvents(upcomingConcerts) {
        return upcomingConcerts.map(function (concert) {
            var event = {
                '@context': 'https://schema.org',
                '@type': 'MusicEvent',
                name: 'Rosacanine en concert - ' + concert.venue,
                startDate: concert.date,
                eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
                location: { '@type': 'Place', name: concert.venue },
                performer: { '@type': 'MusicGroup', name: 'Rosacanine' }
            };
            if (concert.endDate) event.endDate = concert.endDate;
            if (concert.city) event.location.address = concert.city;
            return event;
        });
    }

    if (typeof module !== 'undefined') {
        module.exports = {
            formatDateRange: formatDateRange,
            splitConcerts: splitConcerts,
            isValidConcert: isValidConcert,
            buildMusicEvents: buildMusicEvents
        };
    }
    if (typeof document === 'undefined') return;

    function createSeparator() {
        var separator = document.createElement('img');
        separator.className = 'sep-icon';
        separator.src = 'images/logo/icons/tiret2.svg';
        separator.alt = '';
        separator.setAttribute('aria-hidden', 'true');
        return separator;
    }

    function renderConcerts(containerId, concerts, emptyMessage) {
        var container = document.getElementById(containerId);
        if (!container) return;
        container.textContent = '';

        if (concerts.length === 0) {
            var message = document.createElement('p');
            message.className = 'concerts-empty';
            message.textContent = emptyMessage;
            container.appendChild(message);
            return;
        }

        concerts.forEach(function (concert) {
            var row = document.createElement('div');
            row.className = 'concert';

            var time = document.createElement('time');
            time.setAttribute('datetime', concert.date);
            time.textContent = formatDateRange(concert);

            var venue = document.createElement('span');
            venue.className = 'lieu';
            venue.textContent = concert.venue;

            var city = document.createElement('span');
            city.className = 'ville';
            city.textContent = concert.city || '';

            row.appendChild(time);
            row.appendChild(createSeparator());
            row.appendChild(venue);
            row.appendChild(createSeparator());
            row.appendChild(city);
            container.appendChild(row);
        });
    }

    function publishMusicEvents(upcomingConcerts) {
        if (upcomingConcerts.length === 0) return;
        var script = document.createElement('script');
        script.type = 'application/ld+json';
        script.textContent = JSON.stringify(buildMusicEvents(upcomingConcerts));
        document.head.appendChild(script);
    }

    fetch('content/concerts.json')
        .then(function (response) {
            if (!response.ok) throw new Error('HTTP ' + response.status);
            return response.json();
        })
        .then(function (concerts) {
            var valid = concerts.filter(function (concert) {
                var ok = isValidConcert(concert);
                if (!ok) console.warn('Concert ignoré, ligne invalide :', concert);
                return ok;
            });
            var lists = splitConcerts(valid, startOfDay(new Date()));
            renderConcerts('concerts-avenir', lists.upcoming, 'Aucun concert annoncé pour le moment.');
            renderConcerts('concerts-passes', lists.past, 'Aucun concert passé.');
            publishMusicEvents(lists.upcoming);
        })
        .catch(function (error) {
            console.error('Concerts indisponibles', error);
            renderConcerts('concerts-avenir', [], 'Les dates de concert sont momentanément indisponibles.');
        });
})();
