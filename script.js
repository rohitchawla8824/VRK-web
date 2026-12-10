const menuButton = document.querySelector('.menu-toggle');
const menu = document.querySelector('.main-nav');
menuButton.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  menu.classList.toggle('open', open);
});
menu.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Open menu');
  menu.classList.remove('open');
}));

document.querySelector('#year').textContent = new Date().getFullYear();

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach((element) => {
  element.classList.add('will-reveal');
  revealObserver.observe(element);
});

document.querySelector('#enquiry-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const data = new FormData(form);
  const body = [...data.entries()].map(([name, value]) => `${name}: ${value}`).join('\n');
  const mailto = `mailto:virtualrakshakavach@gmail.com?subject=${encodeURIComponent('VRK security enquiry')}&body=${encodeURIComponent(body)}`;
  document.querySelector('#form-status').textContent = 'Your email app is opening with the enquiry details. Please review and send the message there.';
  window.location.href = mailto;
});

const canonical = document.createElement('link');
canonical.rel = 'canonical';
canonical.href = window.location.href.split('#')[0];
document.head.append(canonical);
const organizationSchema = document.querySelector('script[type="application/ld+json"]');
if (organizationSchema) {
  const organization = JSON.parse(organizationSchema.textContent);
  organization.logo = new URL('virtuallogo.jpeg', window.location.href).href;
  organizationSchema.textContent = JSON.stringify(organization);
}
