// Biographie : les textes sont dans content/bio.json.
// Dans le JSON, le nom du groupe s'écrit simplement "RosaCanine" : le C rose est ajouté ici.
//
// Dans le HTML, un élément avec data-bio="short" (ou "more") reçoit les paragraphes correspondants.
(() => {
    const brandName = 'RosaCanine';

    function appendWithBrand(parent, text) {
        text.split(brandName).forEach((part, index) => {
            if (index > 0) {
                const letter = document.createElement('span');
                letter.className = 'accent';
                letter.textContent = 'C';
                parent.append('Rosa', letter, 'anine');
            }
            parent.append(part);
        });
    }

    function fillBio(element, paragraphs) {
        element.textContent = '';
        paragraphs.forEach((text) => {
            const paragraph = document.createElement('p');
            appendWithBrand(paragraph, text);
            element.appendChild(paragraph);
        });
    }

    function loadBio() {
        const elements = document.querySelectorAll('[data-bio]');
        if (elements.length === 0) return;

        fetch('content/bio.json')
            .then((response) => {
                if (!response.ok) throw new Error(`HTTP ${response.status}`);
                return response.json();
            })
            .then((bio) => {
                elements.forEach((element) => {
                    const paragraphs = bio[element.dataset.bio];
                    if (Array.isArray(paragraphs)) fillBio(element, paragraphs);
                });
            })
            .catch((error) => console.error('Biographie indisponible', error));
    }

    if (typeof document === 'undefined') return;
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', loadBio);
    else loadBio();
})();
