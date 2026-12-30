(() => {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;

  const passwordScreen = () => location.pathname === '/' &&
    document.querySelector('[data-framer-name="Password Screen"]');
  const startup = {};
  let context;
  let startupDismissed = false;
  let keyboardClick;

  function createKeyboardClick() {
    const { sampleRate } = context;
    const buffer = context.createBuffer(1, Math.ceil(sampleRate * 0.06), sampleRate);
    const samples = buffer.getChannelData(0);
    let previousNoise = 0;
    for (let i = 0; i < samples.length; i++) {
      const time = i / sampleRate;
      const noise = Math.random() * 2 - 1;
      const downstroke = Math.exp(-time * 240);
      const release = time >= 0.034 ? Math.exp(-(time - 0.034) * 420) * 0.18 : 0;
      const impact = Math.sin(time * Math.PI * 2 * 650) * downstroke * 0.16;
      samples[i] = (noise - previousNoise * 0.7) * (downstroke * 0.23 + release) + impact;
      previousNoise = noise;
    }
    return buffer;
  }

  function playKeyboardClick(event) {
    if (context?.state !== 'running' || startupDismissed || !passwordScreen()) return;
    keyboardClick ??= createKeyboardClick();
    const source = context.createBufferSource();
    source.buffer = keyboardClick;
    source.playbackRate.value = [1, 0.95, 1.07][event.detail % 3];
    source.connect(context.destination);
    source.onended = () => source.disconnect();
    source.start();
  }

  function prepareStartup(sound, buffer) {
    let onset = buffer.length;
    let peak = 0;
    for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
      const samples = buffer.getChannelData(channel);
      for (let index = 0; index < samples.length; index++) {
        const level = Math.abs(samples[index]);
        if (level > 0.01) onset = Math.min(onset, index);
        peak = Math.max(peak, level);
      }
    }
    // Keep a short lead-in and bring the original recording up to a usable level.
    sound.offset = onset < buffer.length ? Math.max(0, onset / buffer.sampleRate - 0.025) : 0;
    sound.volume = peak > 0 ? Math.min(3, 0.85 / peak) : 1;
  }

  function update() {
    const screen = passwordScreen();
    if (!screen) {
      startup.played = false;
      startupDismissed = false;
      stopStartup();
      return;
    }
    if (!screen.hasAttribute('data-blanked-entry-ready') || startupDismissed ||
        startup.played || !startup.buffer || context.state !== 'running') return;
    const source = context.createBufferSource();
    const gain = context.createGain();
    gain.gain.value = startup.volume;
    source.buffer = startup.buffer;
    source.connect(gain).connect(context.destination);
    source.onended = () => {
      if (startup.source === source) startup.source = undefined;
      source.disconnect();
      gain.disconnect();
    };
    source.start(0, startup.offset);
    startup.source = source;
    startup.played = true;
  }

  function stopStartup() {
    const source = startup.source;
    if (!source) return;
    startup.source = undefined;
    source.stop();
  }

  function arm(event) {
    if (!event.isTrusted || location.pathname !== '/') return;
    loadStartup();
    if (passwordScreen() && (event.target.closest?.('[data-framer-name="Password Screen Items"] a') ||
        (event.type === 'keydown' && event.key === 'Enter'))) {
      startupDismissed = true;
      stopStartup();
    }
    if (context.state !== 'running') context.resume().then(update).catch(() => {});
  }

  function loadStartup() {
    if (location.pathname !== '/' || context) return;
    context = new AudioContext();
    context.addEventListener('statechange', update);
    fetch('/assets/framerusercontent.com/assets/TNuCtwiWG8HneplwZMJsoi4I0N0.mp3')
      .then(response => response.ok ? response.arrayBuffer() : null)
      .then(bytes => bytes ? context.decodeAudioData(bytes) : null)
      .then(buffer => {
        if (!buffer) return;
        prepareStartup(startup, buffer);
        startup.buffer = buffer;
        update();
      })
      .catch(() => {});
  }

  loadStartup();
  new MutationObserver(update).observe(document.documentElement, {
    childList: true, subtree: true, attributes: true,
    attributeFilter: ['data-framer-name', 'data-blanked-entry-ready'],
  });
  document.addEventListener('framer:pageview', () => {
    loadStartup();
    update();
  });
  document.addEventListener('blanked:password-key', playKeyboardClick);
  // A tap grants activation on release. The BIOS transition can finish later.
  document.addEventListener('pointerup', arm, true);
  document.addEventListener('click', arm, true);
  document.addEventListener('keydown', arm, true);
  update();
})();
