(() => {
  'use strict';

  const EMAIL = 'kriti_k@me.iitr.ac.in';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  /* ---------- Footer year ---------- */
  const year = $('[data-year]');
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------- Header: stronger shadow once the page scrolls ---------- */
  const header = $('[data-header]');
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Mobile menu ---------- */
  const toggle = $('[data-menu-toggle]');
  const menu = $('[data-mobile-menu]');
  const menuLabel = $('[data-menu-label]');

  const setMenu = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    menuLabel.textContent = open ? 'Close menu' : 'Open menu';
    menu.hidden = !open;
  };

  toggle.addEventListener('click', () => setMenu(menu.hidden));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !menu.hidden) { setMenu(false); toggle.focus(); }
  });
  document.addEventListener('click', (e) => {
    if (!menu.hidden && !e.target.closest('[data-mobile-menu], [data-menu-toggle]')) setMenu(false);
  });
  window.matchMedia('(min-width: 961px)').addEventListener('change', (e) => { if (e.matches) setMenu(false); });

  /* ---------- Active section in the nav ---------- */
  const navLinks = $$('[data-nav]');
  const sections = navLinks
    .map((a) => a.getAttribute('href'))
    .filter((v, i, arr) => arr.indexOf(v) === i)
    .map((href) => document.querySelector(href))
    .filter(Boolean);

  const setActive = (id) => {
    navLinks.forEach((a) => {
      if (a.getAttribute('href') === `#${id}`) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  };

  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => { if (entry.isIntersecting) setActive(entry.target.id); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach((s) => spy.observe(s));
    // Clear the highlight while the hero is in view.
    const hero = $('#home');
    if (hero) {
      new IntersectionObserver(([entry]) => { if (entry.isIntersecting) setActive(''); },
        { rootMargin: '-45% 0px -50% 0px' }).observe(hero);
    }
  }

  /* ---------- Scroll reveals ---------- */
  const pending = new Set($$('.reveal'));
  const show = (el) => { el.classList.add('is-in'); pending.delete(el); };
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        show(entry.target);
        io.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
    pending.forEach((el) => io.observe(el));

    // A jump (nav link, End key, fast fling) can carry elements from below the
    // screen to above it without ever intersecting, so reveal those as well.
    let queued = false;
    const sweep = () => {
      queued = false;
      pending.forEach((el) => {
        if (el.closest('[hidden]')) return;
        if (el.getBoundingClientRect().top < window.innerHeight) { show(el); io.unobserve(el); }
      });
    };
    window.addEventListener('scroll', () => {
      if (!queued && pending.size) { queued = true; requestAnimationFrame(sweep); }
    }, { passive: true });
  } else {
    pending.forEach(show);
  }

  /* ---------- Tabs (Experience / Education) ---------- */
  const tablist = $('[data-tabs]');
  if (tablist) {
    const tabs = $$('[role="tab"]', tablist);
    const select = (tab, focus) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        const panel = document.getElementById(t.getAttribute('aria-controls'));
        panel.hidden = !on;
        if (on) $$('.reveal', panel).forEach((el) => el.classList.add('is-in'));
      });
      if (focus) tab.focus();
    };
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(tab, false));
      tab.addEventListener('keydown', (e) => {
        const keys = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 };
        if (!(e.key in keys)) return;
        e.preventDefault();
        select(tabs[(keys[e.key] + tabs.length) % tabs.length], true);
      });
    });
  }

  /* ---------- Copy email ---------- */
  const live = document.createElement('p');
  live.className = 'sr-only';
  live.setAttribute('role', 'status');
  document.body.append(live);

  $$('[data-copy]').forEach((btn) => {
    let timer;
    btn.addEventListener('click', async () => {
      const label = $('[data-copy-label]', btn);
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
        btn.setAttribute('data-copied', '');
        label.textContent = 'Copied';
        live.textContent = 'Email address copied';
      } catch {
        label.textContent = 'Press Ctrl+C';
        const link = btn.parentElement.querySelector('a');
        if (link) {
          const range = document.createRange();
          range.selectNodeContents(link);
          const sel = window.getSelection();
          sel.removeAllRanges();
          sel.addRange(range);
        }
      }
      clearTimeout(timer);
      timer = setTimeout(() => {
        btn.removeAttribute('data-copied');
        label.textContent = 'Copy';
      }, 1800);
    });
  });

  /* ---------- Contact form: opens the visitor's email app ---------- */
  const form = $('[data-contact-form]');
  if (form) {
    const status = $('[data-form-status]', form);
    const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

    form.addEventListener('input', (e) => {
      if (e.target.matches('[aria-invalid="true"]')) e.target.removeAttribute('aria-invalid');
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const name = String(data.get('name') || '').trim();
      const email = String(data.get('email') || '').trim();
      const subject = String(data.get('subject') || '').trim();
      const message = String(data.get('message') || '').trim();

      const problems = [];
      const mark = (field, bad) => {
        const el = form.elements[field];
        if (bad) { el.setAttribute('aria-invalid', 'true'); problems.push(el); }
        else el.removeAttribute('aria-invalid');
      };
      mark('name', !name);
      mark('email', !emailOk(email));
      mark('message', !message);

      if (problems.length) {
        status.dataset.state = 'error';
        status.textContent = 'Please add your name, a valid email and a message.';
        problems[0].focus();
        return;
      }

      const body = `${message}\n\n${name}\n${email}`;
      const href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject || `Hello from ${name}`)}&body=${encodeURIComponent(body)}`;
      status.dataset.state = 'ok';
      status.textContent = `Your email app should open with the message ready. If it doesn't, write to ${EMAIL}.`;
      window.location.href = href;
    });
  }
})();
