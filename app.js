// 登録・紹介フォームの送信。送り先は config.js の API_URL（info@ の Apps Script）
(function () {
  var MODE = window.MODE;
  var REQUIRED = MODE === 'reg'
    ? ['name', 'kana', 'gender', 'birth', 'zip', 'address', 'mobile', 'email', 'agree']
    : ['refName', 'refTel', 'gName', 'gKana', 'bName', 'bKana', 'agree'];
  var BANK = ['bank', 'branch', 'acctType', 'acctNo', 'acctKana'];
  var form = document.getElementById('f');
  var err = document.getElementById('err');
  var btn = document.getElementById('btn');
  var label = btn.textContent;

  if (MODE === 'ref') {
    form.addEventListener('change', function (e) {
      if (e.target.name === 'bankMode') document.getElementById('bankFields').hidden = (e.target.value === 'same');
    });
  }

  function showError(msg) { err.textContent = msg; err.style.display = 'block'; }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var data = {};
    new FormData(form).forEach(function (v, k) { data[k] = String(v).trim(); });
    var need = REQUIRED.slice();
    if (MODE === 'ref' && data.bankMode !== 'same') need = need.concat(BANK);
    var missing = need.filter(function (k) { return !data[k]; });
    if (missing.length) {
      showError('必須の項目がまだ入力されていません。');
      var first = form.querySelector('[name="' + missing[0] + '"]');
      if (first) first.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    if (!window.API_URL) { showError('ただいま準備中です。時間をおいてお試しください。'); return; }
    err.style.display = 'none';
    btn.disabled = true; btn.textContent = '送信しています…';

    // text/plain で送ると、Apps Script への送信で事前確認（CORS）が起きない
    fetch(window.API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: MODE === 'reg' ? 'register' : 'referral', data: data })
    })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (!res.ok) throw new Error(res.error || 'error');
        form.style.display = 'none';
        document.getElementById('done').style.display = 'block';
        window.scrollTo(0, 0);
      })
      .catch(function () {
        btn.disabled = false; btn.textContent = label;
        showError('送信できませんでした。時間をおいてもう一度お試しください。');
      });
  });
})();
