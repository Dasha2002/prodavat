window.initSalesLever = function(stage) {
  const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sec = stage.matches?.('.lever') ? stage : stage.querySelector('.lever');
  if(!sec)return;
  const range = sec.querySelector('.lever__range');
  const line = sec.querySelector('.lever__line');
  const area = sec.querySelector('.lever__area');
  const state = sec.querySelector('.lever__state');
  const states = document.body.dataset.page === 'knowledge' ? [
    'Начните с вопроса, который сейчас важен для вашего отдела продаж',
    'Разберитесь в причинах и выберите подход к изменениям',
    'Переведите знания в понятные действия собственника и команды',
  ] : [
    'Выручка скачет от месяца к месяцу, и непонятно, на что влиять',
    'Появляются процессы, роли и регулярное управление',
    'Команда работает системно, а вы занимаетесь развитием бизнеса',
  ];
  const N = 26;
  const noise = Array.from({ length: N }, (_, i) => {
    const v = Math.sin((i + 3) * 12.9898) * 43758.5453;
    return (v - Math.floor(v) - 0.5) * 2;
  });
  const ease = (t) => t * t * (3 - 2 * t);
  const points = (s) => noise.map((n, i) => {
    const t = i / (N - 1);
    const calm = 300 - 230 * ease(t);
    const wild = Math.min(335, Math.max(35, 205 + n * 130));
    return [t * 1200, wild + (calm - wild) * s];
  });
  const toPath = (p) => {
    let d = `M${p[0][0]},${p[0][1].toFixed(1)}`;
    for (let i = 0; i < p.length - 1; i++) {
      const p0 = p[i - 1] || p[i], p1 = p[i], p2 = p[i + 1], p3 = p[i + 2] || p2;
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += `C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0]},${p2[1].toFixed(1)}`;
    }
    return d;
  };
  let bucket = -1;
  const render = (s) => {
    const d = toPath(points(s));
    line.setAttribute('d', d);
    area.setAttribute('d', `${d}L1200,360L0,360Z`);
    range.style.setProperty('--fill', s * 100 + '%');
    sec.style.setProperty('--s', s.toFixed(3));
    const b = s < 0.34 ? 0 : s < 0.67 ? 1 : 2;
    if (b !== bucket) { bucket = b; state.textContent = states[b]; }
  };

  let raf = 0, timer = 0;
  const stopDemo = () => { clearTimeout(timer); cancelAnimationFrame(raf); };
  const onInput = () => { stopDemo(); render(range.value / 100); };
  range.addEventListener('input', onInput);
  range.addEventListener('pointerdown', stopDemo);
  range.addEventListener('keydown', stopDemo);

  if (reduceMotion) {
    range.value = 100;
    render(1);
    return stopDemo;
  }
  range.value = 0;
  render(0);
  timer = setTimeout(() => {
    const t0 = performance.now();
    const step = (now) => {
      const k = Math.min(1, (now - t0) / 1700);
      const s = 1 - Math.pow(1 - k, 3);
      range.value = Math.round(s * 100);
      render(s);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }, 900);
  return stopDemo;
};

document.addEventListener('sections:loaded',()=>{
 document.querySelectorAll('.lever--section').forEach(section=>{
  const observer=new IntersectionObserver(entries=>{
   if(!entries.some(entry=>entry.isIntersecting))return;
   observer.disconnect();window.initSalesLever(section);
  },{threshold:.25});observer.observe(section);
 });
});
