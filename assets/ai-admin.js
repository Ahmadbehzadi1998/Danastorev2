(function () {
  'use strict';
  const status = document.getElementById('status');
  const prompt = document.getElementById('prompt');
  const run = document.getElementById('run');
  const copy = document.getElementById('copy');
  const result = document.getElementById('result');
  let mode = 'marketing';
  let latest = '';

  async function checkSession() {
    try {
      const response = await fetch('/api/admin/session', { credentials: 'same-origin', cache: 'no-store' });
      const data = await response.json();
      if (!response.ok || !data.authenticated) {
        window.location.replace('/admin.html');
        return;
      }
      const capabilityResponse = await fetch('/api/ai/status', { credentials: 'same-origin', cache: 'no-store' });
      const capability = await capabilityResponse.json();
      if (!capabilityResponse.ok || capability.adminAssistant !== 'nvidia_nim') {
        run.disabled = true;
        status.textContent = 'اتصال مدل هوش مصنوعی مدیر هنوز در Vercel پیکربندی نشده است. راهنمای OPERATIONS-SETUP.md را ببینید؛ بخش راهنمای کاتالوگ مشتری فعال است.';
      }
    } catch {
      status.textContent = 'بررسی نشست یا وضعیت سرویس انجام نشد؛ دوباره صفحه را باز کنید.';
    }
  }
  checkSession();

  document.querySelectorAll('[data-mode]').forEach(function (button) {
    button.addEventListener('click', function () {
      mode = button.dataset.mode;
      document.querySelectorAll('[data-mode]').forEach(function (item) {
        item.setAttribute('aria-pressed', item === button ? 'true' : 'false');
      });
      status.textContent = '';
    });
  });

  run.addEventListener('click', async function () {
    const text = prompt.value.trim();
    if (text.length < 4 || run.disabled) {
      status.textContent = 'درخواست را کامل وارد کنید.';
      return;
    }
    run.disabled = true;
    copy.disabled = true;
    result.classList.remove('visible');
    status.textContent = 'در حال تولید پاسخ...';
    try {
      const response = await fetch('/api/ai/admin', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode, prompt: text })
      });
      const data = await response.json();
      if (!response.ok || !data.ok || typeof data.answer !== 'string') {
        const errors = {
          admin_auth_required: 'نشست مدیر معتبر نیست. دوباره وارد شوید.',
          ai_not_configured: 'اتصال NVIDIA NIM پیکربندی نشده است. متغیرهای محیطی را در Vercel تنظیم کنید.',
          too_many_requests: 'تعداد درخواست‌ها زیاد است. چند دقیقه دیگر دوباره تلاش کنید.',
          ai_temporarily_busy: 'سرویس هوشمند موقتاً مشغول است.',
          ai_timeout: 'زمان پاسخ‌گویی تمام شد. دوباره تلاش کنید.'
        };
        throw new Error(errors[data.error] || 'تولید پاسخ انجام نشد.');
      }
      latest = data.answer;
      result.textContent = latest;
      result.classList.add('visible');
      copy.disabled = false;
      status.textContent = 'پیش‌نویس آماده شد؛ قبل از انتشار بررسی کنید.';
    } catch (error) {
      status.textContent = error.message || 'ارتباط با سرویس برقرار نشد.';
    } finally {
      run.disabled = false;
    }
  });

  copy.addEventListener('click', async function () {
    if (!latest) return;
    try {
      await navigator.clipboard.writeText(latest);
      status.textContent = 'خروجی کپی شد.';
    } catch {
      window.prompt('متن را کپی کنید:', latest);
    }
  });
}());
