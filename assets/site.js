const tabs = Array.from(document.querySelectorAll('[role="tab"]'));

function selectTask(selectedTab) {
  if (selectedTab.getAttribute('aria-selected') === 'true') return;

  for (const tab of tabs) {
    const active = tab === selectedTab;
    const panel = document.getElementById(tab.getAttribute('aria-controls'));
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
    panel.hidden = !active;
    panel.classList.toggle('is-switching', active);
  }
}

for (const [index, tab] of tabs.entries()) {
  tab.addEventListener('click', () => selectTask(tab));
  tab.addEventListener('keydown', (event) => {
    const destinations = {
      ArrowRight: (index + 1) % tabs.length,
      ArrowLeft: (index - 1 + tabs.length) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    };
    if (!Object.hasOwn(destinations, event.key)) return;

    event.preventDefault();
    const next = tabs[destinations[event.key]];
    selectTask(next);
    next.focus();
  });
}

function selectTaskPanel(panel) {
  selectTask(document.getElementById(panel.getAttribute('aria-labelledby')));
}

for (const link of document.querySelectorAll('[data-task]')) {
  link.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

    const panel = document.getElementById(link.hash.slice(1));
    selectTaskPanel(panel);
    panel.focus({ preventScroll: true });
  });
}

function restoreTaskFromHash() {
  const panel = document.getElementById(location.hash.slice(1));
  if (panel?.getAttribute('role') !== 'tabpanel' || !panel.hidden) return;

  selectTaskPanel(panel);
  panel.scrollIntoView();
}

window.addEventListener('hashchange', restoreTaskFromHash);
restoreTaskFromHash();

if ('IntersectionObserver' in window) {
  const reveal = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;

      entry.target.classList.add('is-in-view');
      reveal.unobserve(entry.target);
    }
  }, { threshold: .18 });

  for (const element of document.querySelectorAll('[data-reveal]')) reveal.observe(element);
}

const menu = document.querySelector('.mobile-nav');
for (const link of menu.querySelectorAll('a')) {
  link.addEventListener('click', () => { menu.open = false; });
}
menu.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.open) {
    menu.open = false;
    menu.querySelector('summary').focus();
  }
});

const form = document.querySelector('form');
const topic = document.querySelector('#topic');
const status = form.querySelector('[role="status"]');

for (const link of document.querySelectorAll('[data-topic]')) {
  link.addEventListener('click', () => { topic.value = link.dataset.topic; });
}
form.addEventListener('input', () => { status.textContent = ''; });
form.addEventListener('submit', (event) => {
  event.preventDefault();
  status.textContent = 'Form test complete. Your enquiry was not sent.';
});
form.querySelector('button').disabled = false;

const graphics = {
  intro: {
    height: 300, color: '#758171',
    paths: [
      [[0, 220], [300, 220, 450, 216, 615, 220], [890, 224, 1000, 68, 1270, 81], [1375, 82, 1460, 84, 1536, 80]],
      [[0, 240], [210, 239, 495, 241, 670, 240], [888, 240, 1000, 180, 1142, 206], [1360, 244, 1400, 253, 1536, 254]],
      [[0, 258], [170, 256, 360, 258, 484, 256], [650, 253, 655, 142, 895, 148], [1195, 158, 1360, 234, 1536, 218]],
    ],
  },
  light: {
    height: 130, color: '#758171',
    paths: [
      [[414, 0], [601, 0, 621, 73, 798, 73], [1104, 71, 1202, 90, 1375, 130]],
      [[917, 130], [1120, 130, 1244, 42, 1360, 29], [1435, 19, 1477, 17, 1536, 17]],
    ],
  },
  dark: {
    height: 335, color: '#899583',
    paths: [
      [[1375, 0], [1128, 5, 1017, 25, 936, 86], [788, 198, 791, 300, 473, 335]],
      [[917, 0], [802, 1, 732, 35, 680, 100], [564, 243, 565, 277, 283, 335]],
    ],
  },
};

function drawLines(canvas) {
  const { width, height } = canvas.getBoundingClientRect();
  const density = Math.min(devicePixelRatio || 1, 2);
  const graphic = graphics[canvas.dataset.lines];
  if (width === 0 || height === 0) return;

  canvas.width = Math.round(width * density);
  canvas.height = Math.round(height * density);
  const context = canvas.getContext('2d');
  if (!context) return;

  const xScale = width / 1536;
  const yScale = height / graphic.height;
  context.scale(density, density);
  context.strokeStyle = graphic.color;
  context.lineWidth = width < 620 ? 1 : 1.35;

  for (const [start, ...curves] of graphic.paths) {
    context.beginPath();
    context.moveTo(start[0] * xScale, start[1] * yScale);
    for (const [x1, y1, x2, y2, x, y] of curves) {
      context.bezierCurveTo(x1 * xScale, y1 * yScale, x2 * xScale, y2 * yScale, x * xScale, y * yScale);
    }
    context.stroke();
  }
}

const resize = new ResizeObserver((entries) => {
  for (const { target } of entries) drawLines(target);
});
for (const canvas of document.querySelectorAll('[data-lines]')) resize.observe(canvas);
