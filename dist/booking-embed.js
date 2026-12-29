(() => {
  const frame = document.querySelector('.booking-frame-wrap iframe');
  if (!frame) return;
  const params=new URLSearchParams(location.search),campaign=params.get("utm_campaign");
  if(params.get("utm_source")==="google"&&params.get("utm_medium")==="cpc"&&/^ttf-search-20[0-9]{2}-(0[1-9]|1[0-2])$/.test(campaign??"")){
    const widget=new URL(frame.src,location.href);
    if(widget.origin===location.origin){
      widget.searchParams.set("utm_source","google");
      widget.searchParams.set("utm_medium","cpc");
      widget.searchParams.set("utm_campaign",campaign);
      frame.src=widget.href;
    }
  }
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
