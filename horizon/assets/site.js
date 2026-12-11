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

const gateways = document.querySelectorAll('[data-gateway]');

for (const gateway of gateways) {
  const service = document.querySelector(gateway.hash);

  gateway.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

    event.preventDefault();
    service.open = true;
    if (location.hash !== gateway.hash) history.pushState(null, '', gateway.hash);
    service.scrollIntoView();
    service.querySelector('summary').focus({ preventScroll: true });
  });
}

function openLinkedDetails() {
  const target = document.getElementById(location.hash.slice(1));
  if (target?.matches('.service-list details, .insights details')) target.open = true;
}

openLinkedDetails();
window.addEventListener('hashchange', openLinkedDetails);

const form = document.querySelector('form');
const topic = document.querySelector('#topic');
const result = form.querySelector('[role="status"]');

for (const link of document.querySelectorAll('[data-topic]')) {
  link.addEventListener('click', () => { topic.value = link.dataset.topic; });
}

form.addEventListener('input', () => { result.textContent = ''; });
form.addEventListener('submit', (event) => {
  event.preventDefault();
  result.textContent = 'Form test complete. Your enquiry was not sent.';
});
form.querySelector('button').disabled = false;
