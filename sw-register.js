/* Registers the service worker (sw.js) and runs the update flow. Kept apart from app.js so the app works the same
   without it. It does nothing on file:// or in browsers without service workers.

   - First install: the worker caches the app quietly. Nothing to tell the person.
   - Update found: the new worker installs and waits. A banner says a new version is ready. "Reload to update"
     makes it take over and reloads this tab. "Later" hides the banner until the next visit.
   - Another tab applied the update: this tab is asked to reload. It is never reloaded for the person, because
     they may be mid-edit. (Edits are saved as they type, so a reload loses nothing.)
   - Updates are checked on load, when the tab becomes visible again, when the device comes back online, and
     every hour while the app stays open.
   Styling goes through CSSOM and existing classes, because the CSP blocks style="" attributes. */
(() => {
  if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
  const sw = navigator.serviceWorker;
  let applying = false;   // this tab asked the waiting worker to take over
  let banner = null;

  function showBanner(text, actionLabel, onAction) {
    hideBanner();
    banner = document.createElement('div');
    banner.id = 'swUpdate';
    banner.setAttribute('role', 'status');
    banner.setAttribute('aria-live', 'polite');
    Object.assign(banner.style, {
      position: 'fixed', left: '50%', transform: 'translateX(-50%)', zIndex: '30',
      bottom: 'calc(16px + env(safe-area-inset-bottom, 0px))', width: 'max-content', maxWidth: 'calc(100% - 32px)',
      display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px 12px', padding: '10px 12px 10px 16px',
      background: 'var(--panel)', color: 'var(--ink)', border: '1px solid var(--accent)', borderRadius: '10px',
      boxShadow: '0 6px 24px rgba(0,0,0,.25)', fontSize: '14px',
    });
    const msg = document.createElement('span');
    msg.textContent = text;
    const act = document.createElement('button');
    act.type = 'button'; act.className = 'btn sm pri'; act.textContent = actionLabel;
    act.addEventListener('click', onAction);
    const later = document.createElement('button');
    later.type = 'button'; later.className = 'btn sm'; later.textContent = 'Later';
    later.addEventListener('click', hideBanner);
    banner.append(msg, act, later);
    document.body.appendChild(banner);
  }
  function hideBanner() { if (banner) { banner.remove(); banner = null; } }

  // Let any field being edited fire its change event (the app saves on input and change) before reloading.
  function reloadSafely() {
    const el = document.activeElement;
    if (el && el !== document.body && typeof el.blur === 'function') el.blur();
    setTimeout(() => location.reload(), 50);
  }

  function offerUpdate(worker) {
    showBanner('A new version of PACE Snap is ready. Your work is saved.', 'Reload to update', () => {
      applying = true;
      worker.postMessage({ type: 'SKIP_WAITING' });
    });
  }

  window.addEventListener('load', async () => {
    let reg;
    try {
      reg = await sw.register('sw.js', { scope: './', updateViaCache: 'none' });
    } catch (err) {
      console.warn('PACE Snap offline support is unavailable:', err);
      return;
    }
    let controlled = !!sw.controller;   // false on the very first visit, until the first worker claims the page
    const watch = worker => worker.addEventListener('statechange', () => {
      if (worker.state === 'installed' && sw.controller) offerUpdate(worker);
    });
    if (reg.waiting && sw.controller) offerUpdate(reg.waiting);
    if (reg.installing) watch(reg.installing);
    reg.addEventListener('updatefound', () => { if (reg.installing) watch(reg.installing); });

    sw.addEventListener('controllerchange', () => {
      if (applying) { reloadSafely(); return; }    // this tab asked for the update
      if (!controlled) { controlled = true; return; } // first install claimed this page: nothing changed for the person
      showBanner('PACE Snap was updated in another tab. Reload this tab to use the new version. Your work is saved.', 'Reload', reloadSafely);
    });

    const check = () => reg.update().catch(() => {});
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check(); });
    window.addEventListener('online', check);
    setInterval(check, 60 * 60 * 1000);
  });
})();
