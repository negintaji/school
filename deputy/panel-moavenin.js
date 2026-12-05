/* منطق تعاملی پنل معاونین SchoolHub */
(() => {
  'use strict';

  const root = document.documentElement;
  const themeButton = document.getElementById('themeToggle');
  const themeKey = 'schoolhub-deputy-theme';

  // تغییر پوسته و نگهداری انتخاب کاربر
  function applyTheme(theme) {
    const isDark = theme === 'dark';
    root.dataset.theme = isDark ? 'dark' : 'light';
    if (themeButton) {
      themeButton.setAttribute('aria-pressed', String(isDark));
      themeButton.setAttribute('aria-label', isDark ? 'فعال‌کردن حالت روز' : 'فعال‌کردن حالت شب');
      themeButton.innerHTML = isDark
        ? '<span aria-hidden="true">☀</span><b>حالت روز</b>'
        : '<span aria-hidden="true">☾</span><b>حالت شب</b>';
    }
  }

  let savedTheme = 'light';
  try { savedTheme = localStorage.getItem(themeKey) || 'light'; } catch (_) {}
  applyTheme(savedTheme === 'dark' ? 'dark' : 'light');

  themeButton?.addEventListener('click', () => {
    const nextTheme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(nextTheme);
    try { localStorage.setItem(themeKey, nextTheme); } catch (_) {}
  });

  // جابه‌جایی بین بخش‌ها بدون وابستگی به :target و :has در CSS
  const sections = [...document.querySelectorAll('main.page .sec')];
  const navLinks = [...document.querySelectorAll('.nav a[href^="#"]')];

  function activateSection(hash, updateHistory = false) {
    const requestedId = (hash || '').replace(/^#/, '');
    const target = sections.find(section => section.id === requestedId)
      || sections.find(section => section.id === 'dash');
    if (!target) return;

    sections.forEach(section => {
      const active = section === target;
      section.classList.toggle('is-active', active);
      section.setAttribute('aria-hidden', String(!active));
    });
    navLinks.forEach(link => {
      const active = link.hash === `#${target.id}`;
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });

    if (updateHistory && window.location.hash !== `#${target.id}`) {
      window.history.pushState(null, '', `#${target.id}`);
    }
  }

  navLinks.forEach(link => link.addEventListener('click', event => {
    event.preventDefault();
    activateSection(link.hash, true);
  }));
  window.addEventListener('hashchange', () => activateSection(window.location.hash));
  window.addEventListener('popstate', () => activateSection(window.location.hash));
  if (sections.length) activateSection(window.location.hash || '#dash');

  // فیلترهای فهرست دانش‌آموزان؛ رفتار دو فیلتر هم‌زمان حفظ شده است
  const absentFilter = document.getElementById('f-abs');
  const caseFilter = document.getElementById('f-case');
  const students = [...document.querySelectorAll('.b-stu .stu')];
  function filterStudents() {
    students.forEach(student => {
      const show = (!absentFilter?.checked || student.classList.contains('abs'))
        && (!caseFilter?.checked || student.classList.contains('case'));
      student.hidden = !show;
      student.setAttribute('aria-hidden', String(!show));
    });
  }
  absentFilter?.addEventListener('change', filterStudents);
  caseFilter?.addEventListener('change', filterStudents);
  if (students.length) filterStudents();

  // اعتبارسنجی فرم ورود با JavaScript؛ کد نمایشی ۱۲۳۴۵ یا 12345 است
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    const codeInput = document.getElementById('code');
    const gate = document.querySelector('.gate');
    const error = document.getElementById('loginError');
    const toEnglishDigits = value => value.replace(/[۰-۹]/g, digit => '۰۱۲۳۴۵۶۷۸۹'.indexOf(digit));

    loginForm.addEventListener('submit', event => {
      event.preventDefault();
      const code = toEnglishDigits((codeInput?.value || '').trim());
      const valid = code === '12345';
      gate?.classList.toggle('has-error', !valid);
      codeInput?.setAttribute('aria-invalid', String(!valid));
      if (error) error.textContent = valid
        ? '' : 'کد پرسنلی نادرست است. دوباره بررسی کنید.';
      if (valid) window.location.href = `d_dashboard.html?code=${encodeURIComponent(code)}`;
      else codeInput?.focus();
    });
    codeInput?.addEventListener('input', () => {
      gate?.classList.remove('has-error');
      codeInput.removeAttribute('aria-invalid');
    });
  }
})();
