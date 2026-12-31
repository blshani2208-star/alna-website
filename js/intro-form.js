// The short intro form of the home page. Answers go only to /api/intro and stay on the screen when sending fails.
(() => {
  const form = document.getElementById('intro'), thanks = document.getElementById('intro-thanks');
  if (!form) return;
  form.hidden = false;
  const opened = Date.now(), button = form.querySelector('button[type=submit]'), state = form.querySelector('.state');
  const topics = [...form.querySelectorAll('[name=topics]')];
  let busy = false;
  const limit = () => { const full = topics.filter(t => t.checked).length >= 2; topics.forEach(t => { t.disabled = full && !t.checked; }); };
  topics.forEach(t => t.addEventListener('change', limit));
  limit();
  const text = name => form.elements[name].value.trim(), one = name => form.querySelector('[name=' + name + ']:checked')?.value ?? '';
  const CHECKS = {
    field: () => one('field') ? '' : 'צריך לבחור תחום.',
    size: () => one('size') ? '' : 'צריך לבחור גודל.',
    topics: () => topics.some(t => t.checked) ? '' : 'צריך לבחור לפחות נושא אחד.',
    story: () => text('story') ? '' : 'צריך לכתוב משפט או שניים.',
    when: () => one('when') ? '' : 'צריך לבחור מתי.',
    name: () => text('name') ? '' : 'צריך למלא שם.',
    organization: () => text('organization') ? '' : 'צריך למלא את שם הארגון.',
    email: () => !text('email') ? 'צריך למלא מייל כדי שנוכל לחזור אליכם.' : /^[^\s@<>,;:"()[\]\\]+@[^\s@<>,;:"()[\]\\]+\.[^\s@<>,;:"()[\]\\]{2,}$/.test(text('email')) ? '' : 'כדאי לבדוק את המייל, משהו חסר בכתובת.',
    phone: () => /^[\d+()\-\s]*$/.test(text('phone')) ? '' : 'בטלפון אפשר לכתוב רק מספרים.'
  };
  const show = (name, message) => {
    const box = form.querySelector('[data-q=' + name + ']'), err = document.getElementById('err-' + name);
    box.classList.toggle('bad', !!message); err.textContent = message; err.hidden = !message;
    box.querySelectorAll('input,textarea').forEach(i => i.setAttribute('aria-invalid', String(!!message)));
  };
  const say = (message, bad) => { state.textContent = message; state.classList.toggle('err', !!bad); };
  for (const type of ['input', 'change']) form.addEventListener(type, e => { const box = e.target.closest('[data-q].bad'); if (box && !CHECKS[box.dataset.q]()) show(box.dataset.q, ''); });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (busy) return;
    let first = null;
    for (const name in CHECKS) { const message = CHECKS[name](); show(name, message); if (message) first ??= name; }
    if (first) { say('חסרים כמה פרטים, סימנו אותם.', true); form.querySelector('[data-q=' + first + '] :is(input,textarea)').focus(); return; }
    busy = true; button.setAttribute('aria-disabled', 'true'); say('שולחים…');
    let status = 0;
    try {
      const answer = await fetch('/api/intro', {method: 'POST', headers: {'content-type': 'application/json'}, cache: 'no-store', body: JSON.stringify({
        field: one('field'), size: one('size'), topics: topics.filter(t => t.checked).map(t => t.value), story: text('story'), tried: text('tried'), when: one('when'),
        name: text('name'), role: text('role'), organization: text('organization'), email: text('email'), phone: text('phone'),
        website: form.elements.website.value, took: Date.now() - opened})});
      status = answer.status;
    } catch { /* No connection: said below. */ }
    busy = false; button.removeAttribute('aria-disabled');
    if (status === 200) { say(''); form.hidden = true; form.reset(); thanks.hidden = false; thanks.focus(); thanks.scrollIntoView({block: 'center'}); return; }
    say(status === 429 ? 'נשלחו מכאן כמה פניות ברצף. אפשר לנסות שוב בעוד שעה, או לכתוב ישירות אל hello@alnasystems.com.' : 'לא הצלחנו לשלוח. מה שכתבתם נשאר כאן, ואפשר לנסות שוב או לכתוב ישירות אל hello@alnasystems.com.', true);
  });
})();
