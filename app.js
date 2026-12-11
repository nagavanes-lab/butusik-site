// Укажите вашу почту для получения заявок через FormSubmit (например: 'advokat@example.ru')
const CONTACT_EMAIL = 'etoje7up@yandex.ru';

document.addEventListener('DOMContentLoaded', () => {
  const header = document.getElementById('header');

  // Sticky header shadow on scroll
  const onScroll = () => {
    if (window.scrollY > 24) {
      header.classList.add('header--scrolled');
    } else {
      header.classList.remove('header--scrolled');
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Phone input strict formatting: +7-999-999-99-99
  const formatPhoneValue = (raw) => {
    let digits = raw.replace(/\D/g, '');
    if (digits.startsWith('8') || digits.startsWith('7')) {
      digits = digits.slice(1);
    }
    digits = digits.slice(0, 10);

    let result = '+7';
    if (digits.length > 0) result += '-' + digits.slice(0, 3);
    if (digits.length > 3) result += '-' + digits.slice(3, 6);
    if (digits.length > 6) result += '-' + digits.slice(6, 8);
    if (digits.length > 8) result += '-' + digits.slice(8, 10);
    return result;
  };

  document.querySelectorAll('input[type="tel"]').forEach((input) => {
    input.addEventListener('focus', () => {
      if (!input.value) {
        input.value = '+7-';
      }
    });

    input.addEventListener('input', () => {
      input.setCustomValidity('');
      input.value = formatPhoneValue(input.value);
    });

    input.addEventListener('blur', () => {
      if (input.value === '+7-' || input.value === '+7') {
        input.value = '';
      }
    });
  });

  // Modals
  const callbackModal = document.getElementById('callbackModal');
  const modalSubject = document.getElementById('modalSubject');
  const modalPhone = document.getElementById('modalPhone');
  const certModal = document.getElementById('certModal');
  const certModalTitle = document.getElementById('certModalTitle');
  const certModalDesc = document.getElementById('certModalDesc');

  const closeAllModals = () => {
    document.querySelectorAll('.modal.is-open').forEach((m) => m.classList.remove('is-open'));
  };

  document.querySelectorAll('[data-open-modal="callback"]').forEach((trigger) => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      closeAllModals();
      if (modalSubject) {
        modalSubject.value = trigger.dataset.subject || 'Юридическая консультация';
      }
      callbackModal.classList.add('is-open');
      setTimeout(() => modalPhone?.focus(), 60);
    });
  });

  // Floating Messenger Widget (MAX)
  const messengerFab = document.getElementById('messengerFab');
  const messengerMenu = document.getElementById('messengerMenu');

  if (messengerFab && messengerMenu) {
    messengerFab.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = messengerMenu.classList.toggle('is-open');
      messengerFab.setAttribute('aria-expanded', String(isOpen));
      messengerFab.classList.toggle('is-open', isOpen);
    });

    document.addEventListener('click', (e) => {
      if (!messengerMenu.contains(e.target) && !messengerFab.contains(e.target)) {
        messengerMenu.classList.remove('is-open');
        messengerFab.setAttribute('aria-expanded', 'false');
        messengerFab.classList.remove('is-open');
      }
    });
  }

  document.querySelectorAll('.cert-card').forEach((card) => {
    card.addEventListener('click', () => {
      closeAllModals();
      certModalTitle.textContent = card.dataset.certTitle || 'Пример сертификата';
      certModalDesc.textContent = card.dataset.certDesc || '';
      certModal.classList.add('is-open');
    });
  });

  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', closeAllModals);
  });

  document.querySelectorAll('.modal').forEach((modal) => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        closeAllModals();
      }
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAllModals();
    }
  });

  // Toast & Form Submission (Email via FormSubmit)
  const toast = document.getElementById('toast');
  const toastText = document.getElementById('toastText');
  let toastTimer = null;

  const showToast = (message) => {
    toastText.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('is-visible');
    }, 5000);
  };

  const phonePattern = /^\+7-\d{3}-\d{3}-\d{2}-\d{2}$/;

  const handleFormSubmit = (form, isModal) => {
    if (!form) return;
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const phoneInput = form.querySelector('input[type="tel"]');
      if (phoneInput && !phonePattern.test(phoneInput.value.trim())) {
        phoneInput.setCustomValidity('Укажите номер в формате +7-999-999-99-99');
        phoneInput.reportValidity();
        return;
      }

      const submitBtn = form.querySelector('button[type="submit"]');
      const originalBtnText = submitBtn ? submitBtn.textContent : '';
      const formData = new FormData(form);
      const name = (formData.get('name') || '').toString().trim();
      const phone = (formData.get('phone') || '').toString().trim();
      const subject = (formData.get('subject') || formData.get('category') || 'Заявка с сайта «Бутусик»').toString().trim();
      const message = (formData.get('message') || '').toString().trim();

      if (!CONTACT_EMAIL) {
        showToast('Почта получателя ещё не указана в настройках сайта (CONTACT_EMAIL).');
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Отправка...';
      }

      try {
        const res = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(CONTACT_EMAIL)}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            _subject: `Новая заявка: ${subject}`,
            Имя: name,
            Телефон: phone,
            Тема: subject,
            Сообщение: message || 'Не указано',
          }),
        });

        if (!res.ok) {
          throw new Error('Ошибка отправки');
        }

        form.reset();
        if (isModal) {
          closeAllModals();
        }
        showToast(
          name
            ? `${name}, ваша заявка отправлена! Мы свяжемся с вами в ближайшее время.`
            : 'Заявка отправлена на почту! Мы свяжемся с вами в ближайшее время.'
        );
      } catch (err) {
        showToast('Не удалось отправить заявку. Попробуйте ещё раз чуть позже.');
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalBtnText;
        }
      }
    });
  };

  handleFormSubmit(document.getElementById('inlineCallbackForm'), false);
  handleFormSubmit(document.getElementById('modalCallbackForm'), true);
});
