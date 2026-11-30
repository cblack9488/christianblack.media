/* Climbing résumé PDF — landscape, one photo-banner page per style of climbing,
 * in the manner of the site's Tick list page. Data: C.athlete.resume (content.js),
 * so the website's own tick list is untouched.
 *
 * UNPUBLISHED: tools/build.js does not call this yet. To publish, restore its call
 * there and add the download to mediakit.downloads.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const PAGE_W = 1056, PAGE_H = 816;

function esc(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function inl(text) {
  let s = esc(text);
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, l, u) => '<a href="' + u + '">' + l + '</a>');
  return s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\*([^*]+)\*/g, '<em>$1</em>');
}

const CSS = `
@page { size: 11in 8.5in; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { background: #16150f; }
body { font-family: "Newsreader", Georgia, "Times New Roman", serif; color: #D8D1BF; font-size: 13px; line-height: 1.45;
  -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.pg { position: relative; width: ${PAGE_W}px; height: ${PAGE_H}px; overflow: hidden; break-after: page; page-break-after: always; background: #16150f; }
.pg:last-child { break-after: auto; page-break-after: auto; }
.bg { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.scrim { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(16,15,12,.25) 0%, rgba(16,15,12,.35) 22%, rgba(16,15,12,.86) 40%, rgba(16,15,12,.92) 100%); }
.cover .scrim { background: linear-gradient(90deg, rgba(16,15,12,.85) 0%, rgba(16,15,12,.5) 50%, rgba(16,15,12,.08) 100%), linear-gradient(0deg, rgba(16,15,12,.7) 0%, rgba(16,15,12,0) 40%); }
a { color: #ECE6D4; text-decoration: none; border-bottom: 1px solid rgba(236,230,212,.4); }
.lab { font-size: 10.5px; letter-spacing: .22em; text-transform: uppercase; color: #BCB4A2; }
.disp { font-family: "Instrument Serif", Georgia, serif; font-weight: 400; color: #F0EADB; }
.in { position: absolute; inset: 0; padding: 48px 56px; }
.credit { position: absolute; right: 28px; bottom: 18px; font-size: 9.5px; letter-spacing: .12em; text-transform: uppercase; color: rgba(216,209,191,.7); z-index: 2; }
.pageno { position: absolute; left: 56px; bottom: 18px; font-size: 9.5px; letter-spacing: .18em; text-transform: uppercase; color: rgba(216,209,191,.55); z-index: 2; }
.cover h1 { font-size: 92px; line-height: 1; margin: 14px 0 20px; }
.cover .sub { font-size: 22px; max-width: 440px; line-height: 1.35; }
.cover .contact { margin-top: 26px; font-size: 11px; letter-spacing: .18em; text-transform: uppercase; display: flex; gap: 24px; }
.cover .toc { position: absolute; left: 56px; bottom: 56px; display: flex; gap: 34px; }
.cover .toc div { font-size: 11px; letter-spacing: .2em; text-transform: uppercase; color: #BCB4A2; }
.cover .toc b { display: block; font-weight: 400; font-family: "Instrument Serif", Georgia, serif; font-size: 26px; letter-spacing: 0; text-transform: none; color: #F0EADB; }
.head { height: 200px; }
.head h2 { font-size: 78px; line-height: 1; margin-top: 8px; }
.head .bl { margin-top: 8px; font-size: 15px; font-style: italic; color: #E2DBC8; }
.body { position: absolute; left: 56px; right: 56px; top: 262px; }
.sub h3 { font-family: "Instrument Serif", Georgia, serif; font-weight: 400; font-size: 34px; color: #F0EADB; margin: 12px 0 0; }
.rows { display: grid; grid-template-columns: 1fr 1fr; column-gap: 44px; grid-auto-flow: column; }
.r { display: grid; grid-template-columns: 66px 1fr; gap: 10px; padding: 9px 0; border-bottom: 1px solid rgba(216,209,191,.18); }
.r .y { font-size: 12px; color: #BCB4A2; font-variant-numeric: tabular-nums; padding-top: 3px; }
.r .n { font-size: 16px; color: #F0EADB; line-height: 1.25; }
.r .g { font-size: 12.5px; color: #E2DBC8; font-style: italic; margin-top: 2px; }
.r .d { font-size: 12px; color: #BCB4A2; margin-top: 2px; line-height: 1.35; }
`;

