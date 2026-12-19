// Minimal site scripting
(function(){
  var yearEl = document.getElementById('year');
  if(yearEl) yearEl.textContent = new Date().getFullYear();

  // --- Header links are underlined for the section in view ---
  var links = {};
  document.querySelectorAll('.nav-section').forEach(function(a){ links[a.getAttribute('href').slice(1)] = a; });
  if('IntersectionObserver' in window){
    var obs = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        var a = links[e.target.id];
        if(a) a.classList.toggle('active', e.isIntersecting);
      });
    }, {rootMargin: '-45% 0px -54% 0px'});
    Object.keys(links).forEach(function(id){ var s = document.getElementById(id); if(s) obs.observe(s); });
  }

  // --- Click a screenshot to see it full size ---
  if(!window.HTMLDialogElement) return;
  var box = document.createElement('dialog'); box.className = 'lightbox'; box.setAttribute('aria-label', 'Screenshot');
  var big = document.createElement('img');
  var close = document.createElement('button'); close.type = 'button'; close.setAttribute('aria-label', 'Close'); close.textContent = '×';
  box.appendChild(big); box.appendChild(close);
  document.body.appendChild(box);
  box.addEventListener('click', function(){ box.close(); }); // the backdrop, the picture or the button

  document.querySelectorAll('.shot img').forEach(function(img){
    function show(){ big.src = img.src; big.alt = img.alt; box.showModal(); }
    // reachable from the keyboard too
    img.tabIndex = 0;
    img.setAttribute('role', 'button');
    img.addEventListener('click', show);
    img.addEventListener('keydown', function(e){
      if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); show(); }
    });
  });
})();
