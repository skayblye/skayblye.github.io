function initNebulaEvents() {
  const container = document.getElementById('cosmic-events');
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!container || prefersReduced) return;
  if (container.dataset.initialized === 'true') return;
  container.dataset.initialized = 'true';

  function spawnShootingStar() {
    if (document.hidden || !container || !document.body.contains(container)) return;

    const meteor = document.createElement('span');
    meteor.className = 'shooting-star';

    const startX = Math.random() * 85 + 5;
    const startY = Math.random() * 45 + 2;
    const angle = Math.random() * 35 + 18;
    const distance = Math.random() * 240 + 220;
    const duration = Math.random() * 700 + 850;

    const tints = ['#ffffff', '#bae6fd', '#fde68a'];
    const tint = tints[Math.floor(Math.random() * tints.length)];

    meteor.style.left = `${startX}%`;
    meteor.style.top = `${startY}%`;
    meteor.style.setProperty('--angle', `${angle}deg`);
    meteor.style.setProperty('--dist', `${distance}px`);
    meteor.style.setProperty('--dur', `${duration}ms`);
    meteor.style.setProperty('--tint', tint);

    container.appendChild(meteor);
    meteor.addEventListener('animationend', () => meteor.remove(), { once: true });
  }

  function spawnPulsarFlare() {
    if (document.hidden || !container || !document.body.contains(container)) return;

    const flare = document.createElement('span');
    flare.className = 'pulsar-flare';

    const x = Math.random() * 88 + 6;
    const y = Math.random() * 78 + 8;
    const colors = ['#60a5fa', '#fbbf24', '#c084fc', '#f8fafc'];
    const color = colors[Math.floor(Math.random() * colors.length)];

    flare.style.left = `${x}%`;
    flare.style.top = `${y}%`;
    flare.style.setProperty('--flare-color', color);

    container.appendChild(flare);
    flare.addEventListener('animationend', () => flare.remove(), { once: true });
  }

  function scheduleMeteor() {
    if (!container || !document.body.contains(container)) return;
    const nextDelay = Math.random() * 7000 + 3500;
    window.setTimeout(() => {
      spawnShootingStar();
      scheduleMeteor();
    }, nextDelay);
  }

  function scheduleFlare() {
    if (!container || !document.body.contains(container)) return;
    const nextDelay = Math.random() * 9000 + 5000;
    window.setTimeout(() => {
      spawnPulsarFlare();
      scheduleFlare();
    }, nextDelay);
  }

  window.setTimeout(spawnPulsarFlare, 1800);
  scheduleMeteor();
  scheduleFlare();
}

document.addEventListener('astro:page-load', initNebulaEvents);
if (document.readyState !== 'loading') {
  initNebulaEvents();
}