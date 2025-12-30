// Main script: enhanced sidebar toggle (overlay, focus-trap, collapse/hidden)
(function () {
  const toggle = document.querySelector('.sidebar-toggle');
  const sidebar = document.getElementById('site-sidebar');
  const body = document.body;
  let overlay = null;
  let prevActive = null;

  if (!toggle || !sidebar) return;

  const closeBtn = sidebar.querySelector('.sidebar-close');
  const collapseBtn = sidebar.querySelector('.sidebar-collapse');

  if (collapseBtn) {
    collapseBtn.addEventListener('click', function () {
      const collapsed = body.classList.toggle('sidebar-collapsed');
      sidebar.classList.toggle('collapsed', collapsed);
      collapseBtn.setAttribute('aria-pressed', String(collapsed));
      // ensure the sidebar isn't fully hidden when using icon-only mode
      body.classList.remove('sidebar-hidden');
      sidebar.setAttribute('aria-hidden', 'false');
      toggle.setAttribute('aria-expanded', 'true');
    });
  }

  function isMobile() {
    return window.matchMedia('(max-width:700px)').matches;
  }

  function createOverlay() {
    if (overlay) return overlay;
    overlay = document.createElement('div');
    overlay.className = 'sidebar-overlay';
    overlay.tabIndex = -1;
    overlay.addEventListener('click', closeMobile);
    document.body.appendChild(overlay);
    return overlay;
  }

  function updateFocusable() {
    const nodes = Array.from(sidebar.querySelectorAll('a, button, input, textarea, select, [tabindex]:not([tabindex="-1"])'))
      .filter(el => !el.disabled && el.offsetParent !== null);
    return nodes;
  }

  function trapFocus(e) {
    if (e.key !== 'Tab') return;
    const nodes = updateFocusable();
    if (nodes.length === 0) { e.preventDefault(); return; }
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault(); last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault(); first.focus();
    }
  }

  function openMobile() {
    prevActive = document.activeElement;
    body.classList.add('sidebar-open');
    sidebar.setAttribute('aria-hidden', 'false');
    toggle.setAttribute('aria-expanded', 'true');
    createOverlay();
    document.addEventListener('keydown', onKeyDown);
    setTimeout(() => {
      const focusTargets = updateFocusable();
      (focusTargets[0] || closeBtn || toggle).focus();
    }, 150);
  }

  function closeMobile() {
    body.classList.remove('sidebar-open');
    sidebar.setAttribute('aria-hidden', 'true');
    toggle.setAttribute('aria-expanded', 'false');
    if (overlay) { overlay.remove(); overlay = null; }
    document.removeEventListener('keydown', onKeyDown);
    if (prevActive && prevActive.focus) prevActive.focus();
  }

  function toggleHandler() {
    if (isMobile()) {
      if (body.classList.contains('sidebar-open')) closeMobile();
      else openMobile();
    } else {
      // On desktop toggle: fully hide (off-canvas) the sidebar
      const hidden = body.classList.toggle('sidebar-hidden');
      // Clear collapsed state if any
      body.classList.remove('sidebar-collapsed');
      sidebar.classList.remove('collapsed');
      sidebar.setAttribute('aria-hidden', hidden ? 'true' : 'false');
      // aria-expanded should reflect whether the navigation is visible
      toggle.setAttribute('aria-expanded', String(!hidden));
    }
  }

  function onKeyDown(e) {
    if (e.key === 'Escape') { if (body.classList.contains('sidebar-open')) closeMobile(); return; }
    trapFocus(e);
  }

  // initialize aria-hidden for mobile load
  if (isMobile()) sidebar.setAttribute('aria-hidden', 'true'); else sidebar.setAttribute('aria-hidden', 'false');

  toggle.addEventListener('click', toggleHandler);
  if (closeBtn) closeBtn.addEventListener('click', closeMobile);

  window.addEventListener('resize', function () {
    // If switching to mobile, ensure hidden/collapsed desktop states are removed
    if (isMobile()) {
      body.classList.remove('sidebar-hidden', 'sidebar-collapsed');
      sidebar.classList.remove('collapsed');
      sidebar.setAttribute('aria-hidden', 'true');
      toggle.setAttribute('aria-expanded', 'false');
      if (body.classList.contains('sidebar-open')) closeMobile();
    } else {
      // On leaving mobile, ensure the sidebar is visible unless user hid it on desktop
      if (!body.classList.contains('sidebar-hidden')) {
        sidebar.setAttribute('aria-hidden', 'false');
        toggle.setAttribute('aria-expanded', 'true');
      }
    }
  });
})();