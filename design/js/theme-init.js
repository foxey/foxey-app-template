// Classic (non-module) script. Put it in <head> before the stylesheet so a saved theme choice never flashes.
(function () {
  try {
    var t = localStorage.getItem('fx.theme');
    if (t === 'light' || t === 'dark') document.documentElement.setAttribute('data-theme', t);
  } catch (e) {}
})();
