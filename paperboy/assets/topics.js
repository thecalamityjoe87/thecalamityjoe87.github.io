// The floating topics from Discover Feeds, as they move in the app: a port of
// src/ui/components/feeds/floatingTopics.vala in the Paperboy repository.
// The pictures (assets/topics) are public domain or CC0; the app's data/images/topics/SOURCES.md credits them.
(function(){
  // A few feeds for each topic, from the app's own list: name and site.
  var FEEDS = {
    gaming: [["IGN", "ign.com"], ["Kotaku", "kotaku.com"], ["Polygon", "polygon.com"], ["PC Gamer", "pcgamer.com"]],
    photography: [["PetaPixel", "petapixel.com"], ["DPReview", "dpreview.com"], ["Fstoppers", "fstoppers.com"], ["Digital Photography School", "digital-photography-school.com"]],
    food: [["Eater", "eater.com"], ["Bon Appétit", "bonappetit.com"], ["Saveur", "saveur.com"], ["Epicurious", "epicurious.com"]],
    travel: [["Condé Nast Traveler", "cntraveler.com"], ["Atlas Obscura", "atlasobscura.com"], ["Nomadic Matt", "nomadicmatt.com"], ["Matador Network", "matadornetwork.com"]],
    music: [["Pitchfork", "pitchfork.com"], ["Rolling Stone – Music", "rollingstone.com"], ["Stereogum", "stereogum.com"], ["Billboard", "billboard.com"]],
    movies: [["IndieWire", "indiewire.com"], ["/Film", "slashfilm.com"], ["RogerEbert.com", "rogerebert.com"], ["The Hollywood Reporter – Movies", "hollywoodreporter.com"]],
    books: [["Literary Hub", "lithub.com"], ["Book Riot", "bookriot.com"], ["The Marginalian", "themarginalian.org"], ["The Paris Review", "theparisreview.org"]],
    design: [["Colossal", "thisiscolossal.com"], ["Design Milk", "design-milk.com"], ["Creative Bloq", "creativebloq.com"], ["Yanko Design", "yankodesign.com"]],
    fashion: [["Vogue", "vogue.com"], ["Hypebeast", "hypebeast.com"], ["The Business of Fashion", "businessoffashion.com"], ["WWD", "wwd.com"]],
    cooking: [["Smitten Kitchen", "smittenkitchen.com"], ["RecipeTin Eats", "recipetineats.com"], ["Budget Bytes", "budgetbytes.com"], ["King Arthur Baking", "kingarthurbaking.com"]],
    gardening: [["Fine Gardening", "finegardening.com"], ["BBC Gardeners' World Magazine", "gardenersworld.com"], ["Gardenista", "gardenista.com"], ["Savvy Gardening", "savvygardening.com"]],
    cars: [["Car and Driver", "caranddriver.com"], ["Jalopnik", "jalopnik.com"], ["The Drive", "thedrive.com"], ["Motor1", "motor1.com"]],
    space: [["Space.com", "space.com"], ["NASA", "nasa.gov"], ["Universe Today", "universetoday.com"], ["NASASpaceflight", "nasaspaceflight.com"]],
    history: [["HistoryExtra", "historyextra.com"], ["Smithsonian – History", "smithsonianmag.com"], ["Archaeology Magazine", "archaeology.org"], ["Medievalists.net", "medievalists.net"]],
    climate: [["Grist", "grist.org"], ["Carbon Brief", "carbonbrief.org"], ["Yale Climate Connections", "yaleclimateconnections.org"], ["Yale Environment 360", "e360.yale.edu"]],
    ai: [["MIT Technology Review – AI", "technologyreview.com"], ["TechCrunch – AI", "techcrunch.com"], ["The Decoder", "the-decoder.com"], ["Simon Willison", "simonwillison.net"]],
    programming: [["Stack Overflow Blog", "stackoverflow.blog"], ["GitHub Blog", "blog.github.com"], ["DEV Community", "dev.to"], ["freeCodeCamp", "freecodecamp.org"]],
    cybersecurity: [["Krebs on Security", "krebsonsecurity.com"], ["BleepingComputer", "bleepingcomputer.com"], ["The Hacker News", "thehackernews.com"], ["Schneier on Security", "schneier.com"]],
    linux: [["Phoronix", "phoronix.com"], ["OMG! Ubuntu", "omgubuntu.co.uk"], ["It's FOSS", "itsfoss.com"], ["LWN.net", "lwn.net"]],
    crypto: [["The Block", "theblock.co"], ["Decrypt", "decrypt.co"], ["Cointelegraph", "cointelegraph.com"], ["Bitcoin Magazine", "bitcoinmagazine.com"]],
    parenting: [["Scary Mommy", "scarymommy.com"], ["ParentData", "parentdata.org"], ["Motherly", "mother.ly"], ["Today's Parent", "todaysparent.com"]],
    pets: [["Love Meow", "lovemeow.com"], ["Dogster", "dogster.com"], ["Catster", "catster.com"], ["Whole Dog Journal", "whole-dog-journal.com"]],
    architecture: [["ArchDaily", "archdaily.com"], ["Dezeen", "dezeen.com"], ["Architectural Digest", "architecturaldigest.com"], ["Dwell", "dwell.com"]],
    startups: [["TechCrunch – Startups", "techcrunch.com"], ["Hacker News Front Page", "news.ycombinator.com"], ["Crunchbase News", "news.crunchbase.com"], ["Product Hunt", "producthunt.com"]],
    diy: [["Hackaday", "hackaday.com"], ["Make:", "makezine.com"], ["Family Handyman", "familyhandyman.com"], ["Bob Vila", "bobvila.com"]]
  };
  var WHIRLS = [2, 3, 5];        // the current: whirls side by side across the width
  var CURRENT_SPEED = 14, WANDER_SPEED = 5;
  var DRAG = 1.6, STOP_DRAG = 9; // how quickly a card takes on the speed of the water around it
  var FREE_OVERLAP = 0.15, PUSH = 65;
  var HELD_GROWTH = 0.12;
  var GAP = 34, GAP_SPEED = 190, GAP_DRAG = 9; // clear water around the card being pointed at
  var AREA_PER_CARD = 11800 / (110 * 83);      // room for each card, in cards

  var stage = document.querySelector('.topics');
  var results = document.querySelector('.topic-feeds');
  if(!stage || !results || !window.IntersectionObserver || !window.ResizeObserver) return;

  var width = 0, height = 0, cardWidth = 0, cardHeight = 0;
  var time = Math.random() * 1000, last = 0, frame = 0, visible = false, top = 1;
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');

  function between(a, b){ return a + Math.random() * (b - a); }
  function clamp(v, low, high){ return Math.max(low, Math.min(high, v)); }

  var names = Object.keys(FEEDS);
  for(var i = names.length - 1; i > 0; i--){
    var j = Math.floor(Math.random() * (i + 1)), swap = names[i];
    names[i] = names[j]; names[j] = swap;
  }
  var cards = names.map(function(topic){
    var el = document.createElement('button');
    el.type = 'button';
    el.className = 'topic';
    el.setAttribute('aria-pressed', 'false');
    var img = document.createElement('img');
    img.alt = ''; img.width = 220; img.height = 165; img.draggable = false;
    var label = document.createElement('span');
    label.textContent = '#' + topic;
    el.appendChild(img); el.appendChild(label);
    stage.appendChild(el);
    var card = {topic: topic, el: el, img: img, x: 0, y: 0, vx: 0, vy: 0, held: 0, hold: false, shown: false,
                size: between(0.9, 1.12), phase: between(0, 2 * Math.PI)};
    function update(){
      var hold = el.matches(':hover') || el.matches(':focus-visible');
      if(hold && !card.hold) el.style.zIndex = ++top;
      card.hold = hold;
      if(!frame) draw();
    }
    ['pointerenter', 'pointerleave', 'focus', 'blur'].forEach(function(name){ el.addEventListener(name, update); });
    el.addEventListener('click', function(){ choose(card); });
    return card;
  });

  function halfWidth(c){ return cardWidth * c.size * (1 + HELD_GROWTH * c.held) / 2; }
  function halfHeight(c){ return cardHeight * c.size * (1 + HELD_GROWTH * c.held) / 2; }

  // --- The water ---
  // Whirls that run along the edges instead of into them, plus a little drifting of its own.
  function current(c, want){
    want.x = WANDER_SPEED * Math.sin(time * 0.31 + c.phase);
    want.y = WANDER_SPEED * Math.sin(time * 0.43 + c.phase * 2);
    var down = Math.PI * c.y / height;
    WHIRLS.forEach(function(whirls, i){
      var across = whirls * Math.PI * c.x / width;
      var strength = CURRENT_SPEED * Math.sin(time * (0.07 + 0.03 * i) + i * 2.1);
      want.x += strength * Math.sin(across) * Math.cos(down);
      want.y -= strength * Math.min(1, whirls * height / width) * Math.cos(across) * Math.sin(down);
    });
  }

  function pushApart(c, want){
    cards.forEach(function(o){
      if(o === c || !o.shown) return;
      var dx = c.x - o.x, dy = c.y - o.y;
      var overlapX = halfWidth(c) + halfWidth(o) - Math.abs(dx);
      var overlapY = halfHeight(c) + halfHeight(o) - Math.abs(dy);
      if(overlapX <= 0 || overlapY <= 0) return;
      var smaller = 4 * Math.min(halfWidth(c) * halfHeight(c), halfWidth(o) * halfHeight(o));
      var excess = Math.min(1, overlapX * overlapY / smaller) - FREE_OVERLAP;
      if(excess <= 0) return;
      var distance = Math.max(1, Math.hypot(dx, dy));
      want.x += PUSH * excess * dx / distance;
      want.y += PUSH * excess * dy / distance;
    });
  }

  // Moves a card out of the gap around the one being pointed at. Returns how far into the gap it is, 0 to 1.
  function makeWay(c, want){
    var deepest = 0;
    cards.forEach(function(o){
      if(o === c || !o.shown || o.held < 0.01) return;
      var dx = c.x - o.x, dy = c.y - o.y;
      var apartX = Math.abs(dx) - halfWidth(c) - halfWidth(o);
      var apartY = Math.abs(dy) - halfHeight(c) - halfHeight(o);
      var apart = apartX > 0 && apartY > 0 ? Math.hypot(apartX, apartY) : Math.max(apartX, apartY);
      if(apart >= GAP) return;
      // don't pin it against an edge where there's no room for it
      var fitsX = (dx < 0 ? o.x : width - o.x) - halfWidth(o) >= GAP + 2 * halfWidth(c);
      var fitsY = (dy < 0 ? o.y : height - o.y) - halfHeight(o) >= GAP + 2 * halfHeight(c);
      var roomier = o.y < height / 2 ? 1 : -1;
      if(fitsX && !fitsY) dy = 0;
      else if(!fitsX){ dx = 0; if(!fitsY) dy = roomier; }
      if(dx === 0 && dy === 0) dy = roomier;
      var distance = Math.hypot(dx, dy);
      var depth = Math.min(1, (GAP - apart) / GAP) * o.held;
      want.x += GAP_SPEED * depth * dx / distance;
      want.y += GAP_SPEED * depth * dy / distance;
      deepest = Math.max(deepest, depth);
    });
    return deepest;
  }

  function step(elapsed){
    time += elapsed;
    cards.forEach(function(c){
      if(!c.shown) return;
      c.held += ((c.hold ? 1 : 0) - c.held) * Math.min(1, 10 * elapsed);
      var want = {x: 0, y: 0}, drag = STOP_DRAG;
      if(!c.hold){
        current(c, want);
        pushApart(c, want);
        drag = DRAG + (GAP_DRAG - DRAG) * makeWay(c, want);
      }
      var follow = Math.min(1, drag * elapsed);
      c.vx += (want.x - c.vx) * follow;
      c.vy += (want.y - c.vy) * follow;
      c.x += c.vx * elapsed;
      c.y += c.vy * elapsed;
      keepInside(c);
    });
  }

  function keepInside(c){
    var x = clamp(c.x, halfWidth(c), width - halfWidth(c)), y = clamp(c.y, halfHeight(c), height - halfHeight(c));
    if(x !== c.x) c.vx = 0;
    if(y !== c.y) c.vy = 0;
    c.x = x; c.y = y;
  }

  function draw(){
    cards.forEach(function(c){
      if(!c.shown) return;
      var scale = c.size * (1 + HELD_GROWTH * c.held);
      c.el.style.transform = 'translate(' + (c.x - cardWidth / 2) + 'px,' + (c.y - cardHeight / 2) + 'px) scale(' + scale + ')';
    });
  }

  // --- Layout ---
  // Spread out evenly to begin with, but not in neat rows.
  function scatter(count){
    var columns = Math.max(1, Math.round(Math.sqrt(count * width / (2.5 * height))));
    var rows = Math.ceil(count / columns);
    cards.forEach(function(c, i){
      var cell = i % (columns * rows);
      c.x = (cell % columns + between(0.3, 0.7)) * width / columns;
      c.y = (Math.floor(cell / columns) + between(0.3, 0.7)) * height / rows;
    });
  }

  new ResizeObserver(function(){
    var w = stage.clientWidth, h = stage.clientHeight;
    if(!w || !h) return;
    cardWidth = cards[0].el.offsetWidth; cardHeight = cards[0].el.offsetHeight;
    var count = clamp(Math.floor(w * h / (AREA_PER_CARD * cardWidth * cardHeight)), 1, cards.length);
    var first = !width;
    if(!first) cards.forEach(function(c){ c.x *= w / width; c.y *= h / height; });
    width = w; height = h;
    if(first) scatter(count);
    cards.forEach(function(c, i){
      c.shown = i < count;
      c.el.style.visibility = c.shown ? 'visible' : 'hidden';
      if(c.shown) keepInside(c);
    });
    // let them settle, so none starts out buried
    if(first) for(var n = 0; n < 60; n++) step(0.05);
    draw();
  }).observe(stage);

  // --- Only moves while it's on screen, and not for anyone who prefers less motion ---
  function tick(now){
    step(last ? Math.min((now - last) / 1000, 0.05) : 0);
    last = now;
    draw();
    frame = requestAnimationFrame(tick);
  }
  function run(){
    cancelAnimationFrame(frame);
    frame = 0; last = 0;
    if(visible && !still.matches) frame = requestAnimationFrame(tick);
  }
  new IntersectionObserver(function(entries){ visible = entries[entries.length - 1].isIntersecting; run(); }).observe(stage);
  if(still.addEventListener) still.addEventListener('change', run);

  // pictures load as the section gets near
  var near = new IntersectionObserver(function(entries){
    if(!entries.some(function(e){ return e.isIntersecting; })) return;
    near.disconnect();
    cards.forEach(function(c){ c.img.src = 'assets/topics/' + c.topic + '.webp'; });
  }, {rootMargin: '800px 0px'});
  near.observe(stage);

  // --- Choosing a topic shows some of its feeds ---
  function add(parent, tag, text){
    var el = document.createElement(tag);
    el.textContent = text;
    parent.appendChild(el);
    return el;
  }
  function choose(card){
    cards.forEach(function(c){ c.el.setAttribute('aria-pressed', String(c === card)); });
    results.textContent = '';
    add(results, 'h3', 'Feeds about #' + card.topic);
    var list = document.createElement('ul');
    FEEDS[card.topic].forEach(function(feed){
      var item = document.createElement('li');
      add(item, 'b', feed[0]);
      add(item, 'span', feed[1]);
      list.appendChild(item);
    });
    results.appendChild(list);
  }
  choose(cards[0]); // so there's something to see before anyone picks
})();
