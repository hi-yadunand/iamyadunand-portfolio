const hero = document.querySelector('[data-helix-hero]');

if (hero) initHelixHero(hero);

function initHelixHero(hero) {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function playIntro() {
    if (motion.matches || hero.hasAttribute('data-helix-intro') || window.scrollY > 32 ||
        document.documentElement.hasAttribute('data-preloader-active')) return;

    hero.setAttribute('data-helix-intro', '');
  }

  function syncMotion() {
    hero.toggleAttribute('data-helix-active', !motion.matches);
  }

  document.addEventListener('portfolio:preloader-complete', playIntro, { once: true });
  motion.addEventListener('change', syncMotion);
  syncMotion();
  playIntro();
}
