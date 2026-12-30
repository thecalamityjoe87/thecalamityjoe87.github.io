// Fills in the version and download links from the latest GitHub release, for the Lithium pages.
//   <script src="../assets/latest-release.js" data-repo="owner/name">
//   data-release="tag"          text becomes the version, like v1.2.3
//   data-release-link="page"    links to the release on GitHub
//   data-release-link="linux"   links to the release's download for that system: linux, windows or macos
// On any failure the page keeps what's written in its HTML.
(function(){
  var repo = document.currentScript.getAttribute('data-repo');
  var links = Array.prototype.slice.call(document.querySelectorAll('[data-release-link]'));
  // Told apart by system and file type, not the full name, so renaming the packages can't break this.
  var files = {linux: /linux.*\.tar\.gz$/i, windows: /windows.*\.exe$/i, macos: /macos.*\.pkg$/i};
  var DAY = 24 * 60 * 60 * 1000;
  if(!window.fetch) return;

  fetch('https://api.github.com/repos/' + repo + '/releases?per_page=10')
    .then(function(res){ if(!res.ok) throw new Error('GitHub answered ' + res.status); return res.json(); })
    .then(function(releases){
      // The newest release. One missing a download is passed over for its first day, as it may still
      // be uploading; after that it's used, and the missing download links to its release page.
      var latest = releases.filter(function(r){
        return !r.draft && !r.prerelease &&
          (Date.now() - new Date(r.published_at) > DAY || links.every(function(a){ return urlFor(r, a); }));
      })[0];
      if(!latest) throw new Error('no release to show');
      document.querySelectorAll('[data-release="tag"]').forEach(function(el){ el.textContent = latest.tag_name; });
      links.forEach(function(a){ a.href = urlFor(latest, a) || latest.html_url; });
    })
    .catch(function(err){ console.warn('Could not load the latest release:', err); });

  function urlFor(release, link){
    var kind = link.getAttribute('data-release-link');
    if(kind === 'page') return release.html_url;
    var file = release.assets.filter(function(f){ return files[kind].test(f.name); })[0];
    return file && file.browser_download_url;
  }
})();
