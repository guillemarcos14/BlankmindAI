// Translate text from the base site and added content into English.
(() => {
  const dictionary = new Map();
  const normalize = value => value.trim().replace(/\s+/g, ' ');
  const cvSpanish = '/cv/Guillem-Arcos-CV.pdf';
  const cvEnglish = '/cv/Guillem-Arcos-CV-EN.pdf';
  const cvSelector = `a[href="${cvSpanish}"]`;
  document.documentElement.lang = 'en';
  window.portfolioI18n = {
    text(value) {
      return dictionary.get(normalize(value)) ?? value;
    },
    translate(root = document) {
      if (root.nodeType === Node.TEXT_NODE) {
        if (root.parentElement?.closest('script,style,noscript')) return;
        const value = this.text(root.nodeValue);
        if (normalize(value) !== normalize(root.nodeValue)) root.nodeValue = value;
        return;
      }
      if (!root.querySelectorAll) return;
      const cvLinks = root.matches?.(cvSelector) ? [root] : root.querySelectorAll(cvSelector);
      for (const link of cvLinks) {
        link.setAttribute('href', cvEnglish);
      }
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) this.translate(node);
      for (const element of [root, ...root.querySelectorAll('[alt],[title],[aria-label],[placeholder]')]) {
        if (!element.getAttribute) continue;
        for (const attribute of ['alt', 'title', 'aria-label', 'placeholder']) {
          const value = element.getAttribute(attribute);
          if (value && this.text(value) !== value) element.setAttribute(attribute, this.text(value));
        }
      }
      for (const meta of root.querySelectorAll('meta[name="description"],meta[property="og:description"],meta[name="twitter:description"]')) {
        const value = meta.getAttribute('content');
        if (value && this.text(value) !== value) meta.setAttribute('content', this.text(value));
      }
    }
  };
  window.portfolioI18n.ready = fetch('/translations.en.json').then(response => {
    if (!response.ok) throw new Error('Could not load translations');
    return response.json();
  }).then(values => {
    for (const [es, en] of Object.entries(values)) {
      dictionary.set(normalize(es), en);
    }
    window.portfolioI18n.translate();
    new MutationObserver(records => {
      for (const record of records) {
        if (record.type === 'characterData') window.portfolioI18n.translate(record.target);
        for (const node of record.addedNodes) window.portfolioI18n.translate(node);
      }
    }).observe(document.body, {subtree:true, childList:true, characterData:true});
  }).catch(error => { console.warn(error.message); });
})();
