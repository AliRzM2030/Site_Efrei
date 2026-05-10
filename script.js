const THEMES = ['efrei', 'jungle', 'metal', 'ocean'];
let currentTheme = 'efrei';
let quizTimerInterval = null;
let countersStarted = false;

function setActiveNav() {
 const page = document.body.dataset.page || 'accueil';
 document.querySelectorAll('.nav-link, .mobile-menu a, .footer-links a').forEach(link => {
  link.classList.toggle('active', link.dataset.page === page);
 });
}

function selectTheme(theme) {
 if (!THEMES.includes(theme)) theme = 'efrei';
 currentTheme = theme;
 document.body.className = 'theme-' + theme;
 document.body.dataset.page = document.body.getAttribute('data-page') || 'accueil';
 localStorage.setItem('efrei-theme', theme);
 const screen = document.getElementById('theme-screen');
 if (screen) {
  screen.style.opacity = '0';
  screen.style.transition = 'opacity .4s ease';
 }
 setTimeout(() => {
  if (screen) screen.style.display = 'none';
  if (localStorage.getItem('efrei-quiz-done') === 'yes') showMainSite();
  else showQuiz();
 }, 350);
}

function showThemeScreen() {
 const mainSite = document.getElementById('main-site');
 if (mainSite) mainSite.classList.add('hidden');
 const screen = document.getElementById('theme-screen');
 if (screen) {
  screen.style.display = 'flex';
  screen.style.opacity = '0';
  setTimeout(() => {
   screen.style.opacity = '1';
   screen.style.transition = 'opacity .4s ease';
  }, 10);
 }
}

function showQuiz() {
 const modal = document.getElementById('quiz-modal');
 if (!modal) {
  showMainSite();
  return;
 }
 modal.classList.remove('hidden');
 document.getElementById('quiz-step-1').classList.remove('hidden');
 document.getElementById('quiz-step-2').classList.add('hidden');
 document.getElementById('quiz-step-end').classList.add('hidden');
}

function quizYes() {
 document.getElementById('quiz-step-1').classList.add('hidden');
 document.getElementById('quiz-step-2').classList.remove('hidden');
}

function quizRedirect() {
 localStorage.setItem('efrei-quiz-done','yes');
 document.getElementById('quiz-modal').classList.add('hidden');
 showMainSite();
 window.open('https://www.efrei.fr/evenement/journees-portes-ouvertes/', '_blank');
}

function quizSkip() {
 localStorage.setItem('efrei-quiz-done','yes');
 document.getElementById('quiz-modal').classList.add('hidden');
 showMainSite();
}

function quizNo() {
 document.getElementById('quiz-step-1').classList.add('hidden');
 document.getElementById('quiz-step-2').classList.add('hidden');
 document.getElementById('quiz-step-end').classList.remove('hidden');
 startQuizTimer(3);
}

function startQuizTimer(seconds) {
 let remaining = seconds;
 const countdownEl = document.getElementById('quiz-countdown');
 const fillEl = document.getElementById('quiz-timer-fill');
 countdownEl.textContent = remaining;
 fillEl.style.transition = 'none';
 fillEl.style.width = '100%';
 fillEl.offsetHeight;
 fillEl.style.transition = `width ${seconds}s linear`;
 fillEl.style.width = '0%';
 if (quizTimerInterval) clearInterval(quizTimerInterval);
 quizTimerInterval = setInterval(() => {
  remaining--;
  countdownEl.textContent = remaining;
  if (remaining <= 0) {
   clearInterval(quizTimerInterval);
   quizTimerInterval = null;
   localStorage.setItem('efrei-quiz-done','yes');
   document.getElementById('quiz-modal').classList.add('hidden');
   showMainSite();
   setTimeout(showFloatingQuizBtn, 600);
  }
 }, 1000);
}

function restartQuiz() {
 hideFloatingQuizBtn();
 localStorage.removeItem('efrei-quiz-done');
 showQuiz();
}

function showFloatingQuizBtn() {
 let btn = document.getElementById('floating-quiz-btn');
 if (!btn) {
  btn = document.createElement('button');
  btn.id = 'floating-quiz-btn';
  btn.textContent = '↺ Relancer le quiz';
  btn.style.cssText = 'position:fixed;bottom:2rem;right:2rem;z-index:2000;background:var(--btn-primary-bg,#81ECEC);color:var(--btn-primary-color,#0A316C);border:none;padding:.85rem 1.5rem;border-radius:50px;font-family:Montserrat,sans-serif;font-weight:700;font-size:.85rem;letter-spacing:.06em;cursor:pointer;box-shadow:0 8px 30px rgba(0,0,0,.3)';
  btn.onclick = restartQuiz;
  document.body.appendChild(btn);
 }
 btn.style.display = 'block';
}

function hideFloatingQuizBtn() {
 const btn = document.getElementById('floating-quiz-btn');
 if (btn) btn.style.display = 'none';
}

function showMainSite() {
 const mainSite = document.getElementById('main-site');
 const screen = document.getElementById('theme-screen');
 if (screen) screen.style.display = 'none';
 if (mainSite) {
  mainSite.classList.remove('hidden');
  mainSite.style.opacity = '0';
  setTimeout(() => {
   mainSite.style.transition = 'opacity .45s ease';
   mainSite.style.opacity = '1';
  }, 30);
 }
 setActiveNav();
 initNavIndicator();
 initCounters();
 initScrollAnimations();
 initContactForm();
}

