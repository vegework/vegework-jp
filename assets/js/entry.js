/*
 * 問い合わせの流入元を記録する（vegework.jp）
 * - このタブで最初に開いたページ・参照元・見たページの順・広告/PRの印（utm_*）を sessionStorage に置く
 * - 問い合わせフォーム（#contact-form）があれば、送信の中身に隠し項目として添える
 * - Cookie は使わない・外部へは送らない（フォームの送信先へだけ一緒に送る）
 */
(function () {
  var s;
  try { s = window.sessionStorage; s.setItem('vw_t', '1'); } catch (e) { return; }
  var path = location.pathname.replace(/\/index\.html$/, '/') || '/';

  // 参照元（このタブで最初の1回だけ）
  if (s.getItem('vw_ref') === null) {
    var ref = '';
    try { if (document.referrer) { var u = new URL(document.referrer); if (u.host !== location.host) ref = u.hostname; } } catch (e) {}
    s.setItem('vw_ref', ref || '(直接・不明)');
  }
  // 最初のページ
  if (s.getItem('vw_entry') === null) s.setItem('vw_entry', path);
  // 広告・PR の印（utm_source / utm_medium / utm_campaign）
  try {
    var q = new URLSearchParams(location.search);
    if (q.get('utm_source') && s.getItem('vw_utm') === null) {
      s.setItem('vw_utm', [q.get('utm_source'), q.get('utm_medium') || '', q.get('utm_campaign') || ''].join(' / ').slice(0, 200));
    }
  } catch (e) {}
  // 見たページの順（同じページの続けての読み込みは1回・最後の15件）
  var pages = [];
  try { pages = JSON.parse(s.getItem('vw_pages') || '[]'); } catch (e) { pages = []; }
  if (pages[pages.length - 1] !== path) pages.push(path);
  if (pages.length > 15) pages = pages.slice(-15);
  s.setItem('vw_pages', JSON.stringify(pages));

  // 問い合わせフォームに隠し項目として添える
  function fill() {
    var form = document.getElementById('contact-form');
    if (!form) return;
    var vals = {
      entry_page: s.getItem('vw_entry') || '',
      referrer: s.getItem('vw_ref') || '',
      pages: pages.join(' → '),
      utm: s.getItem('vw_utm') || ''
    };
    Object.keys(vals).forEach(function (k) {
      var el = form.querySelector('input[name="' + k + '"]');
      if (!el) { el = document.createElement('input'); el.type = 'hidden'; el.name = k; form.appendChild(el); }
      el.value = vals[k];
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fill); else fill();
})();
