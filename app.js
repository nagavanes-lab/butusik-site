const EMAILJS_SERVICE_ID = 'service_v4v94nm';
const EMAILJS_TEMPLATE_ID = 'template_9ti6sie';
const EMAILJS_PUBLIC_KEY = '7r5iLBaeBNi_S7H3w';

document.addEventListener('DOMContentLoaded', () => {
  if (typeof emailjs !== 'undefined') {
    emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });
  }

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

  const selectModalSubject = (value) => {
    if (!modalSubject) return;
    const desired = value || 'Юридическая консультация';
    const hasOption = Array.from(modalSubject.options).some((opt) => opt.value === desired);
    if (!hasOption) {
      const opt = new Option(desired, desired);
      modalSubject.add(opt);
    }
    modalSubject.value = desired;
  };

  document.querySelectorAll('[data-open-modal="callback"]').forEach((trigger) => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      closeAllModals();
      selectModalSubject(trigger.dataset.subject);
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

  // Centered Success / Status Modal
  const successModal = document.getElementById('successModal');
  const successModalTitle = document.getElementById('successModalTitle');
  const successModalText = document.getElementById('successModalText');

  const showStatusModal = (title, message) => {
    closeAllModals();
    if (successModalTitle) successModalTitle.textContent = title;
    if (successModalText) successModalText.textContent = message;
    if (successModal) {
      successModal.classList.add('is-open');
    }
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
      const rawData = new FormData(form);
      const name = (rawData.get('name') || '').toString().trim();
      const phone = (rawData.get('phone') || '').toString().trim();
      const subject = (rawData.get('subject') || rawData.get('category') || 'Юридическая консультация').toString().trim();
      const message = (rawData.get('message') || '').toString().trim();

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Отправка...';
      }

      try {
        if (typeof emailjs === 'undefined') {
          throw new Error('EmailJS SDK не загружен');
        }

        const sendPromise = emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
          topic: subject,
          name,
          phone,
          message: message || 'Не указано',
        });

        const timeoutPromise = new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Таймаут отправки')), 12000)
        );

        await Promise.race([sendPromise, timeoutPromise]);

        form.reset();
        if (isModal) closeAllModals();
        showStatusModal(
          'Обращение отправлено',
          name
            ? `${name}, ваша заявка успешно отправлена! Профильный адвокат свяжется с вами в ближайшее время.`
            : 'Ваше обращение успешно отправлено! Профильный адвокат свяжется с вами в ближайшее время.'
        );
      } catch (err) {
        showStatusModal(
          'Не удалось отправить',
          'Не удалось отправить заявку. Проверьте подключение к интернету или напишите нам в мессенджер MAX.'
        );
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
