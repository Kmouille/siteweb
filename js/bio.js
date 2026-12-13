// Biographie : les textes sont dans content/bio.json (un seul endroit pour l'accueil et le dossier de presse).
// Dans le JSON, le nom du groupe s'écrit simplement "RosaCanine" : le C est coloré ici.
//
// Dans le HTML, un élément avec data-bio="short" (ou "more", "epk") reçoit les paragraphes correspondants.
//   data-brand-tag    balise qui entoure le C (défaut : span)
//   data-brand-class  classe de cette balise (défaut : accent)
//   data-bio-mode     "br" : un seul <p>, paragraphes séparés par une ligne vide (<br><br>)
(function () {
    var brandName = 'RosaCanine';

    function appendWithBrand(parent, text, brandTag, brandClass) {
        var parts = text.split(brandName);
        parts.forEach(function (part, index) {
            if (index > 0) {
                parent.appendChild(document.createTextNode('Rosa'));
                var letter = document.createElement(brandTag);
                if (brandClass) letter.className = brandClass;
                letter.textContent = 'C';
                parent.appendChild(letter);
                parent.appendChild(document.createTextNode('anine'));
            }
            parent.appendChild(document.createTextNode(part));
        });
    }

    function fillBio(element, paragraphs) {
        var brandTag = element.getAttribute('data-brand-tag') || 'span';
        var brandClass = element.hasAttribute('data-brand-tag') ? element.getAttribute('data-brand-class') : 'accent';
        element.textContent = '';

        if (element.getAttribute('data-bio-mode') === 'br') {
            var single = document.createElement('p');
            paragraphs.forEach(function (text, index) {
                if (index > 0) {
                    single.appendChild(document.createElement('br'));
                    single.appendChild(document.createElement('br'));
                }
                appendWithBrand(single, text, brandTag, brandClass);
            });
            element.appendChild(single);
            return;
        }

        paragraphs.forEach(function (text) {
            var paragraph = document.createElement('p');
            appendWithBrand(paragraph, text, brandTag, brandClass);
            element.appendChild(paragraph);
        });
    }

    function loadBio() {
        var elements = document.querySelectorAll('[data-bio]');
        if (elements.length === 0) return;

        fetch('content/bio.json')
            .then(function (response) {
                if (!response.ok) throw new Error('HTTP ' + response.status);
                return response.json();
            })
            .then(function (bio) {
                elements.forEach(function (element) {
                    var paragraphs = bio[element.getAttribute('data-bio')];
                    if (Array.isArray(paragraphs)) fillBio(element, paragraphs);
                });
            })
            .catch(function (error) {
                console.error('Biographie indisponible', error);
            });
    }

    if (typeof module !== 'undefined') module.exports = { appendWithBrand: appendWithBrand };
    if (typeof document !== 'undefined') {
        if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', loadBio);
        else loadBio();
    }
})();
