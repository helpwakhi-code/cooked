import { escapeHtml } from './templates';

interface EnquiryResponse {
  ok?: boolean;
  reference?: string;
  error?: string;
  fields?: Record<string, string>;
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function getField(form: HTMLFormElement, name: string) {
  return form.elements.namedItem(name) as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null;
}

function setError(form: HTMLFormElement, name: string, message: string) {
  const field = getField(form, name);
  const output = form.querySelector<HTMLElement>(`[data-error-for="${name}"]`);
  if (field) field.setAttribute('aria-invalid', message ? 'true' : 'false');
  if (output) output.textContent = message;
}

function clearErrors(form: HTMLFormElement) {
  ['fullName', 'email', 'phone', 'service', 'message'].forEach((name) =>
    setError(form, name, ''),
  );
  const status = form.querySelector<HTMLElement>('[data-form-status]');
  if (status) status.textContent = '';
}

function showSuccess(form: HTMLFormElement, reference: string) {
  const success = document.createElement('div');
  success.className = 'form-success';
  success.tabIndex = -1;
  success.innerHTML = `
    <img class="form-success__mark" src="/brand/mark.svg" alt="" width="34" height="34" />
    <p class="form-success__eyebrow">Demo complete</p>
    <h3>You’re all set.</h3>
    <p>Thanks for exploring the Aris demo. If this were a real service, your enquiry details would be sent to your device. This demo records enquiries for demonstration only and does not send device notifications.</p>
    <span class="form-success__ref">REFERENCE · ${escapeHtml(reference)}</span>
    <div><button class="button-quiet" type="button">Submit another enquiry</button></div>
  `;
  form.insertAdjacentElement('afterend', success);
  form.hidden = true;
  const reset = success.querySelector<HTMLButtonElement>('button');
  reset?.addEventListener('click', () => {
    success.remove();
    form.hidden = false;
    form.reset();
    clearErrors(form);
    form.querySelector<HTMLInputElement>('input[name="fullName"]')?.focus();
  });
  success.focus({ preventScroll: false });
  success.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}

async function submitForm(form: HTMLFormElement) {
  const data = new FormData(form);
  const payload = {
    fullName: String(data.get('fullName') ?? '').trim(),
    email: String(data.get('email') ?? '').trim(),
    phone: String(data.get('phone') ?? '').trim(),
    service: String(data.get('service') ?? '').trim(),
    message: String(data.get('message') ?? '').trim(),
    website: String(data.get('website') ?? ''),
    sourcePage: form.dataset.source ?? 'cinematic',
  };

  const errors: Record<string, string> = {};
  if (payload.fullName.length < 2) errors.fullName = 'Please enter your full name.';
  if (!emailPattern.test(payload.email)) errors.email = 'Please enter a valid email address.';
  if (payload.phone.replace(/[^\d+()\s.-]/g, '').length < 6) {
    errors.phone = 'Please enter a contact phone number.';
  }
  if (!payload.service) errors.service = 'Please select a service category.';
  if (payload.message.length < 10) {
    errors.message = 'Please describe your enquiry in at least 10 characters.';
  }

  clearErrors(form);
  if (Object.keys(errors).length > 0) {
    const order = ['fullName', 'email', 'phone', 'service', 'message'];
    order.forEach((name) => {
      if (errors[name]) setError(form, name, errors[name]);
    });
    const first = order.find((name) => errors[name]);
    if (first) getField(form, first)?.focus();
    return;
  }

  const button = form.querySelector<HTMLButtonElement>('button[type="submit"]');
  const status = form.querySelector<HTMLElement>('[data-form-status]');
  if (button) {
    button.disabled = true;
    button.dataset.originalLabel = button.innerHTML;
    button.innerHTML = '<span>Recording enquiry…</span>';
  }
  if (status) status.textContent = '';

  try {
    const response = await fetch('/api/enquiries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    let result: EnquiryResponse = {};
    try {
      result = (await response.json()) as EnquiryResponse;
    } catch {
      result = {};
    }

    if (!response.ok) {
      if (result.fields) {
        Object.entries(result.fields).forEach(([name, message]) =>
          setError(form, name, message),
        );
        const first = ['fullName', 'email', 'phone', 'service', 'message'].find(
          (name) => result.fields?.[name],
        );
        if (first) getField(form, first)?.focus();
      }
      throw new Error(result.error || 'Your enquiry could not be recorded. Please try again.');
    }

    showSuccess(form, result.reference ?? 'AR-RECEIVED');
  } catch (error) {
    if (status) {
      status.textContent =
        error instanceof TypeError
          ? 'The enquiry service could not be reached. Please check your connection and try again.'
          : error instanceof Error
            ? error.message
            : 'Your enquiry could not be recorded. Please try again.';
    }
  } finally {
    if (button) {
      button.disabled = false;
      button.innerHTML = button.dataset.originalLabel ?? '<span>Submit enquiry</span>';
    }
  }
}

export function initEnquiryForms() {
  document.querySelectorAll<HTMLFormElement>('[data-enquiry-form]').forEach((form) => {
    if (form.dataset.enhanced === 'true') return;
    form.dataset.enhanced = 'true';
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      void submitForm(form);
    });
    form.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(
      'input:not([name="website"]), select, textarea',
    ).forEach((field) => {
      const clear = () => {
        setError(form, field.name, '');
        const status = form.querySelector<HTMLElement>('[data-form-status]');
        if (status) status.textContent = '';
      };
      field.addEventListener('input', clear);
      field.addEventListener('change', clear);
    });
  });
}
