(() => {
  const frame = document.querySelector('.booking-frame-wrap iframe');
  if (!frame) return;
  window.addEventListener('message', event => {
    if (event.origin !== location.origin || event.source !== frame.contentWindow) return;
    if (event.data?.type === 'ttf.booking.height' && Number.isFinite(event.data.height)) {
      frame.style.height = Math.min(16000, Math.max(550, Math.ceil(event.data.height) + 32)) + 'px';
    }
    if (event.data?.type === 'ttf.booking.checkout' && typeof event.data.url === 'string' && /^https:\/\/checkout\.stripe\.com\//.test(event.data.url)) {
      window.location.assign(event.data.url);
    }
  });
})();
