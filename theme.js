(function () {
  var d = document;
  d.documentElement.classList.add('js');

  var secs = d.querySelectorAll('main section:not(#inicio)');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-inview'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    secs.forEach(function (s) { io.observe(s); });
  } else {
    secs.forEach(function (s) { s.classList.add('is-inview'); });
  }
})();
