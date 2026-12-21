/* Boxes rise into place, one after another, as they come into view.
   Without this script, or with reduced motion switched on, everything simply shows. */
(function () {
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.documentElement.classList.add('motion');
  document.addEventListener('DOMContentLoaded', function () {
    var seen = new IntersectionObserver(function (entries) {
      entries.filter(function (e) { return e.isIntersecting; }).forEach(function (e, i) {
        e.target.style.setProperty('--wait', Math.min(i, 8) * 80 + 'ms');
        e.target.classList.add('in');
        seen.unobserve(e.target);
      });
    });
    document.querySelectorAll('.it,.out').forEach(function (box) { seen.observe(box); });
  });
})();
