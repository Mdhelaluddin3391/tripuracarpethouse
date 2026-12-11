// Header scroll
const header = document.getElementById('header');
if(header){
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 24);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
}

// Mobile menu
const burger = document.getElementById('burger');
const mobileMenu = document.getElementById('mobileMenu');
if(burger && mobileMenu){
  const toggleMenu = (force) => {
    const open = force ?? !mobileMenu.classList.contains('open');
    mobileMenu.classList.toggle('open', open);
    burger.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
  };
  burger.addEventListener('click', (e) => { e.stopPropagation(); toggleMenu(); });
  mobileMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => toggleMenu(false)));
  document.addEventListener('click', (e) => {
    if(mobileMenu.classList.contains('open') && !mobileMenu.contains(e.target) && !burger.contains(e.target)){
      toggleMenu(false);
    }
  });
  document.addEventListener('keydown', (e) => {
    if(e.key === 'Escape' && mobileMenu.classList.contains('open')) toggleMenu(false);
  });
}

// Reveal on scroll
const reveals = document.querySelectorAll('.reveal');
if('IntersectionObserver' in window){
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if(entry.isIntersecting){
        entry.target.style.transitionDelay = Math.min(i * 70, 280) + 'ms';
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14, rootMargin: '0px 0px -60px 0px' });
  reveals.forEach(el => io.observe(el));
} else {
  reveals.forEach(el => el.classList.add('in'));
}

// Card tilt
const supportsHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
if(supportsHover){
  document.querySelectorAll('[data-tilt]').forEach(card => {
    let raf = null;
    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      if(raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        card.style.transform = `perspective(900px) rotateY(${px * 12}deg) rotateX(${-py * 12}deg) translateY(-6px) scale(1.015)`;
      });
    });
    card.addEventListener('mouseleave', () => {
      if(raf) cancelAnimationFrame(raf);
      card.style.transform = '';
    });
  });
}

// Custom dropdowns
document.querySelectorAll('[data-select]').forEach(sel => {
  const trigger = sel.querySelector('.select-trigger');
  const menu = sel.querySelector('.select-menu');
  const valueEl = sel.querySelector('.select-value');
  const hidden = sel.querySelector('input[type="hidden"]');
  if(!trigger || !menu) return;
  const options = menu.querySelectorAll('li');
  const close = () => { sel.classList.remove('open'); trigger.setAttribute('aria-expanded', 'false'); };
  const open = () => {
    document.querySelectorAll('[data-select].open').forEach(s => {
      s.classList.remove('open');
      const t = s.querySelector('.select-trigger');
      if(t) t.setAttribute('aria-expanded', 'false');
    });
    sel.classList.add('open');
    trigger.setAttribute('aria-expanded', 'true');
  };
  trigger.addEventListener('click', (e) => {
    e.stopPropagation();
    sel.classList.contains('open') ? close() : open();
  });
  options.forEach(li => {
    li.addEventListener('click', () => {
      options.forEach(o => o.classList.remove('selected'));
      li.classList.add('selected');
      if(valueEl) valueEl.textContent = li.textContent.trim();
      if(hidden) hidden.value = li.dataset.value || li.textContent.trim();
      close();
    });
  });
  document.addEventListener('keydown', (e) => {
    if(e.key === 'Escape' && sel.classList.contains('open')) close();
  });
});
document.addEventListener('click', (e) => {
  if(!e.target.closest('[data-select]')){
    document.querySelectorAll('[data-select].open').forEach(s => {
      s.classList.remove('open');
      const t = s.querySelector('.select-trigger');
      if(t) t.setAttribute('aria-expanded', 'false');
    });
  }
});

// Booking / Inquiry forms -> WhatsApp + Confirmation
function setupBookingForm(formId, successId){
  const form = document.getElementById(formId);
  const success = document.getElementById(successId);
  if(!form || !success) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if(typeof form.reportValidity === 'function' && !form.reportValidity()) return;

    const getVal = (sel) => {
      const el = form.querySelector(sel);
      return el ? el.value.trim() : '';
    };
    const name = getVal('#name, #fname');
    const phone = getVal('#phone, #fphone');
    const finish = getVal('#finish, input[name="type"]');
    const area = getVal('#area');
    const date = getVal('#fdate');
    const notes = getVal('#message, #fmsg');

    const lines = ['Hello Tripura Carpet House, I would like to book a showroom visit:'];
    if(name) lines.push(`Name: ${name}`);
    if(phone) lines.push(`Phone: ${phone}`);
    if(finish) lines.push(`Interested In: ${finish}`);
    if(area) lines.push(`Estimated Area: ${area}`);
    if(date) lines.push(`Preferred Date: ${date}`);
    if(notes) lines.push(`Notes: ${notes}`);

    const waUrl = `https://wa.me/918787670623?text=${encodeURIComponent(lines.join('\n'))}`;
    success.textContent = '';
    const msg = document.createElement('span');
    msg.textContent = `✓ Request prepared for ${name || 'you'}!`;
    const link = document.createElement('a');
    link.href = waUrl;
    link.target = '_blank';
    link.rel = 'noopener';
    link.textContent = 'Send Details on WhatsApp →';
    success.append(msg, document.createElement('br'), link);
    success.classList.add('show');
    window.open(waUrl, '_blank', 'noopener');
    form.reset();
    form.querySelectorAll('[data-select]').forEach(sel => {
      const first = sel.querySelector('.select-menu li');
      const valEl = sel.querySelector('.select-value');
      const hidden = sel.querySelector('input[type="hidden"]');
      if(first){
        sel.querySelectorAll('.select-menu li').forEach(o => o.classList.remove('selected'));
        first.classList.add('selected');
        if(valEl) valEl.textContent = first.textContent.trim();
        if(hidden) hidden.value = first.dataset.value || first.textContent.trim();
      }
    });
  });
}
setupBookingForm('visitForm', 'formSuccess');
setupBookingForm('enquiryForm', 'formSuccess');

// Year
const yearEl = document.getElementById('year');
if(yearEl) yearEl.textContent = new Date().getFullYear();