function buildHtml(C) {
  const SITE = C.site || {}, A = C.athlete, R = A.resume || { bands: [] }, K = C.mediakit || {};
  const domain = SITE.domain || 'christianblack.media', siteUrl = 'https://' + domain + '/';
  const abs = u => !u ? '' : (/^(https?:|mailto:)/.test(u) ? u : siteUrl + String(u).replace(/^\//, ''));
  const name = K.title || SITE.name || 'Christian Black';
  const total = R.bands.length + 1;
  const foot = n => '<div class="pageno">' + esc(name) + ' &nbsp;·&nbsp; Climbing résumé &nbsp;·&nbsp; ' + esc(domain) + ' &nbsp;·&nbsp; ' + n + ' / ' + total + '</div>';
  const bgImg = (b, extra) => '<img class="bg" src="/' + esc(b.image) + '" style="object-position:' + esc(b.focus || 'center') + '" alt="">';

  const cover = '<section class="pg cover">' + bgImg({ image: (A.header || {}).image || 'images/header.jpg', focus: (A.header || {}).focus || 'center 55%' }) +
    '<div class="scrim"></div><div class="in"><div class="lab">Climbing résumé</div><h1 class="disp">' + esc(name) + '</h1>' +
    '<p class="sub disp">' + esc(R.intro || '') + '</p>' +
    '<div class="contact">' + (SITE.email ? '<a href="mailto:' + esc(SITE.email) + '">' + esc(SITE.email) + '</a>' : '') + '<a href="' + siteUrl + '">' + esc(domain) + '</a></div>' +
    '<div class="toc">' + R.bands.map(b => '<div><b>' + esc(b.extra ? b.label + ' + ' + b.extra.label.toLowerCase() : b.label) + '</b>' + (b.items.length + (b.extra ? b.extra.items.length : 0)) + ' entries</div>').join('') + '</div></div>' +
    ((A.header || {}).credit ? '<div class="credit">' + esc(A.header.credit) + '</div>' : '') + foot(1) + '</section>';

  const rowHtml = it => {
    const nm = it.url ? '<a href="' + esc(abs(it.url)) + '">' + esc(it.name) + '</a>' : esc(it.name);
    return '<div class="r"><div class="y">' + esc(it.year || '') + '</div><div><div class="n">' + nm + '</div>' +
      (it.grade ? '<div class="g">' + esc(it.grade) + '</div>' : '') + (it.detail ? '<div class="d">' + esc(it.detail) + '</div>' : '') + '</div></div>';
  };
  const rowsOf = items => '<div class="rows" style="grid-template-rows:repeat(' + Math.ceil(items.length / 2) + ',auto)">' + items.map(rowHtml).join('') + '</div>';
  const pages = R.bands.map((b, i) => {
    return '<section class="pg band">' + bgImg(b) + '<div class="scrim"></div><div class="in"><div class="head"><div class="lab">Climbing résumé</div>' +
      '<h2 class="disp">' + esc(b.label) + '</h2><div class="bl">' + esc(b.blurb || '') + '</div></div></div>' +
      '<div class="body">' + rowsOf(b.items) + (b.extra ? '<div class="sub"><h3>' + esc(b.extra.label) + '</h3>' + rowsOf(b.extra.items) + '</div>' : '') + '</div>' +
      (b.credit ? '<div class="credit">' + esc(b.credit) + '</div>' : '') + foot(i + 2) + '</section>';
  });

  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Christian Black — Climbing résumé</title>' +
    '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Serif&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;1,6..72,400&display=swap">' +
    '<style>' + CSS + '</style></head><body>' + cover + pages.join('') + '</body></html>';
}

module.exports = async function buildResumePdf(opts) {
  const { ctx, PORT, ROOT, C } = opts;
  const page = await ctx.newPage();
  await page.setViewportSize({ width: PAGE_W, height: PAGE_H });
  const url = 'http://localhost:' + PORT + '/__climbing-resume-pdf.html';
  await page.route(url, route => route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: buildHtml(C) }));
  await page.goto(url, { waitUntil: 'load' });
  await page.evaluate(() => Promise.all(Array.from(document.images).map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; }))));
  await page.evaluate(() => Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 4000))]));
  fs.mkdirSync(path.join(ROOT, 'press'), { recursive: true });
  const out = path.join(ROOT, 'press/christian-black-climbing-resume.pdf');
  await page.pdf({ path: out, width: '11in', height: '8.5in', printBackground: true, preferCSSPageSize: true });
  await page.close();
  return out;
};
module.exports.buildHtml = buildHtml;
