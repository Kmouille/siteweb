# Site de Rosacanine

Site officiel : https://rosacanine.fr

Site statique : du HTML, du CSS et un peu de JavaScript. Pas d'installation de dépendances, pas de build.

Le rapport d'audit technique est dans [`docs/AUDIT.md`](docs/AUDIT.md).

## Lancer le site chez soi

### 1. Installer les outils (une seule fois)

Il faut **Git** et **Python 3**. Rien d'autre.

- Git : https://git-scm.com/downloads
- Python 3 : https://www.python.org/downloads/ (sous Windows, cocher "Add Python to PATH")

Vérifier dans un terminal :

```bash
git --version
python3 --version      # sous Windows : py --version
```

### 2. Récupérer le site (une seule fois)

```bash
git clone https://github.com/Rosacanine/siteweb.git
cd siteweb
```

Pour récupérer les dernières modifications plus tard : `git pull`.

### 3. Démarrer le site

Dans le dossier `siteweb` :

```bash
python3 -m http.server 8000      # sous Windows : py -m http.server 8000
```

Ouvrir http://localhost:8000 dans le navigateur. Pour arrêter : `Ctrl+C` dans le terminal.

Ne pas ouvrir `index.html` par double-clic : le navigateur bloque alors certains chargements.

**Alternative avec VS Code** : installer l'extension "Live Server", clic droit sur `index.html`, "Open with Live Server".
Le port 5501 est déjà réglé dans `.vscode/settings.json`, le site s'ouvre sur http://127.0.0.1:5501.

### 4. Les pages

| Adresse locale | Page | Adresse en ligne |
| --- | --- | --- |
| http://localhost:8000/ | Accueil | https://rosacanine.fr/ |
| http://localhost:8000/musique.html | Liens d'écoute de l'EP | https://rosacanine.fr/musique |
| http://localhost:8000/epk.html | Dossier de presse et booking | https://rosacanine.fr/epk |
| http://localhost:8000/presentation.html | Présentation PDF | https://rosacanine.fr/presentation |

En local il faut écrire `.html` à la fin. En ligne, GitHub Pages l'ajoute tout seul.

## Ce qui vient d'ailleurs (internet obligatoire)

Même en local, l'accueil charge ces éléments depuis Internet :

- **Les dates de concert**, le **lecteur audio** (5 MP3) et la **pochette** viennent du dépôt `Rosacanine/data`
  (`https://rosacanine.github.io/data/...`).
- Google Analytics et les vidéos YouTube. La police Oswald est hébergée dans `fonts/`.

Conséquence : en local, on voit les dates **en ligne**, pas celles d'un fichier modifié chez soi (voir plus bas).

## Vérifier que tout marche (5 minutes)

Cocher chaque ligne après avoir démarré le site :

- [ ] L'accueil s'affiche : logo, photo, biographie, concerts, vidéos, lecteur à droite.
- [ ] Le bouton **+** de la biographie déplie et replie le texte.
- [ ] Le bouton **+** de Concerts affiche les concerts passés.
- [ ] La liste "à venir" ne contient aucune date déjà passée.
- [ ] Un clic sur chaque vidéo lance YouTube (cliquer tout de suite après le chargement de la page).
- [ ] Un clic sur un titre du lecteur lance le morceau, la fin d'un morceau passe au suivant.
- [ ] Les 4 icônes réseaux (Facebook, Instagram, YouTube, email) ouvrent la bonne page.
- [ ] `musique.html` : les 7 plateformes s'ouvrent.
- [ ] `epk.html` : le carrousel défile, les deux boutons PDF téléchargent un vrai PDF.
- [ ] Sur téléphone (ou fenêtre étroite, F12 puis icône mobile) : rien ne déborde.
- [ ] F12, onglet Console : pas de ligne rouge.

Connu aujourd'hui (voir `docs/AUDIT.md`) : le PDF de présentation et le plan de scène ne se téléchargent pas correctement.

## Modifier le contenu

### Les dates de concert (aujourd'hui)

Les dates ne sont **pas** dans ce dépôt. Elles sont dans le dépôt `Rosacanine/data`, fichier `js/concerts.js` :

1. Ouvrir https://github.com/Rosacanine/data/blob/main/js/concerts.js, cliquer sur le crayon.
2. Ajouter une ligne dans `concertsAvenir`, sur le modèle des autres, sans oublier la virgule entre deux lignes :
   `{ date: "12 Décembre 2026", lieu: "Nom de la salle", ville: "Ville (31)" },`
3. Après le concert, **couper** la ligne et la **coller en haut** de `concertsPasses`.
4. Enregistrer ("Commit changes"). Le site se met à jour en 1 à 10 minutes.

Si une erreur de syntaxe se glisse (virgule oubliée, guillemet manquant), la liste entière disparaît du site.

### La biographie, les liens, les textes

Dans `index.html` (bloc `bio-content`) puis `epk.html`. Le texte est écrit à deux endroits : penser à modifier les deux.
Écrire `Rosa<span class="accent">C</span>anine` pour garder le C rose.

### Les images

Avant d'ajouter une photo, la réduire : **1600 px de large maximum, format WebP ou JPEG, moins de 300 Ko**.
Une photo de 3 Mo ralentit tout le site.

## Mettre en ligne

1. Modifier, tester en local (liste ci-dessus).
2. `git add -A`, `git commit -m "Description courte"`, `git push` (ou "Commit" depuis VS Code).
3. GitHub Pages publie la branche `main` en 1 à 2 minutes (onglet **Actions** du dépôt pour suivre).
4. Vérifier https://rosacanine.fr en navigation privée, ou avec `Ctrl+F5` (le cache dure 10 minutes).

Le domaine est chez IONOS (DNS), le site est hébergé par GitHub Pages. Le fichier `CNAME` ne doit jamais être supprimé.

## Si ça ne marche pas

| Symptôme | Cause probable | Solution |
| --- | --- | --- |
| `python3` introuvable | Python absent ou non ajouté au PATH | Sous Windows, essayer `py`. Sinon réinstaller en cochant "Add Python to PATH" |
| `Address already in use` | Le port 8000 est pris | Essayer un autre port : `python3 -m http.server 8001` |
| Page blanche ou sans mise en forme | Ouverture par double-clic | Passer par `http://localhost:8000` |
| `404` sur `/musique` en local | Pas de `.html` | Ouvrir `/musique.html` |
| Pas de concerts, pas de musique | Pas de connexion, ou dépôt `data` indisponible | Vérifier Internet, ouvrir https://rosacanine.github.io/data/js/concerts.js |
| Ancienne version en ligne | Cache | `Ctrl+F5`, attendre 10 minutes |

## Contenu du dépôt

```
index.html            accueil
musique.html          liens d'écoute
epk.html              dossier de presse, booking
presentation.html     affichage du PDF de présentation
js/index.js           bio, vidéos, lecteur audio, concerts
js/analytics.js       Google Analytics (identifiant écrit une seule fois)
js/carroussel.js      carrousel de l'EPK
style/                feuilles de style (une par page, plus la version mobile), fonts*.css pour la police
fonts/                police Oswald hébergée sur le site (licence OFL)
robots.txt, sitemap.xml  référencement
images/               logos, photos, icônes
CNAME                 nom de domaine (ne pas supprimer)
docs/AUDIT.md         audit technique et plan d'amélioration
```
