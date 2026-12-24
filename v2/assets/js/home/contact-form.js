(() => {
  const form = document.getElementById("contact-form");
  if (!form) return;
  const button = form.querySelector('.cform__submit');
  const label = form.querySelector('.cform__submit-label');
  const status = form.querySelector('.cform__status');
  const idleLabel = label.textContent;

  // The button animates through its states with classes (site.css, "Send
  // button"): .is-sending while EmailJS works, .is-sent for a moment after,
  // .is-error for a short shake. It stays disabled until it has settled.
  const SENT_HOLD = 3200;
  const flashSent = () => {
    button.classList.remove('is-sending');
    button.classList.add('is-sent');
    setTimeout(() => {
      button.classList.remove('is-sent');
      button.disabled = false;
    }, SENT_HOLD);
  };

  const setStatus = (text, kind) => {
    status.textContent = text;
    status.classList.toggle('is-success', kind === 'success');
    status.classList.toggle('is-error', kind === 'error');
  };

  // MARK: Validation — the form is novalidate, so these messages replace the
  // browser's own bubbles. Each rule returns an error message, or '' if fine.
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const MESSAGE_MIN = 10;
  const rules = {
    first_name: (v) => (v ? '' : 'Please enter your first name.'),
    email: (v) => {
      if (!v) return 'Please enter your email address.';
      if (!EMAIL_RE.test(v)) return 'That email does not look right. Check for a missing @ or a typo.';
      return '';
    },
    message: (v) => {
      if (!v) return 'Please tell us a bit about your project.';
      if (v.length < MESSAGE_MIN) return `A little more detail helps. Write at least ${MESSAGE_MIN} characters.`;
      return '';
    },
  };

  // Shows or clears one field's error; returns true when the field is valid.
  const validateField = (input) => {
    const message = rules[input.name](input.value.trim());
    const error = document.getElementById(input.getAttribute('aria-describedby'));
    input.closest('.cfield').classList.toggle('is-invalid', !!message);
    input.setAttribute('aria-invalid', message ? 'true' : 'false');
    error.textContent = message;
    return !message;
  };

  const fields = Object.keys(rules).map((name) => form.elements[name]);
  fields.forEach((input) => {
    // check when the visitor leaves a field they typed in, not while they
    // are still typing it the first time
    input.addEventListener('blur', () => {
      if (input.value.trim()) validateField(input);
    });
    // once a field shows an error, clear it as soon as the input is fixed
    input.addEventListener('input', () => {
      if (input.getAttribute('aria-invalid') !== 'true') return;
      validateField(input);
      // drop the "Please fix…" line once nothing is highlighted any more
      if (!form.querySelector('.cfield.is-invalid')) setStatus('', null);
    });
  });

  // the pricing buttons pre-select their size in the dropdown on the way down
  const sizeSelect = form.elements.project_size;
  document.querySelectorAll('[data-project-size]').forEach((btn) => {
    btn.addEventListener('click', () => { sizeSelect.value = btn.dataset.projectSize; });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const invalid = fields.filter((input) => !validateField(input));
    if (invalid.length) {
      setStatus(invalid.length === 1 ? 'Please fix the highlighted field.' : 'Please fix the highlighted fields.', 'error');
      invalid[0].focus();
      return;
    }

    const data = new FormData(form);
    // send the visible card names rather than the checkbox values
    const services = Array.from(form.querySelectorAll('input[name="service"]:checked'))
      .map((cb) => cb.closest('.cservice__card').querySelector('.cservice__name').textContent.trim());
    // send the visible option text rather than the value
    const size = form.elements.project_size;
    const projectSize = size.value ? size.selectedOptions[0].textContent.trim() : 'Not specified';
    const first = data.get('first_name').trim();
    const last = data.get('last_name').trim();

    button.disabled = true;
    button.classList.remove('is-error');
    button.classList.add('is-sending');
    setStatus('', null);

    const params = {
      first_name: first,
      last_name: last,
      name: [first, last].filter(Boolean).join(' '),
      company: data.get('company').trim() || '-',
      email: data.get('email').trim(),
      message: data.get('message').trim(),
      services: services.length ? services.join(', ') : 'Not specified',
      project_size: projectSize,
    };

    const lines = [
      params.message, '', params.name, params.email, params.company,
      'Services: ' + params.services, 'Project: ' + params.project_size
    ];
    const subject = encodeURIComponent('Project inquiry from ' + params.name);
    window.location.href = 'mailto:hello@fifthavenuemedia.in?subject=' + subject +
      '&body=' + encodeURIComponent(lines.join('\r\n'));
    setStatus('Review and send the draft in your email app, or email hello@fifthavenuemedia.in directly.', 'success');
    flashSent();
  });
})();
