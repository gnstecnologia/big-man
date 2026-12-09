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

  // ---- 2. Carrossel de unidades (infinito: 3 visiveis, avanca 1 a cada 4s) ----
  function setupUnitsCarousels(){
    var cars=document.querySelectorAll('.units-carousel');
    for(var c=0;c<cars.length;c++){
      (function(car){
        var track=car.querySelector('.units-track');
        var pag=car.querySelector('.units-pagination');
        var prev=car.querySelector('.units-prev');
        var next=car.querySelector('.units-next');
        if(!track) return;
        var slides=Array.prototype.slice.call(track.children);
        var n=slides.length;
        if(n<2) return;
        for(var k=0;k<n;k++){var cl=slides[k].cloneNode(true);cl.setAttribute('aria-hidden','true');track.appendChild(cl);}
        var all=Array.prototype.slice.call(track.children);
        var idx=0, timer=null, paused=false;
        function perView(){var w=car.offsetWidth;return w>1023?3:(w>767?2:1);}
        function layout(){var pv=perView();var gap=10;var w=(car.offsetWidth-gap*(pv-1))/pv;for(var i=0;i<all.length;i++){all[i].style.width=w+'px';}}
        function step(){var a=slides[0],b=slides[1];return b?b.offsetLeft-a.offsetLeft:(a.offsetWidth||0);}
        function go(p,anim){track.style.transition=anim?'transform .5s ease':'none';track.style.transform='translate3d('+(-p*step())+'px,0,0)';}
        function setBullets(){if(!pag)return;var dots=pag.children;for(var d=0;d<dots.length;d++){dots[d].classList.toggle('active',d===idx);}}
        function update(){go(idx,true);setBullets();}
        function nextSlide(){idx++;if(idx>=n){idx=0;setBullets();go(n,true);setTimeout(function(){go(0,false);},500);}else{update();}}
        function prevSlide(){if(idx===0){idx=n-1;go(idx,false);setBullets();}else{idx--;update();}}
        function start(){stop();timer=setInterval(function(){if(!paused)nextSlide();},2500);}
        function stop(){if(timer){clearInterval(timer);timer=null;}}
        function restart(){stop();start();}
        if(pag){pag.innerHTML='';for(var d=0;d<n;d++){(function(di){var dot=document.createElement('button');dot.type='button';dot.className='units-dot';dot.setAttribute('aria-label','Ir para o slide '+(di+1));dot.addEventListener('click',function(){idx=di;update();restart();});pag.appendChild(dot);})(d);}}
        if(prev)prev.addEventListener('click',function(){prevSlide();restart();});
        if(next)next.addEventListener('click',function(){nextSlide();restart();});
        car.addEventListener('mouseenter',function(){paused=true;});
        car.addEventListener('mouseleave',function(){paused=false;});
        layout();
        go(0,false);setBullets();
        var rm=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if(!rm){start();}
        var rt;window.addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(function(){layout();go(idx,false);},200);});
      })(cars[c]);
    }
  }
  setupUnitsCarousels();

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
