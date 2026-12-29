(() => {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;

  const passwordScreen = () => location.pathname === '/' &&
    document.querySelector('[data-framer-name="Password Screen"]');
  const startup = {
    path: 'TNuCtwiWG8HneplwZMJsoi4I0N0', prepare: prepareStartup,
    active: () => Boolean(passwordScreen() && document.querySelector('[data-blanked-entry-ready]')),
  };
  const sounds = [
    startup,
    { path: 'uAScMrddW5pnUx2eWO2PWeeTipw', volume: 0.2, active: () => /^\/404\/?$/.test(location.pathname) },
  ];
  let context;
  let startupDeadline = 0;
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
    for (const sound of sounds) {
      if (!sound.active()) {
        sound.played = false;
        if (sound === startup) {
          startupDeadline = 0;
          startupDismissed = false;
          stopStartup();
        }
        continue;
      }
      if (sound === startup) {
        startupDeadline ||= performance.now() + 500;
        if (startupDismissed || performance.now() > startupDeadline) continue;
      }
      if (sound.played || !sound.buffer || context?.state !== 'running') continue;
      const source = context.createBufferSource();
      const gain = context.createGain();
      gain.gain.value = sound.volume;
      source.buffer = sound.buffer;
      source.connect(gain).connect(context.destination);
      source.onended = () => {
        if (sound.source === source) sound.source = undefined;
        source.disconnect();
        gain.disconnect();
      };
      source.start(0, sound.offset ?? 0);
      sound.source = source;
      sound.played = true;
    }
  }

  function stopStartup() {
    const source = startup.source;
    if (!source) return;
    startup.source = undefined;
    source.stop();
  }

  function prepareAudio() {
    if (!context) {
      context = new AudioContext();
      context.addEventListener('statechange', update);
      for (const sound of sounds) {
        sound.bytes
          .then(bytes => bytes ? context.decodeAudioData(bytes) : null)
          .then(buffer => {
            if (!buffer) return;
            sound.prepare?.(sound, buffer);
            sound.buffer = buffer;
            update();
          })
          .catch(() => {});
      }
    }
  }

  function arm(event) {
    if (!event.isTrusted) return;
    if (passwordScreen()) {
      if (event.target.closest?.('[data-framer-name="Password Screen Items"] a') ||
          (event.type === 'keydown' && event.key === 'Enter')) {
        startupDismissed = true;
        stopStartup();
      }
      return;
    }
    prepareAudio();
    if (context.state !== 'running') context.resume().then(update).catch(() => {});
  }

  for (const sound of sounds) {
    sound.bytes = fetch('/assets/framerusercontent.com/assets/' + sound.path + '.mp3')
      .then(response => response.ok ? response.arrayBuffer() : null)
      .catch(() => null);
  }

  // Decode before the BIOS transition so the password screen can play immediately.
  prepareAudio();
  new MutationObserver(update).observe(document.documentElement, {
    childList: true, subtree: true, attributes: true,
    attributeFilter: ['data-framer-name', 'data-blanked-entry-ready'],
  });
  document.addEventListener('framer:pageview', update);
  document.addEventListener('blanked:password-key', playKeyboardClick);
  // A tap grants activation on release. The BIOS transition can finish later.
  document.addEventListener('pointerup', arm, true);
  document.addEventListener('click', arm, true);
  document.addEventListener('keydown', arm, true);
  update();
})();
