// Blanked shortcuts and iPhone flow previews on the existing desktop.
(() => {
  // The desktop lock icons retain their original pixel grid.
  const lockBody = `
    <path fill="#272a30" d="M7 15h17v1h2v1h2v11h-1v1h-3v1H6v-1H4V18h1v-2h2z"/>
    <path fill="#777d84" d="M5 19h18v10H6v-1H5z"/>
    <path fill="#585e66" d="M23 18h4v10h-3v1h-1z"/>
    <path fill="#888e96" d="M24 19h2v8h-2z"/>
    <path fill="#d0d2d3" d="M7 16h17v1h2v1H5v-1h2z"/>
    <path fill="#f4f4f1" d="M6 18h16v1H7v7H6z"/>
    <path fill="#b9bdc1" d="M7 19h15v8H7z"/>
    <path fill="#dadddf" d="M7 19h15v3H7zm1 3h2v1H8z"/>
    <path fill="#989da3" d="M8 26h14v1H8zm0 2h13v1H8z"/>
    <path fill="#e0e2e4" d="M12 21h4v1h1v3h-1v2h-4v-2h-1v-3h1z"/>
    <path fill="#51565e" d="M12 22h4v3h-1v1h-2v-1h-1z"/>
    <path fill="#282b31" d="M13 22h2v2h-1v1h-1z"/>`;
  const icons = {
    unlock: `
      <path fill="#33343a" d="M17 2h9v1h2v1h2v2h1v7h-5V7h-1V6h-6v1h-2v10h-5V7h1V5h1V4h1V3h2z"/>
      <path fill="#8a8e97" d="M17 3h9v1h2v2h2v6h-3V7h-1V5h-8v1h-2v2h-1v8h-2V7h1V5h1V4h2z"/>
      <path fill="#eef0ef" d="M17 4h8v1h-7v1h-2v2h-2V6h1V5h2zm-3 5h1v6h-1z"/>
      <path fill="#b9bdc3" d="M27 6h1v1h1v5h-2z"/>
      <path fill="#5b606b" d="M15 10h1v6h-1z"/>
      ${lockBody}`,
    apps: `
      <defs>
        <linearGradient id="app-caption" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop stop-color="#122973"/><stop offset="1" stop-color="#5285bc"/>
        </linearGradient>
        <linearGradient id="app-case" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop stop-color="#f8f6e8"/><stop offset="1" stop-color="#b5b4aa"/>
        </linearGradient>
      </defs>
      <path d="M12 5h32v29H12z" fill="#aea99e" stroke="#424755" stroke-width="1.5"/>
      <path d="M13 6h30v5H13z" fill="url(#app-caption)"/>
      <path d="M15 7.5h11m12 0h3" stroke="#c3d6e8" stroke-width="1"/>
      <path d="M2.5 12.5h34v27h-34z" fill="url(#app-case)" stroke="#343843" stroke-width="1.6"/>
      <path d="M4 13.5h31v5H4z" fill="url(#app-caption)"/>
      <path d="M6 15.5h8m15 0h3M4 19.5v18" stroke="#e1e9ee" stroke-width="1.2"/>
      <path d="M5.5 20.5h27v15.5h-27z" fill="#fffcf0" stroke="#9e9c92" stroke-width=".75"/>
      <path d="M9 23h7v7H9z" fill="#4778ab" stroke="#344961" stroke-width=".8"/>
      <path d="M10 24h4.5v2.5H10z" fill="#aac7e2"/>
      <path d="M20 24h2v-1h4v1h3v6h-9z" fill="#d2a847" stroke="#86662f" stroke-width=".8"/>
      <path d="M21 25h7" stroke="#f8db80" stroke-width="1"/>
      <path d="M9 33h6m5 0h6M5 38h28" stroke="#97988e" stroke-width="1"/>
      <path d="m28.5 33.5 4-2 2.8 3.5 6-7.5 4 2.5-9.3 12z" fill="#527e3c" stroke="#30502b" stroke-width="1.25" stroke-linejoin="round"/>
      <path d="m29.8 33.6 2.5-1.1 3.1 3.9 6.1-7.9 2 1.2-8.1 10.1z" fill="#8bb850"/>`,
    settings: `
      <defs>
        <linearGradient id="gear-steel" x1="12%" y1="0%" x2="88%" y2="100%">
          <stop stop-color="#fcfaf1"/><stop offset=".34" stop-color="#dbd9cd"/>
          <stop offset=".62" stop-color="#afb1ad"/><stop offset="1" stop-color="#888d98"/>
        </linearGradient>
        <linearGradient id="gear-hub" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop stop-color="#a8c6e0"/><stop offset="1" stop-color="#456c94"/>
        </linearGradient>
      </defs>
      <path d="M19 3h10v6l4 2 4-4 7 7-4 4 2 4h5v9h-6l-2 4 4 4-7 6-4-4-4 2v5H18v-6l-4-2-4 4-7-7 4-4-1-4H1v-9h6l2-4-4-4 7-7 4 4 3-2z"
        fill="#515761" opacity=".34" transform="translate(0 1) scale(.97)"/>
      <path d="M19 3h9v6l4 2 4-4 6 6-4 4 2 4h5v8h-6l-2 4 4 4-6 6-4-4-4 2v5h-8v-6l-4-2-4 4-6-6 4-4-2-4H2v-8h6l2-4-4-4 6-6 4 4 3-2z"
        fill="url(#gear-steel)" stroke="#434955" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M20 4.7h6.5m-6.5 1v4.4l-4.1 2.3-3.8-3.7-4 4 3.6 3.6-2.7 5.3H3.5"
        fill="none" stroke="#fffbed" stroke-width="1.1" stroke-linejoin="round"/>
      <path d="M43.3 28h-5.2l-2.6 5.4 3.9 3.9-4.2 4.2-4.1-3.8-5.4 2.5v4.5" fill="none" stroke="#69717d" stroke-width="1.2" stroke-linejoin="round"/>
      <circle cx="23.6" cy="24" r="11.1" fill="#606773" stroke="#f1eee0" stroke-width="1.1"/>
      <circle cx="23.6" cy="24" r="7.4" fill="url(#gear-hub)" stroke="#34475c" stroke-width="1.1"/>
      <path d="M18.5 23a5.4 5.4 0 0 1 5.2-4.4" fill="none" stroke="#c9e0f0" stroke-width="1.1" stroke-linecap="round"/>
      <path d="M22 22h3.5v4H22z" fill="#365475"/>`,
    coffee: `
      <defs>
        <linearGradient id="cup-glaze" x1="5%" y1="0%" x2="95%" y2="100%">
          <stop stop-color="#fffcef"/><stop offset=".47" stop-color="#ece9da"/><stop offset="1" stop-color="#a1a8ac"/>
        </linearGradient>
        <linearGradient id="coffee-surface" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop stop-color="#604230"/><stop offset="1" stop-color="#a87148"/>
        </linearGradient>
      </defs>
      <path d="M18 11c-2-3 3-4 2-7m7 7c-2-2 2-4 2-6" fill="none" stroke="#777b80" stroke-width="1.1" stroke-linecap="round"/>
      <path d="M19 9c0-2 2.6-3 2-5m6.8 6c0-1.6 2-2.7 2-4.2" fill="none" stroke="#e9e9df" stroke-width=".8" stroke-linecap="round"/>
      <ellipse cx="22" cy="39" rx="19" ry="5.7" fill="#7e8388" stroke="#454a53" stroke-width="1.4"/>
      <ellipse cx="22" cy="37.5" rx="18.2" ry="4.3" fill="#d7d9d4" stroke="#faf9ed" stroke-width="1"/>
      <path d="M11 39q11 2.4 22-.1" fill="none" stroke="#9299a1" stroke-width=".85"/>
      <path d="M33 18.5h4.4c6.5 0 7.8 8.6 2.5 11.4l-8.5 3.2 1.2-4.5 5.3-2.4c2.3-1.1 1.8-3.8-.9-3.8H32z"
        fill="url(#cup-glaze)" stroke="#55595d" stroke-width="1.3"/>
      <path d="M10 16.8h24.5l-1.7 12.4c-.6 4.9-4.4 8.3-10.5 8.3s-9.6-3.4-10.4-8.3z"
        fill="url(#cup-glaze)" stroke="#4f525a" stroke-width="1.4"/>
      <path d="M12 25q9.6 3.2 21.8-.7l-.5 3.7c-6.6 2.4-13.8 2.8-20.7.7z" fill="#52739a"/>
      <path d="M13.5 25.9q8.3 2.5 18.2-.3" fill="none" stroke="#9cb6d2" stroke-width=".8"/>
      <ellipse cx="22.3" cy="17" rx="12.2" ry="4.8" fill="#fbf5e1" stroke="#66645e" stroke-width="1"/>
      <ellipse cx="22.3" cy="17.2" rx="10" ry="3" fill="url(#coffee-surface)"/>
      <path d="M14.4 17.8q6.4 3.3 13.4.4" fill="none" stroke="#db9f67" stroke-width=".8" stroke-linecap="round"/>
      <path d="m13.3 21.1 1.3 8a7 7 0 0 0 3.8 5" fill="none" stroke="#fffdf3" stroke-width="1" stroke-linecap="round"/>`,
    feedback: `
      <defs>
        <linearGradient id="mail-paper" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop stop-color="#fffbee"/><stop offset="1" stop-color="#e0d1a6"/>
        </linearGradient>
      </defs>
      <path d="M7 11 13 7h30l3 3v25l-5 5H4l-2-3V13z" fill="#a69a73" stroke="#444439" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M6 11l7-3h30l2 2-6 3z" fill="#fff5d5" stroke="#948467" stroke-width=".8" stroke-linejoin="round"/>
      <path d="M3 13h37v25H3z" fill="url(#mail-paper)" stroke="#6b654e" stroke-width="1.35"/>
      <path d="m4 36 16-13 18 13M4 14l16.5 13.3a2 2 0 0 0 2.5 0L39 14"
        fill="none" stroke="#a99770" stroke-width="1.25" stroke-linecap="round"/>
      <path d="M4.6 14h33.8L23.3 26a2.1 2.1 0 0 1-2.9 0z" fill="#fff5d6" stroke="#c3b087" stroke-width=".75" stroke-linejoin="round"/>
      <path d="M5 35V15h32m-31 22h32" fill="none" stroke="#fffbed" stroke-width="1"/>
      <path d="M40.5 13.7 45 11v23.5l-4.5 4z" fill="#9e8d61"/>
      <path d="M30 15.5h6v5.5h-6z" fill="#6486ae" stroke="#eef5fb" stroke-width="1"/>
      <path d="M31.4 16.8h3.2v1.1h-3.2z" fill="#c6d9e8"/>`,
    instagram: `
      <defs>
        <linearGradient id="instagram-face" x1="20%" y1="100%" x2="78%" y2="0%">
          <stop stop-color="#ffd370"/><stop offset=".24" stop-color="#ee8849"/>
          <stop offset=".48" stop-color="#d94b73"/><stop offset=".74" stop-color="#ad4298"/>
          <stop offset="1" stop-color="#6548a2"/>
        </linearGradient>
        <linearGradient id="instagram-rim" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop stop-color="#efd6e4"/><stop offset=".55" stop-color="#9f6a96"/><stop offset="1" stop-color="#51325e"/>
        </linearGradient>
      </defs>
      <path d="M13 3h23c5.8 0 9 3.7 9 9v22c0 6.1-4 10-10 10H12c-5.5 0-9-3.7-9-9V13c0-6 4-10 10-10z"
        fill="url(#instagram-rim)" stroke="#442e50" stroke-width="1.5"/>
      <rect x="4.8" y="4.7" width="37.5" height="37" rx="8" fill="url(#instagram-face)" stroke="#984c7f" stroke-width=".85"/>
      <path d="M6 34.7V14a8 8 0 0 1 8-8h19.3" fill="none" stroke="#f0bfd7" stroke-width="1.2" opacity=".84"/>
      <path d="M41.4 14v20a7 7 0 0 1-7 7H14" fill="none" stroke="#713563" stroke-width="1.1"/>
      <g fill="none" stroke="#77385f" stroke-width="3.3" opacity=".66" transform="translate(.65 1)">
        <rect x="11.5" y="11.5" width="24" height="24" rx="6.1"/>
        <circle cx="23.5" cy="23.5" r="5.7"/>
      </g>
      <g fill="none" stroke="#fff8f1" stroke-width="2.85">
        <rect x="11.5" y="11.5" width="24" height="24" rx="6.1"/>
        <circle cx="23.5" cy="23.5" r="5.7"/>
      </g>
      <circle cx="30.6" cy="16.7" r="1.7" fill="#fff8f1"/>`,
  };
  const apps = ['Discord', 'Instagram', 'Reddit', 'Safari', 'TikTok', 'YouTube'];
  const storageKey = 'blanked-desktop-preview';
  const wallpaperKey = 'blanked-desktop-wallpaper';
  const digitalWaitSeconds = 180;
  const weeklyEmergencyLimit = 3;
  const state = {
    selected: [], blocked: [], linked: false, screenTime: 'not-requested',
    defaultMode: 'nfc', sessionMode: 'nfc', digitalReadyAt: 0,
    emergencyWeek: null, emergencyUsed: 0,
  };
  let wallpaper = '';
  let wallpaperUpdating = false;
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey)) ?? {};
    for (const key of Object.keys(state)) state[key] = saved[key] ?? state[key];
    const savedWallpaper = localStorage.getItem(wallpaperKey) ?? '';
    if (/^data:image\/(webp|png);base64,/.test(savedWallpaper)) wallpaper = savedWallpaper;
  } catch {}
  if (state.screenTime !== 'allowed' || (state.sessionMode === 'nfc' && !state.linked)) {
    state.blocked = [];
    state.digitalReadyAt = 0;
  }

  const dialog = document.createElement('dialog');
  dialog.className = 'blanked-window';
  dialog.setAttribute('aria-labelledby', 'blanked-window-title');
  document.body.append(dialog);
  let lastShortcut;
  let page;
  let draft;
  let permissionDestination;
  let blockMode;
  let countdownTimer;
  const iphoneSettingsHash = '#iphone-settings';

  const button = (label, action, primary = false, disabled = false) =>
    `<button type="button" class="${primary ? 'blanked-primary' : ''}" data-blanked-action="${action}"${disabled ? ' disabled' : ''}>${label}</button>`;
  const actions = (...buttons) => `<div class="blanked-window-actions">${buttons.join('')}</div>`;
  const icon = key => {
    const grid = key === 'unlock' ? 32 : 48;
    const size = key === 'unlock' ? 32 : 96;
    const rendering = key === 'unlock' ? 'crispEdges' : 'auto';
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${grid} ${grid}" shape-rendering="${rendering}" aria-hidden="true">${icons[key]}</svg>`;
  };
  function desktopLock(open) {
    const shackle = open ? 'M20 26V15a10 10 0 0 1 20 0v3' : 'M13 25V15a10 10 0 0 1 20 0v11';
    const reflection = open ? 'M18.5 24v-9a11 11 0 0 1 13-10' : 'M11.5 24v-9a11 11 0 0 1 13-10';
    return `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 48 48" aria-hidden="true">
      <defs>
        <linearGradient id="shackle" x2="95%" y2="65%">
          <stop stop-color="#fff5c3"/>
          <stop offset=".32" stop-color="#e0c790"/>
          <stop offset=".59" stop-color="#faf0ce"/>
          <stop offset="1" stop-color="#8f6e3d"/>
        </linearGradient>
        <linearGradient id="front" x2="0%" y2="100%">
          <stop stop-color="#ffe599"/>
          <stop offset=".41" stop-color="#edc268"/>
          <stop offset=".45" stop-color="#ddb04f"/>
          <stop offset=".79" stop-color="#c9943b"/>
          <stop offset=".92" stop-color="#d5aa57"/>
          <stop offset="1" stop-color="#a36e2c"/>
        </linearGradient>
        <linearGradient id="side" x2="100%" y2="65%">
          <stop stop-color="#b68134"/>
          <stop offset="1" stop-color="#735021"/>
        </linearGradient>
      </defs>
      <path fill="#342719" opacity=".27" d="M10 43h26l5-3v2l-5 3H10l-2-1z"/>
      <path d="${shackle}" fill="none" stroke="#483923" stroke-width="6.4" stroke-linecap="round"/>
      <path d="${shackle}" fill="none" stroke="url(#shackle)" stroke-width="4.7" stroke-linecap="round"/>
      <path d="${reflection}" fill="none" stroke="#fff9dc" stroke-width=".8" opacity=".91"/>
      <path fill="#edc879" stroke="#4b3521" stroke-width="1" stroke-linejoin="round"
        d="M8 26l5-4h22l5 3v15l-6 4H9l-2-2V28z"/>
      <path fill="url(#side)" d="M34 28l5.5-2.8v14.5L34 43z"/>
      <path fill="#fae39f" d="M9 26.5l4-3.5h21.8l3.8 2.2-5 2.4z"/>
      <path fill="url(#front)" stroke="#936932" stroke-width=".7" d="M9 27.5h23a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-12a2 2 0 0 1 2-2z"/>
      <path fill="none" stroke="#fff0b7" stroke-width=".85" stroke-linecap="round" d="M9 40.7V30q0-1 1-1h21"/>
      <path fill="none" stroke="#8c5a27" stroke-width=".75" stroke-linecap="round" d="M11 41.5h20.2l.8-.7V31"/>
      <path fill="#f3d683" d="M20.5 32a2.9 2.9 0 0 1 1.6 5.3v2.3h-3.2v-2.3a2.9 2.9 0 0 1 1.6-5.3z"/>
      <path fill="#4a321d" d="M20.5 32.8a2.2 2.2 0 0 1 .8 4.2l.2 1.7h-2l.2-1.7a2.2 2.2 0 0 1 .8-4.2z"/>
    </svg>`;
  }
  const iconUrl = key => 'data:image/svg+xml,' + encodeURIComponent(
    key === 'lock' || key === 'unlock' ? desktopLock(key === 'unlock') : icon(key)
  );

  function save() {
    try {
      const saved = readSavedState();
      if (saved.emergencyWeek !== undefined) {
        state.emergencyWeek = saved.emergencyWeek;
        state.emergencyUsed = saved.emergencyUsed;
      }
      localStorage.setItem(storageKey, JSON.stringify(state));
    } catch {}
  }

  function readSavedState() {
    return JSON.parse(localStorage.getItem(storageKey)) ?? {};
  }

  function localWeekStart() {
    const monday = new Date();
    monday.setDate(monday.getDate() - (monday.getDay() + 6) % 7);
    return `${monday.getFullYear()}-${monday.getMonth() + 1}-${monday.getDate()}`;
  }

  function emergencyRemaining(snapshot = state, week = localWeekStart()) {
    return snapshot.emergencyWeek === week ? Math.max(0, weeklyEmergencyLimit - snapshot.emergencyUsed) : weeklyEmergencyLimit;
  }

  function modeOptions(name, current) {
    return `<fieldset class="blanked-mode-options" aria-label="Unlock mode">
      <label><input type="radio" name="${name}" value="nfc"${current === 'nfc' ? ' checked' : ''}>
        <span><strong>NFC</strong><span>Scan your linked NFC tag.</span></span></label>
      <label><input type="radio" name="${name}" value="digital"${current === 'digital' ? ' checked' : ''}>
        <span><strong>Digital</strong><span>Wait ${digitalWaitSeconds} seconds in Blanked, then confirm.</span></span></label>
      </fieldset>`;
  }

  function digitalSecondsRemaining() {
    return Math.max(0, Math.ceil((state.digitalReadyAt - Date.now()) / 1000));
  }

  function updateDigitalCountdown() {
    const seconds = digitalSecondsRemaining();
    const clock = dialog.querySelector('[data-digital-countdown]');
    const display = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
    if (clock.textContent !== display) clock.textContent = display;
    dialog.querySelector('[data-blanked-action="confirm-digital"]').disabled = seconds > 0;
    if (seconds === 0) {
      dialog.querySelector('[data-digital-ready]').hidden = false;
      clearInterval(countdownTimer);
    }
  }

  function applyIcon(image, key) {
    if (!image) return;
    image.classList.add('blanked-icon');
    const source = iconUrl(key);
    if (image.getAttribute('src') !== source) image.src = source;
    image.removeAttribute('srcset');
    image.alt = '';
  }

  function updateShortcut(link, label, key, action) {
    link.dataset.blankedShortcut = action;
    if (action !== 'feedback') {
      const target = action === 'instagram' ? 'https://www.instagram.com/blankedapp/' : '#' + action;
      if (link.getAttribute('href') !== target) link.href = target;
      if (action !== 'instagram') link.removeAttribute('target');
    }
    if (link.getAttribute('aria-label') !== label) link.setAttribute('aria-label', label);
    if (link.title !== label) link.title = label;
    applyIcon(link.querySelector('img'), key);
    const text = link.querySelector('p');
    if (text && text.textContent !== label) text.textContent = label;
  }

  function updateDesktop() {
    for (const image of document.querySelectorAll('[data-framer-background-image-wrapper] > img[src*="/personal/desktop-coastal-wide.png"]')) {
      const layer = image.parentElement;
      layer.classList.toggle('blanked-custom-wallpaper', Boolean(wallpaper));
      layer.style.backgroundImage = wallpaper ? `url("${wallpaper}")` : '';
    }

    const music = document.querySelector('a[data-framer-name="Desktop Icon"][href="./music"], a[data-framer-name="Desktop Icon"][href="/music"]');
    if (music) {
      let shortcut = music.parentElement.parentElement.querySelector('[data-blanked-blocker]');
      if (!shortcut) {
        const existing = music.parentElement.parentElement.querySelector('[data-about-icon], a[href="/about"], a[href="./about"]');
        shortcut = existing?.matches('a') ? existing.parentElement : existing;
        if (!shortcut) {
          shortcut = music.parentElement.cloneNode(true);
          music.parentElement.after(shortcut);
        }
        shortcut.dataset.blankedBlocker = '';
      }
      const active = state.blocked.length > 0;
      updateShortcut(shortcut.querySelector('a'), active ? 'Unlock apps' : 'Block apps', active ? 'lock' : 'unlock', 'blocker');
    }

    for (const link of document.querySelectorAll('[data-framer-name="Nav Links"] a, [data-framer-name="Enlaces"] a')) {
      const href = link.getAttribute('href');
      const action = link.dataset.blankedShortcut;
      if (action === 'coffee' || /^\.?\/?home\/?$/.test(href)) updateShortcut(link, 'Buy me a coffee', 'coffee', 'coffee');
      if (action === 'apps' || /^\.?\/?portfolio\/?$/.test(href)) updateShortcut(link, 'Choose apps', 'apps', 'apps');
      if (/^\.?\/?contact\/?$/.test(href)) updateShortcut(link, 'Feedback', 'feedback', 'feedback');
      if (action === 'settings' || href.includes('linkedin.com') || link.querySelector('img[src="/icons/linkedin.svg"]')) {
        updateShortcut(link, 'Settings', 'settings', 'settings');
      }
      if (action === 'instagram' || href.includes('instagram.com')) updateShortcut(link, 'Blanked on Instagram', 'instagram', 'instagram');
    }
    if (location.pathname.replace(/\/$/, '') === '/contact') {
      for (const image of document.querySelectorAll('[data-framer-name="Page Title"] [data-framer-name="Icon"] img')) {
        applyIcon(image, 'feedback');
      }
    }
  }

  function screen(next) {
    switch (next) {
      case 'block-mode':
        return ['Block apps', modeOptions('block-mode', blockMode),
          actions(button('Cancel', 'close'), button('Continue', 'start-block', true))];
      case 'apps':
      case 'apps-for-block': {
        const forBlock = next === 'apps-for-block';
        return ['Choose apps', `${forBlock ? '<p class="blanked-alert" data-app-required role="alert">No apps selected. Choose at least one app to start blocking.</p>' : ''}
          ${forBlock && blockMode === 'nfc' && !state.linked ? '<p class="blanked-alert" role="alert">No NFC tag linked. You’ll need to link one before blocking.</p>' : ''}
          <p>Select which apps to block during a focus session.</p>
          <label class="blanked-search">Search apps <input type="search" data-app-search></label>
          <div class="blanked-app-list">${apps.map(app =>
            `<label class="blanked-app"><input type="checkbox" value="${app}" ${draft.has(app) ? 'checked' : ''}>${app}</label>`).join('')}
            <p data-app-empty hidden>No matching apps.</p></div>
          <p class="blanked-note">This list shows examples. On iPhone, Screen Time provides the app list.</p>`,
          actions(button('Cancel', 'close'), button(forBlock ? 'Save and continue' : 'Save', 'save-apps', true))];
      }
      case 'unlock':
        if (state.sessionMode === 'digital') {
          return ['Unlock apps', `<p>Wait ${digitalWaitSeconds} seconds, then confirm to end this focus block.</p>`,
            actions(button('Cancel', 'close'), button('Start wait', 'start-digital-wait', true))];
        }
        return ['Unlock apps', '<p>End this focus block? You’ll need your linked NFC tag.</p>',
          actions(button('Cancel', 'close'), button('Unlock apps', 'scan-unlock-tag', true))];
      case 'digital-wait':
        return ['Digital unlock', '<p>Confirm when the wait ends to unblock your apps.</p><p class="blanked-countdown" data-digital-countdown role="timer"></p><p data-digital-ready role="status" hidden>You can now confirm the unlock.</p>',
          actions(button('Close', 'close'), button('Confirm unlock', 'confirm-digital', true, true))];
      case 'unlock-scan':
        return ['Scan your NFC tag', '<p>Hold your iPhone near your linked NFC tag.</p><p class="blanked-note">Simulated NFC scan</p><p class="blanked-alert" data-nfc-status role="alert" hidden></p>',
          actions(button('Cancel', 'close'), button('Simulate another tag', 'wrong-unlock-tag'),
            button('Simulate linked tag', 'match-unlock-tag', true))];
      case 'settings':
        return ['Settings', `<div class="blanked-settings-layout">
          ${button('Unlock mode', 'open-unlock-mode')}
          ${button('Emergency unlock', 'open-emergency')}
          <a href="https://apps.apple.com/app/id6789519152?action=write-review" target="_blank" rel="noopener">Blanked Stars</a>
          ${button('Background', 'open-background')}
        </div>`, ''];
      case 'unlock-mode':
        return ['Unlock mode', `${modeOptions('default-mode', state.defaultMode)}
          <p class="blanked-note">Applies to new blocks.</p>`, actions(button('Back', 'back-settings', true))];
      case 'background':
        return ['Background', `<div class="blanked-settings-layout">
          ${button('Gallery', 'pick-wallpaper', false, wallpaperUpdating)}
          ${button('Restore', 'restore-wallpaper', false, wallpaperUpdating || !wallpaper)}
          <input type="file" accept="image/*" aria-label="Choose a background image" data-wallpaper-file hidden>
          <p class="blanked-wallpaper-status" data-wallpaper-status role="alert" hidden></p>
        </div>`, ''];
      case 'emergency': {
        const remaining = emergencyRemaining();
        return ['Emergency unlock', `<p><strong>${remaining} of ${weeklyEmergencyLimit} uses left this week.</strong> Uses reset on Monday.</p>
          <p>${!state.blocked.length ? 'There’s no active block.' : remaining > 0
            ? 'Confirm to unblock your apps immediately and use one emergency unlock.'
            : 'You’ve used all three emergency unlocks this week.'}</p>
          <p class="blanked-alert" data-emergency-error role="alert" hidden></p>`,
          actions(button('Back', 'back-settings'), button('Confirm emergency unlock', 'confirm-emergency', true, !remaining || !state.blocked.length))];
      }
      case 'emergency-done':
        return ['Emergency unlock', `<p>Apps unlocked.</p><p>${emergencyRemaining()} of ${weeklyEmergencyLimit} uses left this week.</p>`,
          actions(button('Back to Settings', 'back-settings'), button('Close', 'close', true))];
      case 'nfc-for-block':
        return ['Link NFC tag', '<p class="blanked-alert" role="alert">No NFC tag linked. Link your tag before blocking apps. You’ll need it to unlock them.</p>',
          actions(button('Cancel', 'close'), button('Simulate scan', 'link-nfc-for-block', true))];
      case 'screen-time-request':
        return ['Allow Screen Time access?', '<p>Blanked needs Screen Time access to show the app picker and block the apps you choose.</p><p class="blanked-note">Simulated iPhone permission request</p>',
          actions(button('Don’t Allow', 'deny-screen-time'), button('Allow', 'allow-screen-time', true))];
      case 'screen-time-recovery':
        return ['Screen Time', '<p>Turn on Blanked’s access to Screen Time.</p>',
          actions(button('Open Settings', 'open-iphone-settings', true))];
      case 'iphone-settings': {
        const allowed = state.screenTime === 'allowed';
        return ['iPhone Settings', `<p>Blanked</p>
          <div class="blanked-block-state"><strong>Screen Time Restrictions</strong><span>${allowed ? 'On' : 'Off'}</span></div>
          <p class="blanked-note">Simulated iPhone settings</p>`,
          actions(button('Done', 'leave-iphone-settings'), button(allowed ? 'Turn Off Access' : 'Turn On Access', 'toggle-screen-time', true))];
      }
      case 'coffee':
        return ['Buy me a coffee', `<p class="blanked-tip-intro">Hey, I’m Guillem. I made Blanked, and if it helped you spend a little less time on your phone today, I’m really glad.</p>
          <p>If you feel like buying me a coffee, I’d love one.</p>
          <img class="blanked-tip-signature" src="/personal/guillem-signature.png" alt="Guillem Arcos" width="1254" height="1254">
          <p class="blanked-note">Simulated purchase in this preview.</p>
          ${button('Buy me a coffee ($2.99)', 'simulate-coffee', true)}
          <p class="blanked-note blanked-tip-note">Optional, one-time tip.</p>`,
          actions(button('Close', 'close')), 'coffee'];
      case 'coffee-thanks':
        return ['Buy me a coffee', '<p>Thanks for the coffee. You made my day.<br>— Guillem</p>',
          actions(button('Close', 'close', true)), 'coffee'];
    }
  }

  function showWallpaperStatus(message) {
    const status = dialog.querySelector('[data-wallpaper-status]');
    if (status) {
      status.textContent = message;
      status.hidden = !message;
    }
  }

  function renderRetroWallpaper(image) {
    const canvas = document.createElement('canvas');
    const scale = Math.min(1, 720 / Math.max(image.naturalWidth, image.naturalHeight));
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext('2d', { alpha: false });
    context.fillStyle = '#182038';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.imageSmoothingQuality = 'high';
    context.filter = 'blur(0.55px)';
    context.drawImage(image, 0, 0, canvas.width, canvas.height);

    const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
    const { data } = pixels;
    let noise = 0x6d2b79f5;
    for (let i = 0; i < data.length; i += 4) {
      const red = data[i];
      const green = data[i + 1];
      const blue = data[i + 2];
      const luminance = 0.299 * red + 0.587 * green + 0.114 * blue;
      noise ^= noise << 13;
      noise ^= noise >>> 17;
      noise ^= noise << 5;
      const grain = (noise >>> 27) - 15.5;
      data[i] = Math.round(((red - 128) * 1.1 + 128 + luminance * 0.055 + grain) / 4) * 4;
      data[i + 1] = Math.round(((green - 128) * 1.08 + 132 + grain) / 4) * 4;
      data[i + 2] = Math.round(((blue - 128) * 1.06 + 139 - luminance * 0.06 + grain) / 4) * 4;
    }
    context.putImageData(pixels, 0, 0);
    return canvas.toDataURL('image/webp', 0.82);
  }

  async function setWallpaper(file) {
    if (wallpaperUpdating) return;
    wallpaperUpdating = true;
    const picker = dialog.querySelector('[data-blanked-action="pick-wallpaper"]');
    picker.disabled = true;
    dialog.querySelector('[data-blanked-action="restore-wallpaper"]').disabled = true;
    showWallpaperStatus('');
    const url = URL.createObjectURL(file);
    try {
      const image = new Image();
      image.src = url;
      try {
        await image.decode();
      } catch {
        showWallpaperStatus('This image couldn’t be opened. Try another photo.');
        return;
      }
      const source = renderRetroWallpaper(image);
      localStorage.setItem(wallpaperKey, source);
      wallpaper = source;
      updateDesktop();
      if (dialog.open && picker.isConnected) dialog.close();
    } catch {
      showWallpaperStatus('Couldn’t save your background. Please try again.');
    } finally {
      URL.revokeObjectURL(url);
      wallpaperUpdating = false;
      const currentPicker = dialog.querySelector('[data-blanked-action="pick-wallpaper"]');
      if (currentPicker) currentPicker.disabled = false;
      const restore = dialog.querySelector('[data-blanked-action="restore-wallpaper"]');
      if (restore) restore.disabled = !wallpaper;
    }
  }

  function restoreWallpaper() {
    if (wallpaperUpdating || !wallpaper) return;
    try {
      localStorage.removeItem(wallpaperKey);
    } catch {
      showWallpaperStatus('Couldn’t restore your background. Please try again.');
      return;
    }
    wallpaper = '';
    updateDesktop();
    dialog.close();
  }

  function show(next) {
    clearInterval(countdownTimer);
    page = next;
    if (next === 'apps' || next === 'apps-for-block') draft = new Set(state.selected);
    const [title, body, footer, titleIcon] = screen(next);
    dialog.innerHTML = `<header class="blanked-titlebar"><h2 id="blanked-window-title">${titleIcon ? icon(titleIcon) : ''}${title}</h2>
      <button type="button" data-blanked-action="close" aria-label="Close window"><span aria-hidden="true">×</span></button></header>
      <div class="blanked-window-content">${body}</div>${footer}`;
    if (!dialog.open) dialog.showModal();
    dialog.querySelector('h2').setAttribute('tabindex', '-1');
    dialog.querySelector('h2').focus();
    if (next === 'digital-wait') {
      updateDigitalCountdown();
      if (digitalSecondsRemaining()) countdownTimer = setInterval(updateDigitalCountdown, 250);
    }
  }

  function openProtected(destination) {
    if (state.screenTime !== 'allowed') {
      permissionDestination = destination;
      show(state.screenTime === 'not-requested' ? 'screen-time-request' : 'screen-time-recovery');
      return;
    }

    if (destination === 'apps') {
      show('apps');
      return;
    }
    if (state.blocked.length) {
      show(state.sessionMode === 'digital' && state.digitalReadyAt ? 'digital-wait' : 'unlock');
      return;
    }
    blockMode = state.defaultMode;
    show('block-mode');
  }

  function startBlock() {
    if (state.screenTime !== 'allowed' || state.blocked.length) return;
    if (!state.selected.length) {
      show('apps-for-block');
      return;
    }
    if (blockMode === 'nfc' && !state.linked) {
      show('nfc-for-block');
      return;
    }
    state.sessionMode = blockMode;
    state.digitalReadyAt = 0;
    state.blocked = [...state.selected];
    save();
    updateDesktop();
    dialog.close();
  }

  function setScreenTime(status) {
    state.screenTime = status;
    if (status !== 'allowed') {
      state.blocked = [];
      state.digitalReadyAt = 0;
    }
    save();
    updateDesktop();
  }

  function leaveIPhoneSettings() {
    const destination = permissionDestination;
    permissionDestination = undefined;
    if (destination) openProtected(destination);
    else dialog.close();
  }

  function finishUnlock() {
    state.blocked = [];
    state.digitalReadyAt = 0;
    save();
    updateDesktop();
    dialog.close();
  }

  async function confirmEmergency() {
    function unlock() {
      if (!dialog.open || page !== 'emergency') return;
      const saved = readSavedState();
      const latest = { ...state, ...saved };
      const week = localWeekStart();
      const remaining = emergencyRemaining(latest, week);
      if (!latest.blocked.length || !remaining) {
        Object.assign(state, latest);
        updateDesktop();
        show('emergency');
        return;
      }
      const unlocked = {
        ...latest, blocked: [], digitalReadyAt: 0,
        emergencyWeek: week, emergencyUsed: weeklyEmergencyLimit - remaining + 1,
      };
      localStorage.setItem(storageKey, JSON.stringify(unlocked));
      Object.assign(state, unlocked);
      updateDesktop();
      show('emergency-done');
    }
    try {
      if (navigator.locks) await navigator.locks.request(storageKey + '-emergency', unlock);
      else unlock();
    } catch {
      const error = dialog.querySelector('[data-emergency-error]');
      if (error) {
        error.hidden = false;
        error.textContent = 'Could not save your emergency unlock. Try again.';
      }
    }
  }

  const handle = {
    close: () => dialog.close(),
    'simulate-coffee': () => show('coffee-thanks'),
    'start-block': startBlock,
    'back-settings': () => show('settings'),
    'open-unlock-mode': () => show('unlock-mode'),
    'open-emergency': () => show('emergency'),
    'confirm-emergency': confirmEmergency,
    'start-digital-wait': () => {
      if (page !== 'unlock' || state.sessionMode !== 'digital' || !state.blocked.length) return;
      if (!state.digitalReadyAt) {
        state.digitalReadyAt = Date.now() + digitalWaitSeconds * 1000;
        save();
      }
      show('digital-wait');
    },
    'confirm-digital': () => {
      if (page === 'digital-wait' && state.sessionMode === 'digital' && state.blocked.length &&
          state.digitalReadyAt && !digitalSecondsRemaining()) finishUnlock();
    },
    'save-apps': () => {
      const forBlock = page === 'apps-for-block';
      if (forBlock && !draft.size) {
        dialog.querySelector('[data-app-search]').focus();
        return;
      }
      state.selected = [...draft];
      save();
      if (forBlock) startBlock();
      else dialog.close();
    },
    'scan-unlock-tag': () => show('unlock-scan'),
    'wrong-unlock-tag': () => {
      const notice = dialog.querySelector('[data-nfc-status]');
      notice.hidden = false;
      notice.textContent = 'This isn’t your linked tag. Try again.';
    },
    'match-unlock-tag': () => {
      if (page === 'unlock-scan' && state.sessionMode === 'nfc' && state.linked && state.blocked.length) finishUnlock();
    },
    'link-nfc-for-block': () => {
      if (page !== 'nfc-for-block' || blockMode !== 'nfc') return;
      state.linked = true;
      save();
      startBlock();
    },
    'deny-screen-time': () => { setScreenTime('denied'); show('screen-time-recovery'); },
    'allow-screen-time': () => { setScreenTime('allowed'); leaveIPhoneSettings(); },
    'open-iphone-settings': () => show('iphone-settings'),
    'leave-iphone-settings': leaveIPhoneSettings,
    'toggle-screen-time': () => {
      setScreenTime(state.screenTime === 'allowed' ? 'revoked' : 'allowed');
      show('iphone-settings');
    },
    'open-background': () => show('background'),
    'pick-wallpaper': () => dialog.querySelector('[data-wallpaper-file]').click(),
    'restore-wallpaper': restoreWallpaper,
  };

  dialog.addEventListener('click', event => {
    const action = event.target.closest('[data-blanked-action]')?.dataset.blankedAction;
    if (action) handle[action]();
  });
  dialog.addEventListener('change', event => {
    if (event.target.matches('input[name="default-mode"]')) {
      state.defaultMode = event.target.value;
      save();
      return;
    }
    if (event.target.matches('input[name="block-mode"]')) {
      blockMode = event.target.value;
      return;
    }
    if (event.target.matches('[data-wallpaper-file]')) {
      const file = event.target.files[0];
      if (file) setWallpaper(file);
      event.target.value = '';
      return;
    }
    if (event.target.type !== 'checkbox') return;
    if (event.target.checked) draft.add(event.target.value);
    else draft.delete(event.target.value);
    const requiredApps = dialog.querySelector('[data-app-required]');
    if (requiredApps) requiredApps.hidden = draft.size > 0;
  });
  dialog.addEventListener('input', event => {
    if (event.target.matches('[data-app-search]')) {
      const query = event.target.value.trim().toLowerCase();
      let hasMatches = false;
      for (const row of dialog.querySelectorAll('.blanked-app')) {
        row.hidden = !row.textContent.toLowerCase().includes(query);
        hasMatches ||= !row.hidden;
      }
      dialog.querySelector('[data-app-empty]').hidden = hasMatches;
    }
  });
  dialog.addEventListener('close', () => {
    clearInterval(countdownTimer);
    permissionDestination = undefined;
    if (location.hash === iphoneSettingsHash) {
      history.replaceState(history.state, '', location.pathname + location.search);
    }
    lastShortcut?.focus();
  });

  window.addEventListener('storage', event => {
    if (event.key !== storageKey || !event.newValue) return;
    try { Object.assign(state, JSON.parse(event.newValue)); } catch { return; }
    updateDesktop();
    if (!dialog.open) return;
    if (page === 'emergency') show('emergency');
    if (!state.blocked.length && ['unlock', 'unlock-scan', 'digital-wait'].includes(page)) dialog.close();
  });

  document.addEventListener('click', event => {
    const open = event.target.closest?.('[data-framer-name="Password Screen Items"] a[href="./desktop"], [data-framer-name="Password Screen Items"] a[href="/desktop"]');
    if (open && event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
      event.preventDefault();
      event.stopPropagation();
      if (open.classList.contains('blanked-open-pressed')) return;
      open.classList.add('blanked-open-pressed');
      open.closest('[data-framer-name="Password Screen"]')?.setAttribute('data-blanked-entry-dismissed', '');
      if (event.detail === 0) {
        const click = new Audio('/assets/motionape-website.s3.us-east-1.amazonaws.com/Freebies/SoundFX/Sounds/Mouse-click/Click-09.mp3');
        click.volume = 0.3;
        click.play().catch(() => {});
      }
      window.setTimeout(() => {
        open.classList.remove('blanked-open-pressed');
        location.assign(open.href);
      }, 150);
      return;
    }
    const link = event.target.closest?.('[data-blanked-shortcut]');
    if (!link || ['feedback', 'instagram'].includes(link.dataset.blankedShortcut) || event.button !== 0) return;
    event.preventDefault();
    event.stopPropagation();
    lastShortcut = link;
    const destination = link.dataset.blankedShortcut;
    if (destination === 'apps' || destination === 'blocker') openProtected(destination);
    else show(destination);
  }, true);

  function openIPhoneSettingsPreview() {
    if (location.hash === iphoneSettingsHash) show('iphone-settings');
  }

  const startupCopy = new Map([
    ["Welcome to Guillem Arcos's portfolio", 'Welcome to Blanked'],
    ['For the best experience, use the desktop version', 'Block distracting apps and stay focused'],
    [':Personal portfolio', ':Blanked'],
    ['Specialist', 'Mode'],
    [':Multimedia Engineer', ':Focus'],
    ['Building my own projects since', 'Startup'],
    [':2023', ':Ready'],
    ['Stack', 'Platform'],
    [':Swift, JavaScript, SQL, AI', ':iPhone'],
    ['Languages', 'Language'],
    [':Spanish, English', ':English'],
    ['Press Enter to load the website', 'Press Enter to open Blanked'],
    ['Press Enter to start the website', 'Press Enter to open Blanked'],
    ['Enter password', 'Open Blanked'],
    ['Sign in', 'Open'],
  ]);
  function startupWordmark() {
    const wordmark = document.createElement('span');
    wordmark.className = 'blanked-bios-wordmark';
    wordmark.textContent = 'Blanked App';
    return wordmark;
  }

  function updateEntryLogo() {
    const portraits = document.querySelectorAll(
      '[data-framer-name="Password Screen"] img:is([src*="/personal/guillem-retro"], [alt^="Guillem Arcos, front-facing portrait"], [src="/personal/blanked-app-icon.png"])'
    );
    for (const portrait of portraits) {
      const logo = document.createElement('img');
      logo.className = 'blanked-entry-logo';
      logo.alt = 'Blanked App';
      logo.src = '/personal/blanked-entry-logo.png';
      portrait.replaceWith(logo);
    }
  }

  const preparedEntries = new WeakSet();
  function typePasswordDots(screen) {
    const dots = [...screen.querySelectorAll('[data-framer-name="Password Dot"]')];
    if (!dots.length) return;
    const delays = [260, 125, 145, 110, 150, 125];
    let index = 0;

    function typeNext() {
      if (!screen.isConnected || location.pathname !== '/' ||
          screen.hasAttribute('data-blanked-entry-dismissed')) return;
      dots[index].dataset.blankedTyped = '';
      document.dispatchEvent(new CustomEvent('blanked:password-key', { detail: index }));
      index++;
      if (index < dots.length) scheduleNext();
    }

    function scheduleNext() {
      setTimeout(() => requestAnimationFrame(typeNext), delays[index] ?? 130);
    }

    scheduleNext();
  }

  function preparePasswordScreen() {
    const screen = document.querySelector('[data-framer-name="Password Screen"]');
    if (!screen || preparedEntries.has(screen)) return;
    preparedEntries.add(screen);
    const background = screen.querySelector(':scope > [data-framer-background-image-wrapper] img');
    const logo = screen.querySelector('.blanked-entry-logo');
    let timeout;
    const images = [background, logo].filter(Boolean);
    Promise.race([
      Promise.allSettled(images.map(image => {
        image.loading = 'eager';
        return image.decode();
      })),
      new Promise(resolve => { timeout = setTimeout(resolve, 1500); }),
    ]).then(() => {
      clearTimeout(timeout);
      if (!screen.isConnected) return;
      if (!background?.complete || !background.naturalWidth) screen.dataset.blankedEntryFallback = '';
      requestAnimationFrame(() => {
        if (!screen.isConnected) return;
        screen.dataset.blankedEntryReady = '';
        typePasswordDots(screen);
      });
    });
  }
  function updateStartupContent() {
    if (location.pathname.replace(/\/$/, '') === '/404') {
      for (const heading of document.querySelectorAll('h3')) {
        if (heading.textContent.includes('N404')) heading.textContent = 'Error 404';
      }
      const restart = document.querySelector('a[href="./"]:not([data-blanked-restart-link])');
      if (restart) {
        const link = restart.cloneNode(true);
        link.href = '/';
        link.dataset.blankedRestartLink = '';
        restart.replaceWith(link);
      }
      return;
    }
    if (location.pathname !== '/') return;
    updateEntryLogo();
    preparePasswordScreen();
    for (const logo of document.querySelectorAll('img[src*="ywvdgGpWjFOiq3SgI7rb9evCY.png"], img[alt="Bios Logo"]')) {
      logo.replaceWith(startupWordmark());
    }
    for (const heading of document.querySelectorAll('h2, h3')) {
      const replacement = startupCopy.get(heading.textContent.trim().replace(/\s+/g, ' '));
      if (replacement) heading.textContent = replacement;
    }
    for (const image of document.querySelectorAll('img[src*="nwacZBTCKpHmPT4XBdEjLC9tc.png"], img[alt="Bios decorative element"]')) {
      image.classList.add('blanked-bios-clipper');
      image.removeAttribute('srcset');
      image.alt = '';
      image.src = '/personal/blanked-bios-clipper.png';
    }
  }

  let paintRuntimeAvailable;
  function updatePreview() {
    if (location.pathname.replace(/\/$/, '') === '/paint') {
      const paint = document.querySelector('iframe[src="https://jspaint.app/"]');
      if (paint) {
        paint.title = 'Paint';
        paintRuntimeAvailable ??= fetch('/jspaint/src/paint-mobile.js', { method: 'HEAD' })
          .then(response => response.ok && response.headers.get('Content-Type')?.includes('javascript'))
          .catch(() => false);
        paintRuntimeAvailable.then(available => {
          if (available && paint.isConnected && paint.getAttribute('src') === 'https://jspaint.app/') {
            paint.src = '/jspaint/';
          }
        });
      }
    }
    for (const favicon of document.querySelectorAll('link[rel="icon"]')) {
      if (favicon.getAttribute('href') !== '/personal/blanked-app-icon.png') favicon.href = '/personal/blanked-app-icon.png';
    }
    updateDesktop();
    updateStartupContent();
  }
  if (location.pathname === '/') {
    for (const href of [
      '/assets/framerusercontent.com/images/583WjQfpECoTAt1hvttmnEu6zY.jpg',
      '/personal/blanked-entry-logo.png',
    ]) {
      const preload = document.createElement('link');
      preload.rel = 'preload';
      preload.as = 'image';
      preload.href = href;
      document.head.append(preload);
    }
  }
  new MutationObserver(updatePreview).observe(document.body, { childList: true, subtree: true, characterData: true });
  document.addEventListener('framer:pageview', updatePreview);
  window.addEventListener('hashchange', openIPhoneSettingsPreview);
  updatePreview();
  openIPhoneSettingsPreview();
})();
