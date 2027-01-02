(() => {
  const gallery = document.querySelector('.ms-gallery');
  const names = ['메인 홈', '새 메일 알림', '알림 목록', '메일함', '답장·예약 발송', '알림 설정', '메일 읽기'];
  const arrow = '<svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';

  gallery.innerHTML = `
    <div class="ms-heading">
      <h2 id="ms-gallery-title">메일쏙 화면 둘러보기</h2>
      <p><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="10.5" cy="10.5" r="7.3"/><path d="M16 16l5 5M7.5 10.5h6M10.5 7.5v6"/>
      </svg>이미지를 클릭하면 크게 볼 수 있어요</p>
    </div>
    <div class="ms-strip">
      ${names.map((name, i) => `
        <button type="button" aria-haspopup="dialog">
          <img loading="lazy" width="3840" height="2160" src="img/mailssok-screens/0${i+1}.png?v=2" alt="">
          <span>${name}</span>
        </button>`).join('')}
    </div>
    <dialog class="ms-viewer" aria-labelledby="ms-current">
      <div class="ms-toolbar">
        <div id="ms-current" aria-live="polite" aria-atomic="true"><strong></strong><span></span></div>
        <button type="button" class="ms-close" aria-label="닫기" autofocus>
          <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M5 19L19 5"/></svg>
        </button>
      </div>
      <a target="_blank" rel="noopener" aria-label="원본 이미지 새 탭에서 열기" title="원본 이미지 새 탭에서 열기"><img alt="" width="3840" height="2160"></a>
      <button type="button" class="ms-prev" aria-label="이전 이미지">${arrow}</button>
      <button type="button" class="ms-next" aria-label="다음 이미지">${arrow}</button>
    </dialog>`;

  const buttons = [...gallery.querySelectorAll('.ms-strip button')];
  const viewer = gallery.querySelector('dialog');
  const original = viewer.querySelector('a');
  const image = original.querySelector('img');
  let current = 0;

  function show(index) {
    current = (index + buttons.length) % buttons.length;
    const button = buttons[current];
    const title = button.querySelector('span').textContent;
    viewer.querySelector('strong').textContent = title;
    viewer.querySelector('#ms-current span').textContent = `${current + 1} / ${buttons.length}`;
    original.href = image.src = button.querySelector('img').src;
    image.alt = title;
  }

  buttons.forEach((button, i) => button.addEventListener('click', () => {
    show(i);
    viewer.showModal();
  }));
  viewer.querySelector('.ms-close').onclick = () => viewer.close();
  viewer.querySelector('.ms-prev').onclick = () => show(current - 1);
  viewer.querySelector('.ms-next').onclick = () => show(current + 1);
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
  viewer.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    show(current + (event.key === 'ArrowLeft' ? -1 : 1));
  });
  window.addEventListener('hashchange', () => { if (viewer.open) viewer.close(); });

  // 한 손가락으로 가로로 넘길 때만 이동하고 두 손가락 확대는 브라우저에 맡긴다.
  let start;
  original.addEventListener('touchstart', e => {
    start = e.touches.length === 1 ? e.touches[0] : null;
  }, { passive: true });
  original.addEventListener('touchcancel', () => { start = null; });
  original.addEventListener('touchend', e => {
    if (!start) return;
    const dx = e.changedTouches[0].clientX - start.clientX;
    const dy = e.changedTouches[0].clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      e.preventDefault();
      show(current + (dx < 0 ? 1 : -1));
    }
  }, { passive: false });
})();
