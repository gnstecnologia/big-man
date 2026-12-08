(function () {
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- 1. Cartas empilhadas (StackSection) ----
  function layoutStack() {
    var stacks = document.querySelectorAll('[data-stack]');
    for (var i = 0; i < stacks.length; i++) {
      var el = stacks[i];
      el.style.top = Math.min(0, window.innerHeight - el.offsetHeight) + 'px';
    }
  }
  layoutStack();
  window.addEventListener('resize', layoutStack);
  if ('ResizeObserver' in window) {
    var ro = new ResizeObserver(layoutStack);
    document.querySelectorAll('[data-stack]').forEach(function (el) { ro.observe(el); });
  }

  // ---- 2. Parallax ----
  if (reduced) return;
  var els = document.querySelectorAll('[data-parallax-y],[data-parallax-x],[data-parallax-opacity]');
  if (!els.length) return;

  function progress(el, mode) {
    var r = el.getBoundingClientRect();
    var vh = window.innerHeight || 1;
    if (mode === 'exit') {
      return Math.min(1, Math.max(0, -r.top / (r.height || 1)));
    }
    return Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
  }

  function num(attr) {
    return this.getAttribute(attr).split(',').map(Number);
  }

  function apply() {
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      var mode = el.getAttribute('data-parallax-mode') || 'enter';
      var p = progress(el, mode);
      var x = 0, y = 0;
      if (el.hasAttribute('data-parallax-y')) { var a = num.call(el, 'data-parallax-y'); y = a[0] + (a[1] - a[0]) * p; }
      if (el.hasAttribute('data-parallax-x')) { var b = num.call(el, 'data-parallax-x'); x = b[0] + (b[1] - b[0]) * p; }
      el.style.translate = x + '% ' + y + '%';
      if (el.hasAttribute('data-parallax-opacity')) { var o = num.call(el, 'data-parallax-opacity'); el.style.opacity = o[0] + (o[1] - o[0]) * p; }
    }
  }

  var raf = false;
  function onScroll() {
    if (raf) return;
    raf = true;
    requestAnimationFrame(function () { raf = false; apply(); });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  apply();
})();
