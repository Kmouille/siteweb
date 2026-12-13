// Biographie : les textes sont dans content/bio.json (un seul endroit pour l'accueil et le dossier de presse).
// Dans le JSON, le nom du groupe s'écrit simplement "RosaCanine" : le C est coloré ici.
//
// Dans le HTML, un élément avec data-bio="short" (ou "more", "epk") reçoit les paragraphes correspondants.
//   data-brand-tag    balise qui entoure le C (défaut : span)
//   data-brand-class  classe de cette balise (défaut : accent)
//   data-bio-mode     "br" : un seul <p>, paragraphes séparés par une ligne vide (<br><br>)
(() => {
    const brandName = 'RosaCanine';

    function appendWithBrand(parent, text, brandTag, brandClass) {
        text.split(brandName).forEach((part, index) => {
            if (index > 0) {
                const letter = document.createElement(brandTag);
                if (brandClass) letter.className = brandClass;
                letter.textContent = 'C';
                parent.append('Rosa', letter, 'anine');
            }
            parent.append(part);
        });
    }

    function fillBio(element, paragraphs) {
        const brandTag = element.dataset.brandTag || 'span';
        const brandClass = element.hasAttribute('data-brand-tag') ? element.dataset.brandClass : 'accent';
        element.textContent = '';

        if (element.dataset.bioMode === 'br') {
            const single = document.createElement('p');
            paragraphs.forEach((text, index) => {
                if (index > 0) single.append(document.createElement('br'), document.createElement('br'));
                appendWithBrand(single, text, brandTag, brandClass);
            });
            element.appendChild(single);
            return;
        }

        paragraphs.forEach((text) => {
            const paragraph = document.createElement('p');
            appendWithBrand(paragraph, text, brandTag, brandClass);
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
