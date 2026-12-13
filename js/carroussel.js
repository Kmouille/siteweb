// Carrousel de photos de la page EPK : la liste des photos est dans content/photos.json (ordre d'affichage).
(() => {
    const slider = document.querySelector('.slider');
    const indicators = document.querySelector('.slider__indicators');
    const goBackButton = document.getElementById('goback-btn');
    const goNextButton = document.getElementById('gonext-btn');
    let photoCount = 0;
    let allIndicators = [];

    // La largeur d'une diapositive est relue à chaque fois : elle change avec la taille de la fenêtre.
    const slideWidth = () => slider.clientWidth;

    function currentSlideIndex() {
        const index = Math.round(slider.scrollLeft / slideWidth());
        return Math.min(Math.max(index, 0), photoCount - 1);
    }

    function updateNavigation() {
        const index = currentSlideIndex();
        // Attribut hidden (et non style en ligne) : sur petit écran, la feuille de style cache de toute façon les flèches.
        goBackButton.hidden = index === 0;
        goNextButton.hidden = index === photoCount - 1;
        allIndicators.forEach((indicator, indicatorIndex) => {
            indicator.classList.toggle('active', indicatorIndex === index);
        });
    }

    function buildCarousel(photos) {
        photoCount = photos.length;
        photos.forEach((photo, index) => {
            const image = document.createElement('img');
            image.src = photo;
            image.alt = `Photo ${index + 1} sur ${photoCount} du groupe Rosacanine`;
            image.id = index;
            // La première photo est visible tout de suite, les autres ne se chargent que lorsqu'on s'en approche.
            image.loading = index === 0 ? 'eager' : 'lazy';
            if (index === 0) image.fetchPriority = 'high';
            image.classList.add('slide');
            slider.appendChild(image);

            const indicator = document.createElement('a');
            indicator.href = `#${index}`;
            indicator.setAttribute('aria-label', `Photo ${index + 1}`);
            indicator.classList.add('indicator');
            indicator.addEventListener('click', (event) => {
                event.preventDefault(); // ne change ni l'adresse de la page ni sa position verticale
                slider.scrollTo({ left: index * slideWidth() });
            });
            indicators.appendChild(indicator);
        });
        allIndicators = [...indicators.children];

        slider.addEventListener('scroll', updateNavigation);
        goBackButton.addEventListener('click', () => slider.scrollBy(-slideWidth(), 0));
        goNextButton.addEventListener('click', () => slider.scrollBy(slideWidth(), 0));
        slider.scrollTo(0, 0);
        updateNavigation();
    }

    fetch('content/photos.json')
        .then((response) => {
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            return response.json();
        })
        .then((photos) => {
            if (!Array.isArray(photos) || photos.length === 0) throw new Error('content/photos.json est vide');
            buildCarousel(photos);
        })
        .catch((error) => console.error('Carrousel indisponible', error));
})();
