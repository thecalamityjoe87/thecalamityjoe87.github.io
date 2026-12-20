// Fills in the version and download links from the latest GitHub release, for the Lithium pages.
//   <script src="../assets/latest-release.js" data-repo="owner/name">
//   data-release="tag"          text becomes the version, like v1.2.3
//   data-release-link="page"    links to the release on GitHub
//   data-release-link="-x.zip"  links to the release's file with that ending
// On any failure the page keeps what's written in its HTML.
(function(){
  var repo = document.currentScript.getAttribute('data-repo');
  var links = Array.prototype.slice.call(document.querySelectorAll('[data-release-link]'));
  if(!window.fetch) return;

  fetch('https://api.github.com/repos/' + repo + '/releases?per_page=10')
    .then(function(res){ if(!res.ok) throw new Error('GitHub answered ' + res.status); return res.json(); })
    .then(function(releases){
      // newest release that has every download on the page: one still being uploaded is passed over
      var latest = releases.filter(function(r){
        return !r.draft && !r.prerelease && links.every(function(a){ return urlFor(r, a); });
      })[0];
      if(!latest) throw new Error('no release has every download');
      document.querySelectorAll('[data-release="tag"]').forEach(function(el){ el.textContent = latest.tag_name; });
      links.forEach(function(a){ a.href = urlFor(latest, a); });
    })
    .catch(function(err){ console.warn('Could not load the latest release:', err); });

  function urlFor(release, link){
    var ending = link.getAttribute('data-release-link');
    if(ending === 'page') return release.html_url;
    var file = release.assets.filter(function(f){ return f.name.slice(-ending.length) === ending; })[0];
    return file && file.browser_download_url;
  }
})();
