const FORM_ENDPOINT_URL = 'https://api.lz12.ru/send.php';

document.addEventListener('DOMContentLoaded', () => {
  const header = document.getElementById('header');
  const mainNav = document.getElementById('mainNav');
  const headerActions = header ? header.querySelector('.header__actions') : null;

  // Mobile Burger Menu (injected cleanly across all pages)
  if (header && mainNav && headerActions && !header.querySelector('.nav-toggle')) {
    const toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.className = 'nav-toggle';
    toggleBtn.setAttribute('aria-label', 'Открыть меню');
    toggleBtn.setAttribute('aria-expanded', 'false');
    toggleBtn.setAttribute('aria-controls', 'mainNav');
    toggleBtn.innerHTML =
      '<span class="nav-toggle__bar"></span><span class="nav-toggle__bar"></span><span class="nav-toggle__bar"></span>';
    headerActions.appendChild(toggleBtn);

    const closeMobileMenu = () => {
      mainNav.classList.remove('is-open');
      toggleBtn.classList.remove('is-open');
      toggleBtn.setAttribute('aria-expanded', 'false');
      toggleBtn.setAttribute('aria-label', 'Открыть меню');
    };

    toggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = !mainNav.classList.contains('is-open');
      mainNav.classList.toggle('is-open', willOpen);
      toggleBtn.classList.toggle('is-open', willOpen);
      toggleBtn.setAttribute('aria-expanded', String(willOpen));
      toggleBtn.setAttribute('aria-label', willOpen ? 'Закрыть меню' : 'Открыть меню');
    });

    mainNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMobileMenu);
    });

    document.addEventListener('click', (e) => {
      if (mainNav.classList.contains('is-open') && !header.contains(e.target)) {
        closeMobileMenu();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mainNav.classList.contains('is-open')) {
        closeMobileMenu();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 820 && mainNav.classList.contains('is-open')) {
        closeMobileMenu();
      }
    });
  }

  // Mobile-friendly card labels for official fee rate tables (/services/)
  document.querySelectorAll('.rates-document table').forEach((table) => {
    const rows = Array.from(table.querySelectorAll('tr'));
    if (rows.length < 2) return;
    const headerCells = Array.from(rows[0].querySelectorAll('th, td')).map((cell) =>
      cell.textContent.replace(/\s+/g, ' ').trim()
    );
    const colCount = headerCells.length;
    if (colCount < 2) return;

    rows.slice(1).forEach((row) => {
      const cells = Array.from(row.querySelectorAll('td, th'));
      cells.forEach((cell, idx) => {
        if (idx === 0) {
          cell.classList.add('rates-cell--desc');
        } else {
          cell.classList.add('rates-cell--price');
          const rawLabel = headerCells[idx] || '';
          if (rawLabel && rawLabel.toLowerCase() !== 'руб.' && rawLabel.toLowerCase() !== 'рублей') {
            cell.setAttribute('data-label', rawLabel);
          } else {
            cell.setAttribute('data-label', 'Стоимость, руб.');
          }
        }
      });
    });
  });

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

  document.querySelectorAll('input[name="consent"]').forEach((cb) => {
    cb.addEventListener('change', () => {
      cb.setCustomValidity('');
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
  const MAX_TOTAL_BYTES = 10 * 1024 * 1024;
  let selectedFiles = [];

  const fileInput = document.getElementById('modalFiles');
  const fileListEl = document.getElementById('fileList');
  const fileDropZone = document.getElementById('fileDropZone');

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return `${bytes} Б`;
    if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} КБ`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} МБ`;
  };

  const renderFileList = () => {
    if (!fileListEl) return;
    fileListEl.innerHTML = '';
    selectedFiles.forEach((file, idx) => {
      const chip = document.createElement('span');
      chip.className = 'file-chip';

      const nameSpan = document.createElement('span');
      nameSpan.className = 'file-chip__name';
      nameSpan.textContent = `${file.name} (${formatFileSize(file.size)})`;

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'file-chip__remove';
      removeBtn.setAttribute('aria-label', `Удалить ${file.name}`);
      removeBtn.textContent = '×';
      removeBtn.addEventListener('click', () => {
        selectedFiles.splice(idx, 1);
        renderFileList();
      });

      chip.appendChild(nameSpan);
      chip.appendChild(removeBtn);
      fileListEl.appendChild(chip);
    });
  };

  const addFiles = (files) => {
    const incoming = Array.from(files || []);
    if (!incoming.length) return;
    const next = [...selectedFiles];
    for (const f of incoming) {
      if (!next.some((item) => item.name === f.name && item.size === f.size)) {
        next.push(f);
      }
    }
    const totalBytes = next.reduce((sum, f) => sum + f.size, 0);
    if (totalBytes > MAX_TOTAL_BYTES) {
      showStatusModal(
        'Слишком большой размер',
        'Суммарный размер прикреплённых файлов не должен превышать 10 МБ.'
      );
      return;
    }
    selectedFiles = next;
    renderFileList();
  };

  if (fileInput) {
    fileInput.addEventListener('change', () => {
      addFiles(fileInput.files);
      fileInput.value = '';
    });
  }

  if (fileDropZone) {
    ['dragenter', 'dragover'].forEach((evt) => {
      fileDropZone.addEventListener(evt, (e) => {
        e.preventDefault();
        fileDropZone.classList.add('is-dragover');
      });
    });
    ['dragleave', 'drop'].forEach((evt) => {
      fileDropZone.addEventListener(evt, (e) => {
        e.preventDefault();
        fileDropZone.classList.remove('is-dragover');
      });
    });
    fileDropZone.addEventListener('drop', (e) => {
      addFiles(e.dataTransfer?.files);
    });
  }

  const readFileAsBase64 = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = (reader.result || '').toString();
        const base64 = result.includes(',') ? result.split(',')[1] : result;
        resolve({
          name: file.name,
          type: file.type || 'application/octet-stream',
          data: base64,
        });
      };
      reader.onerror = () => reject(new Error(`Не удалось прочитать файл ${file.name}`));
      reader.readAsDataURL(file);
    });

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

      const consentInput = form.querySelector('input[name="consent"]');
      if (consentInput && !consentInput.checked) {
        consentInput.setCustomValidity('Необходимо дать согласие на обработку персональных данных (152-ФЗ)');
        consentInput.reportValidity();
        return;
      }
      if (consentInput) {
        consentInput.setCustomValidity('');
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
        submitBtn.textContent = selectedFiles.length ? 'Загрузка файлов...' : 'Отправка...';
      }

      const controller = new AbortController();
      const timeoutMs = selectedFiles.length ? 25000 : 12000;
      const timer = setTimeout(() => controller.abort(), timeoutMs);

      try {
        const payload = new URLSearchParams();
        payload.append('topic', subject);
        payload.append('name', name);
        payload.append('phone', phone);
        payload.append('message', message || 'Не указано');

        if (isModal && selectedFiles.length > 0) {
          const encodedFiles = await Promise.all(selectedFiles.map(readFileAsBase64));
          payload.append('files', JSON.stringify(encodedFiles));
        }

        const res = await fetch(FORM_ENDPOINT_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
          },
          body: payload.toString(),
          signal: controller.signal,
        });
        const data = await res.json();

        if (!res.ok || !data.success) {
          throw new Error(data.error || 'Ошибка отправки');
        }

        form.reset();
        if (isModal) {
          selectedFiles = [];
          renderFileList();
          closeAllModals();
        }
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
        clearTimeout(timer);
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalBtnText;
        }
      }
    });
  };

  handleFormSubmit(document.getElementById('inlineCallbackForm'), false);
  handleFormSubmit(document.getElementById('modalCallbackForm'), true);

  // Fullscreen Photo Lightbox
  const zoomableImages = document.querySelectorAll('.team-card__photo img');
  if (zoomableImages.length > 0) {
    const lightbox = document.createElement('div');
    lightbox.className = 'lightbox';
    lightbox.id = 'photoLightbox';
    lightbox.setAttribute('role', 'dialog');
    lightbox.setAttribute('aria-modal', 'true');
    lightbox.innerHTML = `
      <button type="button" class="lightbox__close" aria-label="Закрыть фото">✕</button>
      <img class="lightbox__img" src="" alt="" />
      <div class="lightbox__caption"></div>
    `;
    document.body.appendChild(lightbox);

    const lbImg = lightbox.querySelector('.lightbox__img');
    const lbCaption = lightbox.querySelector('.lightbox__caption');
    const lbClose = lightbox.querySelector('.lightbox__close');

    const closeLightbox = () => {
      lightbox.classList.remove('is-open');
      document.body.style.overflow = '';
    };

    zoomableImages.forEach((img) => {
      img.addEventListener('click', () => {
        lbImg.src = img.currentSrc || img.src;
        lbImg.alt = img.alt || '';
        lbCaption.textContent = img.alt || '';
        lightbox.classList.add('is-open');
        document.body.style.overflow = 'hidden';
      });
    });

    lbClose.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && lightbox.classList.contains('is-open')) {
        closeLightbox();
      }
    });
  }
});
