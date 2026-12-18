/* Avant le premier affichage : thème, et même couleur pour la barre de l'heure. */
(function () {
  var mq = matchMedia('(prefers-color-scheme: dark)');
  window.csTheme = function (pref) {
    if (pref) localStorage.setItem('cs_theme', pref);
    var p = localStorage.getItem('cs_theme') || 'auto', d = p === 'auto' ? mq.matches : p === 'dark';
    document.documentElement.dataset.theme = d ? 'dark' : 'light';
    document.querySelector('meta[name="theme-color"]').content = d ? '#10141f' : '#eef0f6';
    dispatchEvent(new Event('cs-theme'));
    return p;
  };
  mq.addEventListener('change', function () { window.csTheme(); });
  window.csTheme();
})();
