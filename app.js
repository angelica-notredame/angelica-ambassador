// 登録・紹介フォームの送信。送り先は config.js の API_URL（info@ の Apps Script）
(function () {
  var MODE = window.MODE;
  var REQUIRED = MODE === 'reg'
    ? ['name', 'kana', 'gender', 'birth', 'zip', 'address', 'mobile', 'email', 'agree']
    : ['refName', 'refTel', 'gName', 'bName', 'note', 'feeAgree', 'agree'];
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

  function nfkc(x) { return x.normalize ? x.normalize('NFKC') : x; }
  function clean(x) { return nfkc(String(x)).replace(/[\s\u3000]+/g, ''); }
  function digits(x) { return nfkc(String(x)).replace(/[^0-9]/g, ''); }
  function toHira(x) { return x.replace(/[\u30a1-\u30f6]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0x60); }); }
  function toKata(x) { return x.replace(/[\u3041-\u3096]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) + 0x60); }); }

  function showError(msg) { err.textContent = msg; err.style.display = 'block'; }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var data = {}, parts = {};
    new FormData(form).forEach(function (v, k) {
      v = String(v).trim();
      var m = k.match(/^(.+)__([12])$/);
      if (m) { (parts[m[1]] = parts[m[1]] || [])[Number(m[2]) - 1] = v; return; }
      data[k] = v;
    });
    // 姓と名：全角・半角をそろえ、余分な空白を取り、全角スペース1つでつなぐ
    Object.keys(parts).forEach(function (k) {
      var p = parts[k].map(function (x) { return clean(x || ''); });
      if (/Kana$/.test(k)) p = p.map(toHira);
      // 氏名は姓・名の両方が必要。ふりがなは任意なので入っている分だけつなぐ
      data[k] = /Kana$/.test(k) ? p.filter(Boolean).join('\u3000') : (p[0] && p[1] ? p[0] + '\u3000' + p[1] : '');
    });
    // 電話番号・口座番号は数字だけに
    ['mobile', 'tel', 'refTel', 'gTel', 'bTel', 'acctNo', 'zip'].forEach(function (k) {
      if (data[k] && k !== 'zip') data[k] = digits(data[k]);
    });
    if (data.zip) data.zip = digits(data.zip); // 郵便番号はハイフン無しの7桁で登録
    // 登録フォームの氏名：空白は全角スペース1つにそろえる
    if (data.name) data.name = nfkc(data.name).trim().replace(/[\s\u3000]+/g, '\u3000');
    if (data.kana) data.kana = toKata(nfkc(data.kana).trim().replace(/[\s\u3000]+/g, '\u3000'));
    if (data.acctKana) data.acctKana = toKata(String(data.acctKana).normalize('NFKC').replace(/\s+/g, ' ').trim());
    var need = REQUIRED.slice();
    if (MODE === 'ref' && data.bankMode !== 'same') need = need.concat(BANK);
    var missing = need.filter(function (k) { return !data[k]; });
    if (missing.length && !form.querySelector('[name="' + missing[0] + '"]')) missing[0] = missing[0] + '__1';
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
        if (res.regNo && document.getElementById('regNo')) { document.getElementById('regNo').textContent = res.regNo; document.getElementById('regNoBox').style.display = 'block'; }
        // 登録した名前を「結婚式紹介」画面に引き継ぐ
        var go = document.getElementById('goShokai');
        if (go && data.name) go.href = 'menu?n=' + encodeURIComponent(data.name);
        window.scrollTo(0, 0);
      })
      .catch(function () {
        btn.disabled = false; btn.textContent = label;
        showError('送信できませんでした。時間をおいてもう一度お試しください。');
      });
  });
})();
