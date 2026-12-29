// CMS text is serialized in Framer's binary database. Adapt rendered text too,
// including content mounted by the original client-side router.
(async () => {
  let pagePainted = false;
  document.addEventListener('framer:pageview', () => { pagePainted = true; });
  await window.portfolioI18n.ready;
  const t = value => window.portfolioI18n.text(value);
  const copy = await fetch('/copy.json').then(r => r.json());
  const links = new Map([
    ['https://www.docdroid.net/WyjIuyO/fake-resume-pdf', '/cv/Guillem-Arcos-CV.pdf'],
    ['https://gmail.com', 'mailto:guillemarcos23@gmail.com'],
    ['https://instagram.com', 'https://www.instagram.com/guillemarcos14/'],
    ['https://x.com/_nick404_', 'https://www.linkedin.com/in/guillem-arcos-gonzalez-97092a178/'],
    ['https://x.com', 'https://www.linkedin.com/in/guillem-arcos-gonzalez-97092a178/']
  ]);
  const liveProjects = {
    papernote: ['https://blankmind.ai/#blankmind', 'Abrir Blankmind AI'],
    foodspot: ['https://lnkd.in/p/eCa8c8Fz', 'Ver Civitas AI en LinkedIn'],
    fluido: ['/cv/Guillem-Arcos-CV.pdf', 'Consultar formación en el CV (PDF)']
  };
  // Civitas detail stays inside the existing left description column.
  const civitasNotes = [
  [
    "Desarrollo del acceso",
    "Integré Firebase Authentication con correo y contraseña. Separé las pantallas públicas de acceso y registro del espacio privado de agentes. Tras identificarse, cada usuario accede a sus conversaciones, con historial propio y un chat continuo por agente. Esta separación organizó la entrada y el trabajo dentro de la plataforma."
  ],
  [
    "Cuatro agentes especializados",
    "El prototipo partió de un agente funcional y se amplió a cuatro áreas: ClientGPT para comunicación con clientes, LegalGPT para consultas legales, InformeGPT para informes y FiscalGPT para cuestiones fiscales. El usuario elige el ámbito y aporta el contexto de la tarea. Los cuatro agentes aparecen en la navegación del prototipo."
  ],
  [
    "Conversaciones e historial",
    "Desarrollé la continuidad de los hilos para seguir una consulta sin empezar de nuevo en cada mensaje. Incorporé un historial lateral, iconos por agente y títulos automáticos. La interfaz reúne agentes, conversaciones, mensajes y campo de entrada. El contexto mantiene la relación entre la consulta y las intervenciones anteriores del mismo hilo."
  ],
  [
    "Workflow demostrado",
    "En la demostración de ClientGPT, el usuario describe un expediente detenido por falta de documentación y pide preparar una comunicación al cliente. El asistente propone asunto, explicación y petición de respuesta. El recorrido permite acceder, elegir agente, describir la situación, revisar el borrador y continuar el hilo. La demostración prepara el texto, sin enviar el correo."
  ],
  [
    "Evolución hasta la beta 1.3",
    "La beta 1.3 añadió temas de color y personalización por página. La unificación de los agentes estaba en desarrollo. El backend seguro para llamadas API, la memoria persistente entre sesiones y las pruebas cerradas con administradores se anunciaban como siguientes pasos. La continuidad dentro de un hilo ya estaba documentada, mientras que la memoria entre sesiones seguía pendiente."
  ]
];
  const blankmindNotes = [
  [
    "Del bloqueo al descanso",
    "La app publicada, Blanked, incorpora rutinas, planes de concentración con IA y detección de momentos de riesgo. Blankmind desarrolla ese enfoque con acompañamiento adaptado a cada persona."
  ],
  [
    "Conversación y contexto",
    "La IA relaciona patrones de uso con las rutinas y dificultades que comparte el usuario. Identifica hábitos recurrentes y momentos en que desconectar cuesta más. La conversación y las respuestas permiten ajustar las recomendaciones a su contexto."
  ],
  [
    "Protección y control del usuario",
    "Screen Time permite seleccionar las aplicaciones y programar su protección. La selección concreta permanece en el dispositivo. El usuario controla los permisos y el desbloqueo. El bloqueo básico se mantiene disponible sin activar las funciones de IA."
  ],
  [
    "Descanso medido y adaptación",
    "La próxima versión incorpora registros de sueño de Apple Health, protección aplicada y valoraciones personales para revisar los planes. Esta capa requiere datos disponibles y permisos opcionales separados. Las pruebas con noches ficticias se identifican como ejemplos, no como resultados reales."
  ],
  [
    "Arquitectura y próxima versión",
    "La arquitectura publicada combina servicios de Apple, Supabase, Netlify y OpenAI. La próxima versión incorpora respuestas habladas con ElevenLabs y experimentos de descanso medido. El diseño separa los permisos de salud y de IA. El producto no diagnostica ni trata condiciones médicas."
  ]
];
  function adapt(root) {
    if (root.nodeType === Node.TEXT_NODE) {
      if (!root.parentElement?.closest('script,style,noscript')) {
        // Exact originals only: never translate substrings of personalized text again.
        const trimmed = root.nodeValue.trim();
        if (Object.hasOwn(copy, trimmed)) {
          const value = root.nodeValue.replace(trimmed, t(copy[trimmed]));
          if (root.nodeValue !== value) root.nodeValue = value;
        }
        if (trimmed === 'Framer' && root.parentElement.closest('#tools')) root.nodeValue = 'Git/GitHub';
      }
      return;
    }
    if (root.nodeType !== Node.ELEMENT_NODE && root !== document) return;
    for (const p of root.querySelectorAll('.framer-jPBNa .framer-19brwkj p')) {
      const message = t('Abierto a proyectos\ny nuevas oportunidades');
      if (p.textContent !== message) p.textContent = message;
    }
    for (const img of [...(root.matches?.('img') ? [root] : []), ...root.querySelectorAll('img')]) {
      const src=img.getAttribute('src') || '';
      const technologyIcons = {swift: 'Swift y SwiftUI', javascript: 'JavaScript y Node.js', postgresql: 'SQL y PostgreSQL', git: 'Git y GitHub'};
      for (const [icon, label] of Object.entries(technologyIcons)) {
        if (src.includes('/icons/' + icon + '.svg') || src.includes('/icons/' + icon + '-pixel.svg')) img.alt = label;
      }
      if (src.includes('/icons/basketball-computer.svg')) {
        img.alt = 'Ordenador retro y balón de baloncesto pixelados';
      }
      const descriptions={
        'blankmind-cover-evolved':'Ilustración conceptual de Blankmind AI: descanso personalizado mediante conversación, rutinas y protección adaptativa',
        'blankmind-routine-evolved':'Ilustración conceptual de la evolución de Blankmind AI: observar, planificar, proteger y revisar con datos de sueño y valoración personal',
        'blankmind-assistant-evolved':'Ilustración conceptual de Blankmind AI: conversación sobre descanso, voz, contexto opcional y control del usuario',
        'guillem-retro':'Guillem Arcos, retrato de frente con acabado fotográfico noventero',
        'blankmind-cover':'Ilustración conceptual de Blankmind AI: menos pantalla, rutina personal y mejor descanso',
        'blankmind-routine':'Ilustración conceptual: hábitos y contexto para adaptar la rutina de descanso',
        'blankmind-assistant':'Ilustración conceptual: acompañamiento conversacional personalizado',
        'civitas-cover':'Ilustración conceptual de Civitas AI para la administración de fincas',
        'civitas-cover-professional':'Concepto de Civitas AI con agentes especializados, documentos, incidencias y comunicaciones en una interfaz retro',
        'civitas-agents':'Ilustración conceptual: agentes especializados en documentos, incidencias y comunidad',
        'civitas-context':'Ilustración conceptual: información y contexto para una asistencia relevante',
        'civitas-workflow':'Ilustración conceptual: de la consulta al agente especializado y su respuesta',
        'baloncesto-accion':'Guillem Arcos durante un partido con Alicante',
        'baloncesto-equipo':'Equipo español de baloncesto con sus medallas',
        'baloncesto-retrato':'Guillem Arcos celebrando durante un partido'
      };
      for (const [name, alt] of Object.entries(descriptions)) {
        if (src.includes('/personal/' + name + '.png')) img.alt = t(alt);
      }
      if ((location.pathname.replace(/\/$/, '') === '/portfolio' ||
           (location.pathname === '/home' && img.closest('[data-framer-name="Work Section"]'))) &&
          (src.includes('/personal/baloncesto-accion.png') || src.includes('/personal/baloncesto-retro.png'))) {
        if (!src.includes('/personal/baloncesto-retro.png')) {
          img.src = '/personal/baloncesto-retro.png';
          img.removeAttribute('srcset');
        }
        img.alt = t('Ilustración retro de Guillem Arcos jugando en un pabellón de baloncesto, con referencias a su trayectoria profesional y al 3x3');
      }
    }
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) adapt(node);
    const anchors = [...(root.matches?.('a') ? [root] : []), ...root.querySelectorAll('a')];
    for (const a of anchors) {
      const href = a.getAttribute('href');
      const target = links.get(href?.replace(/\/$/, ''));
      if (target) a.setAttribute('href', target);
      if (a.querySelector('img[src*="4vadkgG59Hav0qspfxbgt5c.png"]')) {
        a.setAttribute('href', 'https://www.instagram.com/guillemarcos14/');
        a.setAttribute('aria-label', 'Guillem Arcos on Instagram');
        a.setAttribute('title', 'Instagram');
      }
      if (a.querySelector('img[src*="/icons/linkedin.svg"]')) {
        a.setAttribute('href', 'https://www.linkedin.com/in/guillem-arcos-gonzalez-97092a178/');
        a.setAttribute('aria-label', 'Guillem Arcos on LinkedIn');
        a.setAttribute('title', 'LinkedIn');
      }
      if (a.textContent.trim() === 'guillemarcos23@gmail.com' && a.getBoundingClientRect().width < 230) a.textContent = t('Escríbeme por email');
    }
    if (location.pathname.startsWith('/portfolio/')) {
      const dates={papernote:'2026–Present',foodspot:'2023–Present',zeto:'2016–2026',fluido:'2020–Present'};
      const slug=location.pathname.split('/').filter(Boolean).pop();
      for (const el of root.querySelectorAll('p')) if (el.textContent.trim()==='11/28/24') el.textContent=dates[slug] || '';
      if (slug === 'papernote') {
        const summary = root.querySelector('.framer-tgrem8 > p');
        const text = t('Blankmind AI evoluciona hacia el descanso personalizado: combina conversación, patrones de uso y contexto para adaptar la protección del móvil. Su base es una aplicación para iPhone publicada en la App Store.');
        if (summary && summary.textContent !== text) summary.textContent = text;
      }
      if (slug === 'foodspot' || slug === 'papernote') {
        const marker = slug === 'foodspot' ? 'data-civitas-detail' : 'data-blankmind-detail';
        const notes = slug === 'foodspot' ? civitasNotes : blankmindNotes;
        const description = root.querySelector('.framer-tgrem8');
        if (description && !description.querySelector('[' + marker + ']')) {
          const details = document.createElement('div');
          details.setAttribute(marker, 'true');
          for (const [heading, body] of notes) {
            const section = document.createElement('section');
            const title = document.createElement('h2');
            title.textContent = heading;
            const paragraph = document.createElement('p');
            paragraph.className = 'framer-text framer-styles-preset-o7t5s3';
            paragraph.textContent = body;
            section.append(title, paragraph);
            details.append(section);
          }
          description.append(details);
        }
      }
    }
  }
  function updateFeedback() {
    if (location.pathname.replace(/\/$/, '') !== '/contact') return;
    for (const window of document.querySelectorAll('[data-framer-name="Window"]')) {
      const copy = [
        ['[data-framer-name="Page Title"] h2', 'Feedback'],
        ['.framer-1x7tak8 h1', 'What would make Blanked better for you?'],
        ['.framer-1ead1cq p', 'Tell me what you wish Blanked could do or what got in your way. One sentence is enough. Your note comes straight to me. — Guillem'],
        ['.framer-sxkghr p', ''],
        ['[data-framer-name="Status Bar"] p', ''],
      ];
      for (const [selector, value] of copy) {
        const element = window.querySelector(selector);
        if (element && element.textContent !== value) element.textContent = value;
      }
      const container = window.querySelector('.framer-199n9oi');
      if (container && !container.querySelector('.blanked-feedback-form')) {
        const form = document.createElement('form');
        form.className = 'blanked-feedback-form';
        form.innerHTML = `
          <label>Your feedback<textarea name="message" rows="4" maxlength="2000" required></textarea></label>
          <button type="submit" disabled>Send</button>
          <p role="status"></p>`;
        const input = form.elements.message;
        const send = form.querySelector('button');
        const status = form.querySelector('[role="status"]');
        let submission;
        input.addEventListener('input', () => {
          send.disabled = !input.value.trim();
          status.textContent = '';
        });
        form.addEventListener('submit', async event => {
          event.preventDefault();
          const message = input.value.trim();
          if (send.disabled || !message) return;
          if (submission?.message !== message) submission = { id: crypto.randomUUID(), message };
          input.readOnly = true;
          send.disabled = true;
          status.textContent = 'Sending…';
          try {
            const response = await fetch('https://getblank.netlify.app/api/product-feedback', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(submission),
              signal: AbortSignal.timeout(12000),
            });
            if (!response.ok || (await response.json()).ok !== true) throw new Error('Feedback not saved');
            form.reset();
            submission = undefined;
            status.textContent = 'Thanks, I got your feedback.';
          } catch {
            status.textContent = 'Couldn’t send your feedback. Please try again.';
          } finally {
            input.readOnly = false;
            send.disabled = !input.value.trim();
          }
        });
        container.replaceChildren(form);
      }
    }
    document.querySelectorAll('.contact-profile-link').forEach(link => link.remove());
  }
  function restoreProfileLinks() {
    for (const a of document.querySelectorAll('.framer-jPBNa .framer-1yko3zi a')) {
      if (a.textContent.trim() === t('Ver perfil')) a.setAttribute('href', 'https://www.linkedin.com/in/guillem-arcos-gonzalez-97092a178/');
      if (a.textContent.trim() === t('Escríbeme')) a.setAttribute('href', 'mailto:guillemarcos23@gmail.com');
    }
    if (!['/home', '/portfolio'].includes(location.pathname.replace(/\/$/, ''))) return;
    for (const link of document.querySelectorAll('.framer-mq3q11 a[href$="/portfolio/zeto"], .framer-r0c93p a[href$="/portfolio/zeto"]')) {
      if (!link.hasAttribute('data-basketball-link')) {
        link.dataset.basketballLink = '';
        // Let the external anchor navigate without the inherited React route handler.
        link.addEventListener('click', event => event.stopPropagation());
      }
      link.href = 'https://es.wikipedia.org/wiki/Guillem_Arcos';
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      const buttonLabel = link.querySelector('p');
      if (buttonLabel) buttonLabel.textContent = t('Ver en Wikipedia');
    }
  }
  function mountProjectAction() {
    const slug = location.pathname.match(/^\/portfolio\/([^/]+)\/?$/)?.[1];
    if (!Object.hasOwn(liveProjects, slug)) return;
    const description = document.querySelector('main [data-framer-name="Info"] .framer-tgrem8');
    if (!description) return;
    const [href, label] = liveProjects[slug];
    const previous = description.previousElementSibling;
    const existing = previous?.matches('.project-action') ? previous : null;
    if (existing?.dataset.project === slug) return;
    const action = existing || document.createElement('a');
    action.className = 'project-action';
    action.dataset.project = slug;
    action.href = href;
    action.target = '_blank';
    action.rel = 'noopener';
    action.textContent = t(label);
    if (!existing) description.before(action);
  }
  let columnObserver;
  function alignProjectColumns() {
    const images = document.querySelector('[data-framer-name="Images container"]');
    const info = document.querySelector('[data-framer-name="Info"]');
    if (!images || !info || images.dataset.columnMeasured) return;
    images.dataset.columnMeasured = 'true';
    const align = () => {
      const lastImage = Array.from(images.children).filter(el => el.querySelector('img')).at(-1);
      if (!lastImage) return;
      const height = lastImage.getBoundingClientRect().bottom - info.getBoundingClientRect().top;
      const value = height + 'px';
      if (info.style.getPropertyValue('--project-copy-height') !== value) info.style.setProperty('--project-copy-height', value);
    };
    columnObserver?.disconnect();
    columnObserver = new ResizeObserver(align);
    columnObserver.observe(images);
    align();
  }
  let observing = false;
  function start() {
    adapt(document);
    updateFeedback();
    restoreProfileLinks();
    mountProjectAction();
    alignProjectColumns();
    const route = location.pathname.replace(/\/$/, '');
    document.title = {
      '': 'Blanked',
      '/desktop': 'Blanked',
      '/404': 'Restart App | Blanked',
      '/portfolio/anonymizer': 'Anonymizer | Guillem Arcos',
      '/contact': 'Feedback | Blanked',
    }[route] || 'Guillem Arcos | Portfolio';
    if (observing) return;
    observing = true;
    new MutationObserver(records => {
    for (const record of records) {
      if (record.type === 'characterData') adapt(record.target);
      for (const node of record.addedNodes) adapt(node);
    }
    updateFeedback();
    restoreProfileLinks();
    mountProjectAction();
    alignProjectColumns();
    }).observe(document.documentElement, {childList:true,subtree:true,characterData:true});
  }
  // Pageview is dispatched by the original router after the first paint.
  document.addEventListener('framer:pageview', start);
  if (pagePainted) start();
})();
