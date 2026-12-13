// Google Analytics : l'identifiant n'est écrit qu'ici, toutes les pages chargent ce fichier.
(() => {
    const measurementId = 'G-91H8NZ161R';

    const gaScript = document.createElement('script');
    gaScript.async = true;
    gaScript.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
    document.head.appendChild(gaScript);

    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    gtag('js', new Date());
    gtag('config', measurementId);
})();
