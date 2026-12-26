    (function () {
      var isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;

      // Installed app: block reload shortcuts (F5, Ctrl+R, Cmd+R)
      if (isStandalone) {
        document.addEventListener('keydown', function (e) {
          var k = (e.key || '').toLowerCase();
          if (k === 'f5' || ((e.ctrlKey || e.metaKey) && k === 'r')) e.preventDefault();
        }, true);
      }

      if ('serviceWorker' in navigator) {
        // Apply a new version automatically (only when replacing an existing one, not on first install)
        var hadController = !!navigator.serviceWorker.controller;
        var reloading = false;
        navigator.serviceWorker.addEventListener('controllerchange', function () {
          if (!hadController || reloading) return;
          reloading = true;
          window.location.reload();
        });

        window.addEventListener('load', function () {
          navigator.serviceWorker.register('sw.js', { scope: './', updateViaCache: 'none' }).then(function (reg) {
            function checkForUpdate() { reg.update().catch(function () {}); }
            setInterval(checkForUpdate, 30 * 60 * 1000);
            document.addEventListener('visibilitychange', function () {
              if (document.visibilityState === 'visible') checkForUpdate();
            });
          }).catch(function () {});
        });
      }
    })();
  
