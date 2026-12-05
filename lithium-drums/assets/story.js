// A hit travels down the story's cable as you scroll, lighting each section it reaches
(function(){
  var story = document.getElementById('story');
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!story || reduceMotion) return; // otherwise every chapter simply shows lit
  var spine = story.querySelector('.spine');
  var chapters = Array.prototype.slice.call(story.querySelectorAll('.chapter'));
  var nodes = chapters.map(function(ch){ return ch.querySelector('.ch-node'); });
  story.classList.add('armed');
  var ticking = false;
  function update(){
    ticking = false;
    var vh = window.innerHeight || document.documentElement.clientHeight;
    var r = spine.getBoundingClientRect();
    var p = Math.min(1, Math.max(0, (vh * 0.6 - r.top) / r.height));
    story.style.setProperty('--p', p.toFixed(4));
    var y = r.top + p * r.height;
    nodes.forEach(function(n, i){
      var nr = n.getBoundingClientRect();
      chapters[i].classList.toggle('lit', nr.top + nr.height / 2 <= y + 1);
    });
  }
  function onScroll(){ if(!ticking){ ticking = true; window.requestAnimationFrame(update); } }
  window.addEventListener('scroll', onScroll, {passive:true});
  window.addEventListener('resize', onScroll);
  update();
})();

