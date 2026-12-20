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

  // --- The languages drift past in two rows ---
  var languages = document.querySelector('.languages');
  if(languages){
    var names = Array.from(languages.querySelectorAll('p span'));
    var half = Math.ceil(names.length / 2);
    var ticker = document.createElement('div');
    ticker.className = 'ticker';
    ticker.setAttribute('aria-hidden', 'true'); // the list itself is still there to be read
    [names.slice(0, half), names.slice(half)].forEach(function(rowNames){
      var row = document.createElement('div');
      row.className = 'ticker-row';
      for(var copy = 0; copy < 3; copy++) rowNames.forEach(function(name){ row.appendChild(name.cloneNode(true)); });
      ticker.appendChild(row);
    });
    languages.appendChild(ticker);
    languages.classList.add('ticking');
  }

  // --- Version, download links and release list come from GitHub ---
  // On any failure the page keeps what's written in index.html.
  if(window.fetch) fetch('https://api.github.com/repos/thecalamityjoe87/paperboy/releases?per_page=20')
    .then(function(res){ if(!res.ok) throw new Error('GitHub answered ' + res.status); return res.json(); })
    .then(showReleases)
    .catch(function(err){ console.warn('Could not load the latest release:', err); });

  function findAsset(release, ending){
    return release.assets.filter(function(a){ return a.name.slice(-ending.length) === ending; })[0];
  }

  // "v0.15.2a" -> "0.15"
  function seriesOf(release){ return release.tag_name.replace(/^v/, '').split('.').slice(0, 2).join('.'); }

  // The opening paragraph of the release notes, without its Markdown
  function summaryOf(release){
    var text = (release.body || '').split(/\r?\n\s*\r?\n/).filter(function(block){
      return block.trim() && !/^\s*(#|[-*+]\s|\*\*[^*]+\*\*\s*$)/.test(block);
    })[0] || release.name || '';
    return text.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/\*\*|`/g, '').replace(/\s+/g, ' ').trim();
  }

  function showReleases(releases){
    // a release without its AppImage is still being uploaded
    releases = releases.filter(function(r){ return !r.draft && !r.prerelease && findAsset(r, '.AppImage'); });
    var latest = releases[0];
    if(!latest) return;

    var app = findAsset(latest, '.AppImage');
    var checksum = findAsset(latest, '.AppImage.sha256');
    var text = {
      tag: latest.tag_name,
      series: seriesOf(latest),
      file: app.name,
      size: (app.size / 1e6).toFixed(1) + ' MB'
    };
    var urls = {
      download: app.browser_download_url,
      checksum: checksum ? checksum.browser_download_url : latest.html_url
    };
    document.querySelectorAll('[data-release]').forEach(function(el){ el.textContent = text[el.dataset.release]; });
    document.querySelectorAll('[data-release-link]').forEach(function(el){ el.href = urls[el.dataset.releaseLink]; });

    // every release in the current series, newest first
    var list = document.querySelector('.releases');
    list.textContent = '';
    releases.filter(function(r){ return seriesOf(r) === text.series; }).forEach(function(r){
      var row = document.createElement('div');
      var dt = document.createElement('dt'), dd = document.createElement('dd'), time = document.createElement('time');
      time.dateTime = r.published_at;
      time.textContent = new Date(r.published_at).toLocaleDateString('en-US', {year: 'numeric', month: 'long', day: 'numeric'});
      dt.textContent = r.tag_name.replace(/^v/, '') + ' ';
      dt.appendChild(time);
      dd.textContent = summaryOf(r);
      row.appendChild(dt); row.appendChild(dd);
      list.appendChild(row);
    });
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
