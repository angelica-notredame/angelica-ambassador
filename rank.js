// アンバサダーの称号。level は 'gold'（紹介が成約＝公認アンバサダー・金の冠）／'silver'（紹介した＝アンバサダー・銀の冠）／''（登録だけ）。サーバーが紹介の記録から判定する
(function () {
  function crown(lv) {
    var S = lv === 'silver', st = S ? '#5f6b78' : '#8d5f17';
    return '<svg class="crown" viewBox="0 0 120 84" aria-hidden="true"><defs>' +
    '<linearGradient id="cg" x1="0" y1="0" x2="0" y2="1">' + (S ? '<stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#cfd7df"/><stop offset=".75" stop-color="#8a97a5"/><stop offset="1" stop-color="#eef2f6"/>' : '<stop offset="0" stop-color="#fff3c0"/><stop offset=".45" stop-color="#f1c75f"/><stop offset=".75" stop-color="#c98f2b"/><stop offset="1" stop-color="#f7dc8d"/>') + '</linearGradient>' +
    '<radialGradient id="cj" cx=".35" cy=".3" r=".8">' + (S ? '<stop offset="0" stop-color="#dcecff"/><stop offset=".45" stop-color="#3f74c4"/><stop offset="1" stop-color="#173463"/>' : '<stop offset="0" stop-color="#ffd9df"/><stop offset=".45" stop-color="#c9304f"/><stop offset="1" stop-color="#6d0f27"/>') + '</radialGradient></defs>' +
    '<path d="M16 62 L8 25 L35 44 L60 11 L85 44 L112 25 L104 62 Z" fill="url(#cg)" stroke="' + st + '" stroke-width="1.5" stroke-linejoin="round"/>' +
    '<path d="M22 57 L17 35 L37 49 L60 21 L83 49 L103 35 L98 57 Z" fill="none" stroke="#fff6d2" stroke-width="1" opacity=".7"/>' +
    '<rect x="14" y="62" width="92" height="14" rx="4" fill="url(#cg)" stroke="' + st + '" stroke-width="1.5"/>' +
    '<g fill="url(#cg)" stroke="' + st + '" stroke-width="1.2"><circle cx="8" cy="22" r="5"/><circle cx="60" cy="8" r="6"/><circle cx="112" cy="22" r="5"/></g>' +
    '<path d="M60 36 l7 9 -7 9 -7 -9z" fill="url(#cj)" stroke="' + st + '"/><circle cx="33" cy="69" r="3.4" fill="#fffaf0"/><circle cx="60" cy="69" r="4" fill="url(#cj)"/><circle cx="87" cy="69" r="3.4" fill="#fffaf0"/></svg>';
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  window.rankHtml = function (name, level, note) {
    return level
      ? '<div class="rank off ' + (level === 'gold' ? 'gold' : 'silver') + '">' + crown(level) + '<div class="en">' + (level === 'gold' ? 'OFFICIAL AMBASSADOR' : 'AMBASSADOR') + '</div><div class="rt">' + (level === 'gold' ? '公認アンバサダー' : 'アンバサダー') + '</div><div class="orn">' + (level === 'gold' ? 'GOLD' : 'SILVER') + '</div><div class="rn">' + esc(name) + ' 様</div>' + (note ? '<div class="rs">' + note + '</div>' : '') + '</div>'
      : '<div class="rank std"><div class="rt">アンバサダー</div><div class="rn">' + esc(name) + ' 様</div>' + (note ? '<div class="rs">' + note + '</div>' : '') + '</div>';
  };
  // cb(level)。通信できないときは呼ばない（今の表示のまま）
  window.fetchRank = function (name, code, cb) {
    fetch(window.API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'rank', data: { name: name, code: code } }) })
      .then(function (r) { return r.json(); }).then(function (r) { if (r && r.ok) cb(r.level === 'gold' || r.level === 'silver' ? r.level : ''); }).catch(function () {});
  };
})();