function initNavIndicator() {
 const nav = document.getElementById('main-nav');
 const indicator = document.getElementById('nav-indicator');
 if (!nav || !indicator) return;
 const links = nav.querySelectorAll('.nav-link');
 function moveIndicatorTo(link) {
  if (!link) return;
  const navRect = nav.getBoundingClientRect();
  const linkRect = link.getBoundingClientRect();
  indicator.style.left = (linkRect.left - navRect.left) + 'px';
  indicator.style.width = linkRect.width + 'px';
 }
 links.forEach(link => link.addEventListener('mouseenter', () => moveIndicatorTo(link)));
 nav.addEventListener('mouseleave', () => moveIndicatorTo(nav.querySelector('.nav-link.active')));
 setTimeout(() => moveIndicatorTo(nav.querySelector('.nav-link.active')), 100);
 window.addEventListener('resize', () => moveIndicatorTo(nav.querySelector('.nav-link.active')));
}

function initCounters() {
 if (countersStarted) return;
 const numbers = document.querySelectorAll('.stat-number');
 if (!numbers.length) return;
 countersStarted = true;
 const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
   if (entry.isIntersecting) {
    animateCounter(entry.target);
    observer.unobserve(entry.target);
   }
  });
 }, { threshold: .5 });
 numbers.forEach(el => observer.observe(el));
}

function animateCounter(el) {
 const target = parseInt(el.dataset.target, 10);
 const duration = 1800;
 const start = performance.now();
 function update(now) {
  const progress = Math.min((now - start) / duration, 1);
  const eased = 1 - Math.pow(1 - progress, 3);
  el.textContent = Math.round(eased * target).toLocaleString('fr-FR');
  if (progress < 1) requestAnimationFrame(update);
 }
 requestAnimationFrame(update);
}

function initScrollAnimations() {
 const cards = document.querySelectorAll('.stat-card, .actu-card, .formation-card, .vie-card, .partner-card, .pro-card, .contact-card, .about-card, .work-card');
 if (!cards.length) return;
 if (!document.getElementById('fade-style')) {
  const style = document.createElement('style');
  style.id = 'fade-style';
  style.textContent = '.fade-in-up{opacity:0;transform:translateY(30px);transition:opacity .6s ease,transform .6s ease}.fade-in-up.visible{opacity:1;transform:translateY(0)}';
  document.head.appendChild(style);
 }
 cards.forEach((card, i) => {
  card.classList.add('fade-in-up');
  card.style.transitionDelay = `${(i % 4) * .08}s`;
 });
 const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
   if (entry.isIntersecting) {
    entry.target.classList.add('visible');
    observer.unobserve(entry.target);
   }
  });
 }, { threshold: .1 });
 cards.forEach(card => observer.observe(card));
}

function switchTab(tab, button) {
 document.querySelectorAll('.tab-content').forEach(el => el.classList.add('hidden'));
 document.querySelectorAll('.tab-btn').forEach(el => el.classList.remove('active'));
 const content = document.getElementById('tab-' + tab);
 if (content) content.classList.remove('hidden');
 if (button) button.classList.add('active');
}

function toggleFaq(btn) {
 const answer = btn.nextElementSibling;
 const isOpen = answer.classList.contains('open');
 document.querySelectorAll('.faq-a').forEach(a => a.classList.remove('open'));
 document.querySelectorAll('.faq-q').forEach(q => q.classList.remove('open'));
 if (!isOpen) {
  answer.classList.add('open');
  btn.classList.add('open');
 }
}

function toggleMenu() {
 const menu = document.getElementById('mobile-menu');
 if (menu) menu.classList.toggle('hidden');
}

function initStickyHeader() {
 const header = document.getElementById('main-header');
 if (!header) return;
 window.addEventListener('scroll', () => {
  header.style.boxShadow = window.scrollY > 20 ? '0 4px 30px rgba(0,0,0,.35)' : 'none';
 });
}

function initContactForm() {
 const form = document.getElementById('contact-form');
 if (!form || form.dataset.ready === 'yes') return;
 form.dataset.ready = 'yes';
 form.addEventListener('submit', e => {
  e.preventDefault();
  const fields = form.querySelectorAll('[required]');
  let ok = true;
  fields.forEach(field => {
   const empty = !field.value.trim();
   field.classList.toggle('error', empty);
   if (empty) ok = false;
  });
  const email = document.getElementById('email');
  if (email && email.value && !email.value.includes('@')) {
   email.classList.add('error');
   ok = false;
  }
  const msg = document.getElementById('form-message');
  if (msg) msg.textContent = ok ? 'Votre demande est prête à être envoyée. Merci pour votre message.' : 'Veuillez compléter les champs obligatoires correctement.';
 });
}

document.addEventListener('DOMContentLoaded', () => {
 const saved = localStorage.getItem('efrei-theme');
 if (saved && THEMES.includes(saved)) {
  currentTheme = saved;
  document.body.className = 'theme-' + saved;
  document.body.dataset.page = document.body.getAttribute('data-page') || 'accueil';
  showMainSite();
 } else {
  const screen = document.getElementById('theme-screen');
  if (screen) screen.style.display = 'flex';
 }
 initStickyHeader();
 setActiveNav();
});
