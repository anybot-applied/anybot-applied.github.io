(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const previews = [...document.querySelectorAll('video[data-autoplay]')];
  if (reduced.matches) previews.forEach(v => v.removeAttribute('data-autoplay'));
  reduced.addEventListener('change', () => {
    if (reduced.matches) previews.forEach(v => v.pause());
  });
  const viewer = document.createElement('dialog');
  viewer.className = 'clip-viewer';
  viewer.innerHTML = '<div><strong id="clip-title"></strong><button type="button" class="btn">Close</button></div><video muted playsinline controls loop></video>';
  viewer.setAttribute('aria-labelledby','clip-title');
  document.body.append(viewer);
  const enlarged = viewer.querySelector('video');
  let playing = [];
  viewer.querySelector('button').onclick = () => viewer.close();
  viewer.onclose = () => {
    enlarged.pause();
    if (!reduced.matches) playing.forEach(v => v.play().catch(() => {}));
  };
  document.querySelectorAll('#rollout-grid video,.clip-grid video,.policy-flow video').forEach(video => {
    const button = document.createElement('button');
    button.className = 'enlarge';
    button.type = 'button';
    button.setAttribute('aria-haspopup','dialog');
    button.setAttribute('aria-label','Enlarge '+video.getAttribute('aria-label'));
    video.parentElement.append(button);
    video.controls = false;
    button.onclick = () => {
      playing = previews.filter(v => !v.paused);
      playing.forEach(v => v.pause());
      viewer.querySelector('strong').textContent = video.getAttribute('aria-label');
      enlarged.poster = video.poster;
      enlarged.src = video.src;
      viewer.showModal();
      enlarged.play().catch(() => {});
    };
  });
  const chart = document.querySelector('.rate-chart');
  if (chart && !reduced.matches && 'IntersectionObserver' in window) {
    const values = [...chart.querySelectorAll('.rate-value')];
    let frame = 0;
    const show = progress => values.forEach(node => {
      const after = !!node.closest('.is-ours');
      const part = Math.min(1,Math.max(0,after ? (progress - .3) / .7 : progress / .25));
      node.textContent = (node.dataset.rate * (1 - (1 - part) ** 3)).toFixed(1) + '%';
    });
    const reset = () => {
      cancelAnimationFrame(frame);
      chart.classList.remove('is-running');
      chart.classList.add('is-waiting');
      show(0);
    };
    const run = () => {
      chart.classList.add('is-running');
      chart.classList.remove('is-waiting');
      let begin;
      const step = now => {
        begin ??= now;
        const progress = Math.min(1,(now - begin) / 2000);
        show(progress);
        if (progress < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    };
    reset();
    new IntersectionObserver(entries => {
      const entry = entries[entries.length - 1];
      if (entry.intersectionRatio >= .5 && chart.classList.contains('is-waiting')) run();
      else if (!entry.isIntersecting) reset();
    },{threshold:[0,.5]}).observe(chart);
  }
})();
