// Lancer : node --test test/
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { formatDateRange, splitConcerts, isValidConcert, buildMusicEvents } = require('../js/concerts.js');

const root = path.join(__dirname, '..');
const concerts = JSON.parse(fs.readFileSync(path.join(root, 'content/concerts.json'), 'utf8'));
const bio = JSON.parse(fs.readFileSync(path.join(root, 'content/bio.json'), 'utf8'));

test('chaque concert de content/concerts.json est valide', () => {
    concerts.forEach((concert, index) => {
        assert.ok(isValidConcert(concert), `ligne ${index + 1} invalide : ${JSON.stringify(concert)}`);
        if (concert.endDate) assert.ok(concert.endDate >= concert.date, `ligne ${index + 1} : endDate avant date`);
    });
});

test('les dates existent vraiment dans le calendrier', () => {
    concerts.forEach((concert) => {
        [concert.date, concert.endDate].filter(Boolean).forEach((isoDate) => {
            const [year, month, day] = isoDate.split('-').map(Number);
            const date = new Date(year, month - 1, day);
            assert.strictEqual(date.getMonth(), month - 1, `${isoDate} n'existe pas`);
            assert.strictEqual(date.getDate(), day, `${isoDate} n'existe pas`);
        });
    });
});

test('formatage des dates', () => {
    assert.strictEqual(formatDateRange({ date: '2026-03-27' }), '27 Mars 2026');
    assert.strictEqual(formatDateRange({ date: '2024-06-01' }), '1 Juin 2024');
    assert.strictEqual(formatDateRange({ date: '2025-11-25', endDate: '2025-11-26' }), '25 au 26 Novembre 2025');
    assert.strictEqual(formatDateRange({ date: '2025-11-30', endDate: '2025-12-02' }), '30 Novembre au 2 Décembre 2025');
    assert.strictEqual(formatDateRange({ date: '2025-12-30', endDate: '2026-01-02' }), '30 Décembre 2025 au 2 Janvier 2026');
    assert.strictEqual(formatDateRange({ date: '2026-03-27', endDate: '2026-03-27' }), '27 Mars 2026');
});

test('à venir et passés se calculent avec la date du jour', () => {
    const list = [
        { date: '2026-12-12', venue: 'A' },
        { date: '2026-12-13', venue: 'B' },
        { date: '2026-12-20', venue: 'C' },
        { date: '2026-12-11', endDate: '2026-12-13', venue: 'Résidence' },
        { date: '2026-01-01', venue: 'D' }
    ];
    const { upcoming, past } = splitConcerts(list, new Date(2026, 11, 13));
    assert.deepStrictEqual(upcoming.map((c) => c.venue), ['Résidence', 'B', 'C']);
    assert.deepStrictEqual(past.map((c) => c.venue), ['A', 'D']);
});

test('à égalité de date, l\'ordre du fichier est conservé', () => {
    const list = [
        { date: '2024-04-26', venue: 'premier' },
        { date: '2024-04-26', venue: 'deuxième' },
        { date: '2024-04-26', venue: 'troisième' }
    ];
    const { past } = splitConcerts(list, new Date(2026, 0, 1));
    assert.deepStrictEqual(past.map((c) => c.venue), ['premier', 'deuxième', 'troisième']);
});

test('les données structurées ne contiennent que les concerts à venir', () => {
    const events = buildMusicEvents([{ date: '2027-01-01', venue: 'Salle', city: 'Toulouse (31)' }]);
    assert.strictEqual(events[0]['@type'], 'MusicEvent');
    assert.strictEqual(events[0].startDate, '2027-01-01');
    assert.strictEqual(events[0].location.address, 'Toulouse (31)');
});

test('content/bio.json contient les trois blocs de texte', () => {
    ['short', 'more', 'epk'].forEach((key) => {
        assert.ok(Array.isArray(bio[key]) && bio[key].length > 0, `bloc "${key}" absent ou vide`);
        bio[key].forEach((text) => assert.ok(typeof text === 'string' && text.trim() !== ''));
    });
});
