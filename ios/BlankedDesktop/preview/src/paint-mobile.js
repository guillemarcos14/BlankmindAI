const mobileViewport = matchMedia('(max-width: 700px), (max-height: 500px) and (pointer: coarse)');

function drawingAreaSize(area) {
  const { width, height } = area.getBoundingClientRect();
  // Leave room for the inset border and the canvas resize handles.
  return {
    width: Math.max(1, Math.floor(width - 30)),
    height: Math.max(1, Math.floor(height - 30)),
  };
}

export function newCanvasSize(area, desktopSize) {
  return mobileViewport.matches ? drawingAreaSize(area) : desktopSize;
}

export function fitCanvasOnMobile(area, canvas, setZoom) {
  let pendingFrame = 0;
  function scheduleFit() {
    if (pendingFrame) return;
    pendingFrame = requestAnimationFrame(() => {
      pendingFrame = 0;
      if (!mobileViewport.matches || !canvas.width || !canvas.height) return;
      const { width, height } = drawingAreaSize(area);
      const zoom = Math.min(1, width / canvas.width, height / canvas.height);
      const wholePercent = Math.floor(100 * zoom) / 100;
      setZoom(wholePercent || zoom, { x: 0, y: 0 });
      area.scrollTo(0, 0);
    });
  }

  new ResizeObserver(scheduleFit).observe(area, { box: 'border-box' });
  new MutationObserver(scheduleFit).observe(canvas, {
    attributes: true,
    attributeFilter: ['width', 'height'],
  });
  mobileViewport.addEventListener('change', scheduleFit);
  scheduleFit();
}
