# Site de Rosacanine

https://rosacanine.fr · site statique (HTML, CSS, JavaScript), sans build. Audit et plan : [`docs/AUDIT.md`](docs/AUDIT.md).

## 1. Modifier les dates et la bio

### Concerts : `content/concerts.json`

Une ligne par concert :

```json
{ "date": "2026-12-12", "venue": "Festival Panissal", "city": "La Salvetat Peyralès (12)" },
```

- `date` : **AAAA-MM-JJ**. `endDate` (facultatif) : dernier jour d'une résidence. `city` peut être vide (`""`).
- Pas de tri ni de déplacement à faire : le site classe "à venir" et "passés" avec la date du jour.
- JSON : guillemets droits `"`, virgule à la fin de chaque ligne **sauf la dernière**.

### Bio : `content/bio.json`

`short` et `more` pour l'accueil, `epk` pour le dossier de presse. Un élément de liste = un paragraphe.
Écrire `RosaCanine` en texte simple : le C rose est ajouté par le site.

### Vérifier (facultatif, Node.js requis)

```bash
node --test test/
```

## 2. Lancer en local

Prérequis : Git et Python 3.

```bash
git clone https://github.com/Rosacanine/siteweb.git
cd siteweb
python3 serve.py                   # Windows : py serve.py
```

Ouvrir http://localhost:8000 (arrêt : `Ctrl+C`). Ne pas ouvrir `index.html` par double-clic.
Autres pages : `/musique`, `/epk`. `serve.py` (et non `python -m http.server`) permet de se positionner dans un morceau.
Alternative : extension VS Code "Live Server" (port 5501 déjà réglé).

À contrôler : concerts et bio affichés, bouton **+** de la bio (téléphone) et des concerts passés, vidéos, lecteur audio, console (F12) sans erreur rouge.

## 3. Mettre en ligne

`git add -A`, `git commit -m "Description"`, `git push` sur `main` : GitHub Pages publie en 1 à 2 minutes
(suivi : onglet **Actions**). Cache : jusqu'à 10 minutes, `Ctrl+F5` pour forcer.
Domaine chez IONOS (DNS), site chez GitHub Pages. Ne jamais supprimer le fichier `CNAME`.

## Dépannage

| Symptôme | Solution |
| --- | --- |
| Liste de concerts vide ou "indisponibles" | Erreur dans `concerts.json` (virgule, guillemet) : `node --test test/` ou console (F12) |
| `Address already in use` | Autre port : `python3 serve.py 8001` |
| Impossible de se positionner dans un morceau | Utiliser `serve.py` (le serveur Python de base ne le gère pas) |
| Page sans mise en forme | Passer par `http://localhost:8000`, pas par double-clic |

## Contenu du dépôt

`content/` textes modifiables · `media/music/` les 5 morceaux · `images/` · `fonts/` police Oswald · `js/` · `style/` · `test/` · `robots.txt`, `sitemap.xml`.
Images : 1600 px maximum, WebP ou JPEG, moins de 300 Ko ([`docs/IMAGES-TODO.md`](docs/IMAGES-TODO.md)).
