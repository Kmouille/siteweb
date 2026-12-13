const imagesArray = [
    "images/photos/RC-E.png",
    "images/photos/RC-photo-bio.png",
    "images/photos/RC-G.png",
    "images/photos/RC-A.png",
    "images/photos/RC-B.png",
    "images/photos/RC-L.png"
];

// DOM
const slider = document.querySelector('.slider');
const indicators = document.querySelector('.slider__indicators');
const goBackbtn = document.getElementById('goback-btn');
const goNextbtn = document.getElementById('gonext-btn');

// insérer les images et les indicateurs
imagesArray.forEach((imageSrc, index) => {
    const imageElement = document.createElement('img');
    imageElement.src = imageSrc;
    imageElement.alt = `Photo ${index + 1} sur ${imagesArray.length} du groupe Rosacanine`;
    imageElement.id = index;
    imageElement.classList.add("slide");
    slider.appendChild(imageElement);

    const indicatorElement = document.createElement("a");
    indicatorElement.href = `#${index}`;
    indicatorElement.setAttribute('aria-label', `Photo ${index + 1}`);
    indicatorElement.classList.add('indicator');
    indicators.appendChild(indicatorElement);
});

const allIndicators = [...document.getElementsByClassName('indicator')];

// La largeur d'une diapositive est relue à chaque fois : elle change avec la taille de la fenêtre
// (et elle n'est pas encore connue quand le script démarre, avant le chargement des images).
function slideWidth() {
    return slider.clientWidth;
}

function currentSlideIndex() {
    const index = Math.round(slider.scrollLeft / slideWidth());
    return Math.min(Math.max(index, 0), imagesArray.length - 1);
}

function updateNavigation() {
    const index = currentSlideIndex();
    // Attribut hidden (et non style en ligne) : sur petit écran, la feuille de style cache de toute façon les flèches.
    goBackbtn.hidden = index === 0;
    goNextbtn.hidden = index === imagesArray.length - 1;
    allIndicators.forEach((indicator, indicatorIndex) => {
        indicator.classList.toggle('active', indicatorIndex === index);
    });
}

slider.scrollTo(0, 0);
updateNavigation();
slider.addEventListener('scroll', updateNavigation);

// Navigation
goBackbtn.addEventListener('click', () => {
    slider.scrollBy(-slideWidth(), 0);
});

goNextbtn.addEventListener('click', () => {
    slider.scrollBy(slideWidth(), 0);
});

allIndicators.forEach((indicator, index) => {
    indicator.addEventListener('click', (event) => {
        event.preventDefault(); // ne change ni l'adresse de la page ni sa position verticale
        slider.scrollTo({ left: index * slideWidth() });
    });
});
