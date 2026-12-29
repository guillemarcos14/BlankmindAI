(() => {
  const repository = 'https://github.com/guillemarcos14/Anonymizer';
  const summary = 'Aplicación local para Windows que detecta y sustituye información identificativa en textos en español con Presidio. Pega el texto, revisa los cambios y copia o descarga el resultado.';
  const cover = '/personal/anonymizer-cover-v2.png';
  const coverAlt = 'Ilustración conceptual de Anonymizer: una lupa detecta fragmentos de texto para ocultarlos y revisar el resultado';
  function enhance() {
    const path = location.pathname.replace(/\/$/, '');
    for (const selector of ['.framer-1anhruu', '[data-framer-name="Work Section"]']) {
      const container = document.querySelector(selector);
      if (!container || !['/home', '/portfolio'].includes(path) || container.querySelector('[data-anonymizer-card]')) continue;
      const template = container.querySelector('.framer-r0c93p, .framer-mq3q11');
      if (!template) continue;
      const card = template.cloneNode(true);
      card.dataset.anonymizerCard = '';
      card.classList.add('anonymizer-card');
      card.removeAttribute('style');
      for (const node of card.querySelectorAll('[id]')) node.removeAttribute('id');
      for (const link of card.querySelectorAll('a')) {
        link.href = '/portfolio/anonymizer';
        link.removeAttribute('target');
        link.removeAttribute('data-framer-page-link-current');
        // New route uses a full navigation so the existing router need not know it.
        link.addEventListener('click', event => {
          if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
          event.preventDefault(); event.stopPropagation(); location.assign(link.href);
        });
      }
      for (const img of card.querySelectorAll('img')) {
        img.src = cover;
        img.removeAttribute('srcset');
        img.alt = coverAlt;
      }
      const title = card.querySelector('h1,h2,h3');
      if (title) title.textContent = 'Anonymizer';
      else {
        for (const p of card.querySelectorAll('p')) {
          if (/Blankmind|Civitas|Baloncesto|basketball/.test(p.textContent)) { p.textContent = 'Anonymizer'; break; }
        }
      }
      const description = card.querySelector('.home-project-description');
      if (description) description.textContent = summary;
      const list = template.parentElement;
      const basketball = [...list.children].find(child => child.querySelector('a[href$="/zeto"], a[data-basketball-link]'));
      list.insertBefore(card, basketball ?? null);
      window.portfolioI18n?.translate(card);
    }
    if (path !== '/portfolio/anonymizer') return;
    for (const node of document.querySelectorAll('h1,h2,p')) {
      if (node.textContent.trim() === 'Blankmind AI' && !node.closest('[data-framer-name="Info"]')) node.textContent = 'Anonymizer';
    }
    // The generated shell mounts the same project layout as Blankmind.
    const content = document.querySelector('main.framer-q9v8yt');
    if (!content || document.querySelector('.anonymizer-detail')) return;
    const info = content.querySelector('[data-framer-name="Info"]');
    const images = content.querySelector('[data-framer-name="Images container"]');
    if (!info) return;
    const article = document.createElement('article');
    article.className = 'anonymizer-detail';
    const add = (tag, text) => { const el = document.createElement(tag); el.textContent = text; article.append(el); };
    add('h1', 'Anonymizer');
    add('p', 'Revisa tu texto antes de compartirlo.');
    add('p', summary);
    const link = document.createElement('a');
    link.href = repository; link.target = '_blank'; link.rel = 'noopener noreferrer';
    link.textContent = 'Ver código y descarga en GitHub'; link.className = 'project-action'; article.append(link);
    for (const [title, text] of [
      ['Procesamiento local', 'El motor, Python y el modelo se incluyen en el instalador. No requiere una cuenta de la aplicación. La interfaz y el flujo de texto están en español.'],
      ['Revisión y control', 'Permite comparar el original y el resultado, ajustar sensibilidad y palabras a conservar u ocultar, y recuperar documentos del historial local.'],
      ['Estado del proyecto', 'Pre-release 0.3.0, validada con datos ficticios en un equipo Windows. Cada resultado requiere revisión humana: puede omitir datos o sustituir texto incorrectamente. No garantiza anonimización completa ni irreversible.'],
      ['Privacidad del historial', 'El historial está activado por defecto y conserva el original y la revisión en el equipo, sin cifrado propio de la aplicación. Puede desactivarse en Configuración; los documentos anteriores se gestionan por separado.']
    ]) { add('h2', title); add('p', text); }
    const back = document.createElement('a'); back.href = '/portfolio'; back.textContent = 'Volver al portfolio'; article.append(back);
    // Hide React-owned nodes, preserve them so router cleanup remains safe.
    for (const child of info.children) child.style.display = 'none';
    info.style.removeProperty('--project-copy-height');
    info.append(article);
    if (images) {
      for (const child of images.children) child.style.display = 'none';
      const illustration = document.createElement('img');
      illustration.className = 'anonymizer-cover';
      illustration.src = cover;
      illustration.alt = coverAlt;
      const figure = document.createElement('figure'); figure.className = 'anonymizer-detail';
      for (const [name, alt] of [['revision', 'Captura real de Anonymizer con datos ficticios: comparación del texto original y el resultado'], ['configuracion', 'Captura real de la configuración de Anonymizer en español']]) {
        const img = document.createElement('img'); img.src = '/anonymizer/' + name + '.jpg'; img.alt = alt; figure.append(img);
      }
      const caption = document.createElement('figcaption'); caption.textContent = 'Capturas reales de la aplicación en español; los datos del ejemplo son ficticios.'; figure.append(caption); images.append(illustration, figure);
    }
    document.title = 'Anonymizer | Guillem Arcos';
    window.portfolioI18n?.translate(content);
  }
  let scheduled = false;
  const schedule = () => { if (!scheduled) { scheduled = true; requestAnimationFrame(() => { scheduled = false; enhance(); }); } };
  document.addEventListener('framer:pageview', schedule);
  new MutationObserver(schedule).observe(document.documentElement, {childList:true, subtree:true});
  schedule();
})();
