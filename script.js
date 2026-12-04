(function () {
  'use strict';

  var root = document.documentElement;
  root.classList.add('js');

  /* меню */
  var burger = document.querySelector('.burger');
  var nav = document.getElementById('main-nav');

  function setMenu(open) {
    if (!burger || !nav) return;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    nav.classList.toggle('is-open', open);
  }

  if (burger && nav) {
    burger.addEventListener('click', function () {
      setMenu(burger.getAttribute('aria-expanded') !== 'true');
    });

    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        burger.focus();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth >= 1024) setMenu(false);
    });
  }

  /* появление блоков */
  var revealItems = document.querySelectorAll('.reveal');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if ('IntersectionObserver' in window && !reduceMotion) {
    var revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    revealItems.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealItems.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* галерея */
  var strip = document.getElementById('gallery-strip');
  var prevBtn = document.getElementById('gallery-prev');
  var nextBtn = document.getElementById('gallery-next');
  var counter = document.getElementById('gallery-count');

  if (strip && prevBtn && nextBtn) {
    var shots = strip.querySelectorAll('.shot');
    var total = shots.length;

    function pad(n) { return n < 10 ? '0' + n : String(n); }

    function currentIndex() {
      var left = strip.getBoundingClientRect().left;
      var best = 0;
      var bestDist = Infinity;
      shots.forEach(function (shot, i) {
        var dist = Math.abs(shot.getBoundingClientRect().left - left - parseFloat(getComputedStyle(strip).paddingLeft || '0'));
        if (dist < bestDist) { bestDist = dist; best = i; }
      });
      if (strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 4) best = total - 1;
      return best;
    }

    function updateCounter() {
      var i = currentIndex();
      if (counter) counter.textContent = pad(i + 1) + ' / ' + pad(total);
      prevBtn.disabled = i === 0;
      nextBtn.disabled = i === total - 1;
      prevBtn.style.opacity = i === 0 ? '0.4' : '1';
      nextBtn.style.opacity = i === total - 1 ? '0.4' : '1';
    }

    function step(dir) {
      var shot = shots[0];
      var gap = parseFloat(getComputedStyle(strip).columnGap || getComputedStyle(strip).gap || '16') || 16;
      var amount = (shot ? shot.getBoundingClientRect().width : strip.clientWidth * 0.8) + gap;
      strip.scrollBy({ left: dir * amount, behavior: reduceMotion ? 'auto' : 'smooth' });
    }

    prevBtn.addEventListener('click', function () { step(-1); });
    nextBtn.addEventListener('click', function () { step(1); });

    var ticking = false;
    strip.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        updateCounter();
        ticking = false;
      });
    }, { passive: true });

    window.addEventListener('resize', updateCounter);
    updateCounter();
  }

  /* вопросы */
  var faqButtons = document.querySelectorAll('.faq-q');

  faqButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var expanded = btn.getAttribute('aria-expanded') === 'true';
      var panel = document.getElementById(btn.getAttribute('aria-controls'));
      btn.setAttribute('aria-expanded', expanded ? 'false' : 'true');
      if (panel) panel.hidden = expanded;
    });
  });

  /* форма заявки */
  var form = document.getElementById('lead-form');
  var status = document.getElementById('form-status');
  var tgLink = document.getElementById('tg-link');
  var EMAIL = 'info-evroparts@ya.ru';

  function setError(input, errorId, message) {
    var box = document.getElementById(errorId);
    if (box) box.textContent = message;
    if (message) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
  }

  function collect() {
    return {
      name: form.elements.name.value.trim(),
      phone: form.elements.phone.value.trim(),
      car: form.elements.car.value.trim(),
      problem: form.elements.problem.value.trim()
    };
  }

  function buildText(data) {
    var lines = ['Заявка на ремонт с сайта Европартс', ''];
    lines.push('Имя: ' + (data.name || 'не указано'));
    lines.push('Телефон: ' + (data.phone || 'не указан'));
    if (data.car) lines.push('Автомобиль: ' + data.car);
    if (data.problem) lines.push('Что случилось: ' + data.problem);
    return lines.join('\n');
  }

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var data = collect();
      var digits = data.phone.replace(/\D/g, '');
      var ok = true;

      if (data.name.length < 2) {
        setError(form.elements.name, 'err-name', 'Укажите имя, минимум 2 буквы');
        ok = false;
      } else {
        setError(form.elements.name, 'err-name', '');
      }

      if (digits.length < 10) {
        setError(form.elements.phone, 'err-phone', 'Введите телефон полностью, не меньше 10 цифр');
        ok = false;
      } else {
        setError(form.elements.phone, 'err-phone', '');
      }

      if (!ok) {
        status.textContent = '';
        var firstBad = form.querySelector('[aria-invalid="true"]');
        if (firstBad) firstBad.focus();
        return;
      }

      var subject = 'Заявка на ремонт: ' + data.name;
      var href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(buildText(data));
      status.textContent = 'Открываем почтовую программу с готовым письмом. Если она не открылась, позвоните: +7 982 286-51-03.';
      window.location.href = href;
    });

    form.addEventListener('input', function (e) {
      var t = e.target;
      if (t && t.getAttribute('aria-invalid') === 'true') {
        t.removeAttribute('aria-invalid');
        var box = document.getElementById(t.id === 'f-name' ? 'err-name' : 'err-phone');
        if (box) box.textContent = '';
      }
    });

    if (tgLink) {
      tgLink.addEventListener('click', function () {
        var data = collect();
        if (data.name || data.phone || data.car || data.problem) {
          var text = buildText(data);
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(function () {
              status.textContent = 'Текст заявки скопирован. Вставьте его в чат Telegram.';
            }, function () {});
          }
        }
      });
    }
  }
})();
