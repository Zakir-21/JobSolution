/* Loads the separated CSS and JS files once, so the backup/export copy
   can still be one complete HTML file (styles and scripts inlined). */
(function () {
  const assetCache = new Map();
  const isLocal = h => h && !/^(https?:)?\/\//i.test(h);

  function localAssetPaths() {
    const list = [];
    document.querySelectorAll('link[rel="stylesheet"][href]').forEach(l => {
      const h = l.getAttribute('href'); if (isLocal(h)) list.push(h);
    });
    document.querySelectorAll('script[src]').forEach(s => {
      const h = s.getAttribute('src'); if (isLocal(h)) list.push(h);
    });
    return list;
  }

  async function preloadAssets() {
    await Promise.all(localAssetPaths().map(async h => {
      try {
        const r = await fetch(h, { cache: 'no-cache' });
        if (r.ok) assetCache.set(h, await r.text());
      } catch (e) { /* offline or missing: the link/script stays as a reference */ }
    }));
  }

  window.addEventListener('load', preloadAssets);

  // Returns the whole page as one HTML string, with local CSS/JS inlined.
  window.mjsSnapshotHtml = function () {
    let html = document.documentElement.outerHTML;
    html = html.replace(/<link\b[^>]*>/gi, tag => {
      const h = (tag.match(/href="([^"]+)"/) || [])[1];
      return (/rel="stylesheet"/i.test(tag) && assetCache.has(h))
        ? '<style>' + assetCache.get(h) + '</style>' : tag;
    });
    html = html.replace(/<script\b[^>]*src="([^"]+)"[^>]*><\/script>/gi, (tag, h) =>
      assetCache.has(h) ? '<script>' + assetCache.get(h) + '</script>' : tag);
    return html;
  };
})();
