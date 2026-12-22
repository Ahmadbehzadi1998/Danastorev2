(function () {
  'use strict';
  if (document.getElementById('dana-ai-launcher')) return;

  const style = document.createElement('style');
  style.textContent = [
    '#dana-ai-launcher{position:fixed;right:20px;bottom:20px;z-index:20;border:1px solid #b98b4c;border-radius:999px;background:#24160f;color:#fffaf2;padding:13px 18px;font:700 13px Vazirmatn,Tahoma,sans-serif;box-shadow:0 8px 28px #24160f33;cursor:pointer}',
    '#dana-ai-panel{position:fixed;right:16px;bottom:82px;z-index:21;width:min(390px,calc(100vw - 24px));height:min(570px,calc(100dvh - 110px));display:flex;flex-direction:column;background:#fffaf2;border:1px solid #e9ddcc;border-radius:20px;box-shadow:0 18px 55px #24160f30;overflow:hidden;color:#24160f;font:14px Vazirmatn,Tahoma,sans-serif}',
    '#dana-ai-panel[hidden]{display:none}#dana-ai-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:14px 16px;background:#24160f;color:#fff1dc}#dana-ai-head strong{font-size:14px}#dana-ai-head small{display:block;font-size:10px;color:#d9bd91;margin-top:3px}#dana-ai-close{border:1px solid #8c7159;background:transparent;color:#fff;border-radius:9px;padding:6px 10px;cursor:pointer}',
    '#dana-ai-messages{flex:1;overflow:auto;padding:14px;display:flex;flex-direction:column;gap:10px}#dana-ai-messages .dana-ai-msg{max-width:90%;padding:10px 12px;border-radius:13px;white-space:pre-wrap;line-height:1.9;overflow-wrap:anywhere;font-size:12px}#dana-ai-messages .assistant{align-self:flex-start;background:#f0e4d2}#dana-ai-messages .user{align-self:flex-end;background:#382317;color:#fffaf2}',
    '#dana-ai-form{border-top:1px solid #e9ddcc;padding:12px;display:flex;gap:8px}#dana-ai-input{min-width:0;flex:1;border:1px solid #e9ddcc;border-radius:12px;padding:11px;background:#fff;font:12px Vazirmatn,Tahoma,sans-serif;outline:none}#dana-ai-input:focus{border-color:#c69a58}#dana-ai-send{border:0;border-radius:12px;background:#23764e;color:#fff;padding:0 14px;font:700 12px Vazirmatn,Tahoma,sans-serif;cursor:pointer}#dana-ai-send:disabled{opacity:.55;cursor:wait}#dana-ai-status{min-height:18px;padding:0 14px 8px;color:#8b7764;font-size:10px}',
    '@media(max-width:480px){#dana-ai-launcher{right:12px;bottom:calc(78px + env(safe-area-inset-bottom));padding:11px 14px;font-size:12px}#dana-ai-panel{right:8px;bottom:calc(132px + env(safe-area-inset-bottom));width:calc(100vw - 16px);height:min(570px,calc(100dvh - 82px))}}'
  ].join('');
  document.head.appendChild(style);

  const launcher = document.createElement('button');
  launcher.id = 'dana-ai-launcher';
  launcher.type = 'button';
  launcher.textContent = '☕ مشاورهٔ هوشمند';
  launcher.setAttribute('aria-expanded', 'false');
  launcher.setAttribute('aria-controls', 'dana-ai-panel');

  const panel = document.createElement('section');
  panel.id = 'dana-ai-panel';
  panel.hidden = true;
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-modal', 'false');
  panel.setAttribute('aria-label', 'دستیار هوشمند DANA STORE');

  const header = document.createElement('header');
  header.id = 'dana-ai-head';
  const titleWrap = document.createElement('div');
  const title = document.createElement('strong');
  title.textContent = 'دستیار هوشمند DANA STORE';
  const subtitle = document.createElement('small');
  subtitle.textContent = 'راهنمای انتخاب قهوه و ثبت سفارش';
  titleWrap.append(title, subtitle);
  const close = document.createElement('button');
  close.id = 'dana-ai-close';
  close.type = 'button';
  close.textContent = 'بستن';
  header.append(titleWrap, close);

  const messages = document.createElement('div');
  messages.id = 'dana-ai-messages';
  const welcome = document.createElement('div');
  welcome.className = 'dana-ai-msg assistant';
  welcome.textContent = 'سلام! برای انتخاب قهوهٔ مناسب یا روش سفارش راهنمایی‌تان می‌کنم. قیمت و موجودی باید توسط فروشگاه تأیید شود.';
  messages.appendChild(welcome);

  const status = document.createElement('div');
  status.id = 'dana-ai-status';
  status.setAttribute('aria-live', 'polite');

  const form = document.createElement('form');
  form.id = 'dana-ai-form';
  const input = document.createElement('input');
  input.id = 'dana-ai-input';
  input.type = 'text';
  input.maxLength = 1600;
  input.autocomplete = 'off';
  input.placeholder = 'مثلاً قهوهٔ ملایم می‌خواهم...';
  input.setAttribute('aria-label', 'پیام شما');
  const submit = document.createElement('button');
  submit.id = 'dana-ai-send';
  submit.type = 'submit';
  submit.textContent = 'ارسال';
  form.append(input, submit);
  panel.append(header, messages, status, form);
  document.body.append(launcher, panel);

  const history = [];
  function addMessage(role, text) {
    const node = document.createElement('div');
    node.className = 'dana-ai-msg ' + role;
    node.textContent = text;
    messages.appendChild(node);
    messages.scrollTop = messages.scrollHeight;
  }
  let previousFocus = null;
  function setOpen(open) {
    if (open) {
      previousFocus = document.activeElement;
      panel.hidden = false;
      launcher.setAttribute('aria-expanded', 'true');
      input.focus();
    } else {
      panel.hidden = true;
      launcher.setAttribute('aria-expanded', 'false');
      if (previousFocus && typeof previousFocus.focus === 'function') previousFocus.focus();
      else launcher.focus();
    }
  }
  launcher.addEventListener('click', function () { setOpen(panel.hidden); });
  close.addEventListener('click', function () { setOpen(false); });
  document.addEventListener('keydown', function (event) {
    if (panel.hidden) return;
    if (event.key === 'Escape') { setOpen(false); return; }
    if (event.key === 'Tab') {
      const focusable = Array.from(panel.querySelectorAll('button:not([disabled]),input:not([disabled]),a[href],[tabindex]:not([tabindex="-1"])'));
      if (!focusable.length) { event.preventDefault(); return; }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });

  form.addEventListener('submit', async function (event) {
    event.preventDefault();
    const message = input.value.trim();
    if (!message || submit.disabled) return;
    const previousHistory = history.slice(-8);
    addMessage('user', message);
    history.push({ role: 'user', content: message });
    input.value = '';
    submit.disabled = true;
    status.textContent = 'در حال آماده‌سازی پاسخ...';
    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, history: previousHistory })
      });
      const data = await response.json();
      if (!response.ok || !data.ok || typeof data.answer !== 'string') {
        const messagesByError = {
          ai_not_configured: 'دستیار هوشمند هنوز به مدل AI متصل نشده است. لطفاً با واتساپ فروشگاه تماس بگیرید.',
          too_many_requests: 'تعداد درخواست‌ها زیاد است. چند دقیقهٔ دیگر دوباره تلاش کنید.',
          ai_temporarily_busy: 'سرویس هوشمند موقتاً مشغول است. لطفاً دوباره تلاش کنید.',
          ai_timeout: 'پاسخ‌گویی بیش از حد طول کشید. دوباره تلاش کنید.'
        };
        throw new Error(messagesByError[data.error] || 'فعلاً امکان دریافت پاسخ وجود ندارد. از واتساپ یا اینستاگرام پیام بدهید.');
      }
      history.push({ role: 'assistant', content: data.answer });
      addMessage('assistant', data.answer);
      status.textContent = data.mode === 'catalog_fallback'
        ? 'راهنمای کاتالوگ فعال است؛ برای پاسخ هوشمند کامل، اتصال مدل در حال تکمیل است.'
        : 'برای قیمت روز و موجودی، تأیید نهایی با فروشگاه است.';
    } catch (error) {
      addMessage('assistant', error.message || 'ارتباط با سرویس برقرار نشد.');
      status.textContent = '';
    } finally {
      submit.disabled = false;
      input.focus();
    }
  });
}());
