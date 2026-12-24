// Сборка index.html: node tools/build.mjs
import fs from 'node:fs'; import crypto from 'node:crypto'; import * as D from '../src/data.mjs';
const rd = f => fs.readFileSync(f, 'utf8'), S = JSON.parse(rd('src/sizes.json')), Q = JSON.parse(rd('src/lqip.json')), N = '\u00a0';
const h = f => f + '?v=' + crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex').slice(0, 8);
const rub = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, N) + N + '₽';
// неразрывные пробелы после коротких слов
const ty = s => s.replace(/(^|[\s(«])(а|в|во|и|к|ко|на|не|но|о|об|от|по|с|со|у|за|из|до|для|без|как|или|мы|вы|он|ни)\s+/gi, (m, a, b) => a + b + N).replace(/(^|[\s(«\u00a0])(а|в|и|к|на|не|о|от|по|с|у|за|из|до)\s+/gi, (m, a, b) => a + b + N).replace(/(\d) (₽|м²|мин|час|гост|лет)/g, `$1${N}$2`);
const size = n => S[n] || (() => { throw new Error('нет размера ' + n); })();
const img = (n, alt, o = {}) => { const [w, hh] = size(n); return `<img src="assets/img/${n}.webp" width="${w}" height="${hh}" alt="${alt}"${o.eager ? '' : ' loading="lazy"'} decoding="async"${Q[n] ? ` style="background:url(data:image/webp;base64,${Q[n]}) 50%/cover"` : ''}${o.x ? ' ' + o.x : ''}>`; };
const pic = (l, p, alt, o = {}) => `<picture><source media="(max-aspect-ratio: 1/1)" srcset="assets/img/${p}.webp">${img(l, alt, o)}</picture>`;
const tel = (k, t, c = 'btn') => `<a class="${c}" href="tel:${D.tel[k][0]}"><span>${t}</span></a>`;
const seal = rd('src/seal.svg'), word = rd('src/word.svg').replace('<svg', '<svg class="word" aria-hidden="true"');
const arrow = '<svg viewBox="0 0 256 256" aria-hidden="true"><path fill="currentColor" d="M221.66 133.66l-72 72a8 8 0 0 1-11.32-11.32L196.69 136H40a8 8 0 0 1 0-16h156.69l-58.35-58.34a8 8 0 0 1 11.32-11.32l72 72a8 8 0 0 1 0 11.32Z"/></svg>';
const desc = 'Турецкий хаммам с бассейнами, ресторан и отель на Космонавта Леонова, 61. Программы от 1 500 ₽, аренда VIP-хаммама, банкеты до 170 гостей.', url = 'https://purich755.github.io/Bosfor/';

let grp = '';
const progList = D.programs.map((p, i) => `${p.g !== grp ? (grp ? '</div>' : '') + `<div class="pg"><h3>${(grp = p.g)}</h3>` : ''}<label class="pr"><input type="radio" name="prog" value="${p.id}"${p.id === 'morocco' ? ' checked' : ''}><span class="pr-n">${p.n}</span><span class="pr-p">${rub(p.p)}</span></label>`).join('') + '</div>';
const P0 = D.programs[2];
const star = ([k, n], i) => `<li class="star${P0.s.includes(k) ? ' lit' : ''}" data-k="${k}" style="--c:${i % 4};--r:${Math.floor(i / 4)};--mc:${i % 3};--mr:${Math.floor(i / 3)}"><div class="st"><span class="sf"></span><span class="sb">${img('s-' + k, '')}</span></div><b>${n}</b></li>`;
const cross = (cols, rows, c) => { let o = ''; for (let y = 0; y <= rows; y++) for (let x = 0; x <= cols; x++) o += `<use href="#cx" x="${x * 100}" y="${y * 100}" class="g${(x * 2 + y * 3 + (x * y) % 2) % 3}"/>`; return `<svg class="cr ${c}" viewBox="0 0 ${cols * 100} ${rows * 100}" aria-hidden="true">${o}</svg>`; };
// крест между четырьмя звёздами {8/2}
const cxPath = (() => { const R = 48.2, r = R * .7654, out = []; const star = (cx, cy, a0, a1) => { for (let k = a0; k <= a1; k++) { const a = k * Math.PI / 8, q = k % 2 ? r : R; out.push([cx + q * Math.cos(a), cy + q * Math.sin(a)]); } }; const g = 1.8; // шов
  const seq = [[-50, -50, 4, 0], [50, -50, 8, 4], [50, 50, 12, 8], [-50, 50, 16, 12]]; let d = []; for (const [cx, cy, a, b] of seq) for (let k = a; k >= b; k--) { const an = k * Math.PI / 8, q = (k % 2 ? r : R) + g; d.push([(cx + q * Math.cos(an)).toFixed(2), (cy + q * Math.sin(an)).toFixed(2)].join(' ')); } return 'M' + d.join('L') + 'Z'; })();

const body = `
<a class="skip" href="#programs">К программам и ценам</a>
<header class="top" data-top>
  <a class="logo" href="#hero" aria-label="Босфор, в начало страницы"><span class="seal">${seal}</span>${word}</a>
  <nav aria-label="Разделы" id="nav"><a href="#programs">Программы</a><a href="#vip">VIP-зал</a><a href="#restaurant">Ресторан</a><a href="#fete">Праздники</a><a href="#hotel">Отель</a><a href="#contacts">Контакты</a></nav>
  <a class="top-tel" href="tel:${D.tel.hammam[0]}">${D.tel.hammam[1].replace(/ /g, N)}</a>
  <button class="burger" type="button" aria-expanded="false" aria-controls="nav"><span>Меню</span></button>
</header>
<main>
<section class="dive" id="hero" data-dive data-words='${JSON.stringify(['Сначала тепло', 'Потом пена', 'Потом вода'])}'>
  <div class="stage">
    <div class="hero-pic">${pic('hero-d', 'hero-p', 'Тёмный зал VIP-хаммама, светится только вода в бассейне', { eager: 1, x: 'fetchpriority="high"' })}</div>
    <canvas data-gl aria-hidden="true"></canvas><canvas data-bub aria-hidden="true"></canvas>
    <div class="hero-t">
      <h1>${ty('В Перми есть свой Босфор')}</h1>
      <p>${ty('Турецкий хаммам с бассейнами, ресторан и отель под одной крышей на Космонавта Леонова.')}</p>
      <div class="acts">${tel('hammam', 'Позвонить в хаммам')}<a class="lnk" href="#programs">Выбрать программу</a></div>
    </div>
    <p class="sr">Сначала тепло. Потом пена. Потом вода.</p>
  </div>
</section>

<section class="ritual" id="ritual" data-ritual>
  <div class="stage">
    <div class="rit-pics">${D.ritual.map(([k, n], i) => pic(k + '-l', k + '-p', n, { x: (k === 'water' || k === 'tea' ? `data-video="assets/video/${k}-l.mp4" ` : '') + (i ? '' : 'class="on"') })).join('')}</div>
    <canvas aria-hidden="true"></canvas>
    <h2 class="sr">Как проходит хаммам</h2>
    <div class="rit-txt">${D.ritual.map(([k, n, t], i) => `<article class="rit-t${i ? '' : ' on'}"><h3><span>${n}</span></h3><p>${ty(t)}</p></article>`).join('')}</div>
    <div class="rit-nav" role="group" aria-label="Шаги ритуала">${D.ritual.map(([k, n], i) => `<button type="button"${i ? '' : ' class="on" aria-current="step"'}>${n.split(' ').pop().replace(/^./, c => c.toUpperCase())}</button>`).join('')}</div>
  </div>
</section>

<div class="frieze" aria-hidden="true"></div>
<section class="prog marble" id="programs">
  <div class="wrap prog-g">
    <h2>${ty('Сколько у вас времени?')}</h2>
    <form class="prog-l" aria-label="Программы хаммама">${progList}</form>
    <div class="panno" aria-hidden="true"><svg class="defs"><defs><g id="cx"><path d="${cxPath}" fill="currentColor"/><path d="${cxPath}" fill="url(#gz)"/></g><linearGradient id="gz" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".35" stop-color="#fff" stop-opacity=".02"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient></defs></svg>${cross(4, 3, 'cr-d')}${cross(3, 4, 'cr-m')}<ul>${D.steps.map(star).join('')}</ul></div>
    <div class="prog-d" aria-live="polite"><p class="price"><span data-roll>${rub(P0.p)}</span></p><div><p class="dur" data-dur>${P0.t}</p><p data-desc>${ty(P0.d)}</p><p class="note" data-note>${ty(P0.x)}</p>${tel('hammam', 'Позвонить в хаммам')}</div></div>
  </div>
  <div class="sr"><table><caption>Программы хаммама и цены</caption>${D.programs.map(p => `<tr><th>${p.n}</th><td>${rub(p.p)}</td><td>${p.t}</td><td>${p.d} ${p.x}</td></tr>`).join('')}</table></div>
</section>

<section class="vip" id="vip" data-vip>
  <div class="wrap vip-h"><h2>Погасите свет</h2><p>${ty('В VIP-хаммаме можно выключить всё, кроме бассейна. Потяните за кисть и посмотрите.')}</p></div>
  <div class="vip-stage">
    <div class="vip-pic">${img('vip-lit', 'Синий зал VIP-хаммама: бассейн, мозаичная стена, диваны')}</div>
    <canvas data-gl aria-hidden="true"></canvas><canvas data-rope aria-hidden="true"></canvas><i data-pull aria-hidden="true"></i>
    <button class="btn" type="button" data-light aria-pressed="false"><span>Погасить свет</span></button>
  </div>
  <div class="wrap vip-g">
    <figure>${img('vip-green', 'Зелёный зал VIP-хаммама с бассейном')}${img('vip-sofa', 'Диваны и стол у бассейна в синем зале')}<figcaption>${ty('Залов два: синий и зелёный. В каждом бассейн, парная, душ, диван со столом.')}</figcaption></figure>
    <form class="calc" data-calc aria-label="Расчёт аренды">
      <h3>${ty('Во сколько обойдётся на компанию')}</h3>
      <div class="seg" role="radiogroup" aria-label="Какой хаммам"><label><input type="radio" name="hall" value="vip" checked><span>VIP-хаммам</span></label><label><input type="radio" name="hall" value="all"><span>Общий целиком</span></label></div>
      <label class="rng"><span>Гостей <output data-g>8</output></span><input type="range" min="1" max="24" value="8" name="guests"></label>
      <label class="rng"><span>Часов <output data-h>3</output></span><input type="range" min="2" max="8" value="3" name="hours"></label>
      <label class="chk"><input type="checkbox" name="room"><span>Комната отдыха, ${rub(1000)} за всё время</span></label>
      <div class="sum" aria-live="polite"><p><b data-sum>${rub(7500)}</b> за всю компанию</p><p><b data-per>${rub(938)}</b> с человека</p></div>
      <p class="note" data-rule>${ty('2 500 ₽ в час, от двух часов. До 12 гостей без доплаты, дальше 200 ₽ с человека за час.')}</p>
      ${tel('hammam', 'Позвонить в хаммам')}
    </form>
  </div>
</section>

<section class="mass marble" id="massage">
  <div class="wrap mass-g">
    <div class="mass-p" data-mass>${[...new Set(D.massage.map(m => m[4]))].map((m, i) => img(m, '', { x: `data-m="${m}"${i ? '' : ' class="on"'}` })).join('')}</div>
    <div>
      <h2>${ty('Можно прийти только на массаж')}</h2>
      <div class="mass-c" data-pic="m-classic"><h3>Классический</h3><div class="mins" role="radiogroup" aria-label="Длительность">${D.classic.map(([m, p], i) => `<label><input type="radio" name="min" value="${p}"${i === 2 ? ' checked' : ''}><span>${m}${N}мин</span></label>`).join('')}</div><p class="mp" data-mp>${rub(2500)}</p></div>
      <ul class="mass-l">${D.massage.slice(1).map(m => `<li data-pic="${m[4]}"><span>${m[1]}${m[3] ? `<small>${m[3]}</small>` : ''}</span><b>${rub(m[2])}</b></li>`).join('')}</ul>
    </div>
  </div>
</section>

<section class="rest" id="restaurant">
  <div class="rest-top" data-lamp>
    <div class="rest-pic">${img('r-lamp', 'Фонари над столами ресторана и вечерний свет в окне', { x: 'data-video="assets/video/lamp.mp4"' })}</div>
    <div class="wrap"><h2>${ty('После пара всегда хочется есть')}</h2><p>${ty('Европейская и авторская кухня, бархатные диваны и фонари над столами. Можно прийти и просто так, без хаммама.')}</p>${tel('rest', 'Позвонить в ресторан')}</div>
  </div>
  <div class="rib" data-rib tabindex="0" role="group" aria-label="Блюда ресторана, прокрутка вбок"><ul>${D.ribbon.map(r => r[0] === 'd' ? `<li class="di">${img('d-' + r[1], D.dishAlt[r[1]])}</li>` : r[0] === 'h' ? `<li class="ha">${img(r[1], r[2])}</li>` : `<li class="qu"><blockquote><p>«${ty(r[1])}»</p><footer>${r[2]}</footer></blockquote></li>`).join('')}</ul></div>
  <div class="wrap rib-b"><button type="button" class="ar" data-dir="-1" aria-label="Назад">${arrow}</button><button type="button" class="ar" data-dir="1" aria-label="Вперёд">${arrow}</button><p>${ty('Тарелки можно листать рукой')}</p></div>
</section>

<section class="fete" id="fete">
  <div class="wrap fete-g">
    <div class="fete-t">
      <h2>${ty('Места хватит всем')}</h2>
      <p class="lead">${ty('Свадьбы, юбилеи, выпускные и корпоративы под ключ: зал, оформление, звук, свет и спецэффекты.')}</p>
      <label class="big" for="guests">Сколько вас будет?</label>
      <output class="num" data-num for="guests">60</output>
      <div class="scale"><input id="guests" type="range" min="2" max="170" value="60" data-guests><div class="ticks" aria-hidden="true"><span style="--x:${(45 - 2) / 168}">45</span><span style="--x:${(70 - 2) / 168}">70</span><span style="--x:1">170</span></div></div>
      <div class="hall" aria-live="polite"><h3 data-hn>Летняя терраса</h3><p data-hd>${ty(D.halls[1].d)}</p></div>
      <a class="btn" data-wa href="https://wa.me/79028352210" target="_blank" rel="noopener"><span>Написать про праздник</span></a>
      <p class="note">${ty('Откроется WhatsApp банкетного менеджера с готовым сообщением. Телефон')} <a href="tel:${D.tel.fete[0]}">${D.tel.fete[1].replace(/ /g, N)}</a></p>
    </div>
    <div class="arch" data-arch>${D.halls.map((x, i) => img(x.i, x.n, { x: i === 1 ? 'class="on"' : '' })).join('')}</div>
  </div>
  <div class="fete-ph">${[['f-dance', 'Первый танец на террасе'], ['f-ter', 'Терраса, украшенная к свадьбе'], ['f-rest2', 'Банкет в ресторане'], ['f-ter3', 'Детский праздник на террасе'], ['f-house', 'Летняя терраса снаружи']].map(([n, a]) => `<figure>${img(n, a)}</figure>`).join('')}</div>
</section>

<div class="frieze" aria-hidden="true"></div>
<section class="hotel" id="hotel">
  <div class="wrap hotel-h"><h2>${ty('И остаться до утра')}</h2><p>${ty('Девять номеров над хаммамом и рестораном. Стойка работает круглосуточно, заезд с 14:00, выезд до 12:00. С питомцем можно.')}</p></div>
  <div class="acc wrap" data-acc>${D.rooms.map((r, i) => `<button type="button" class="ro${i === 1 ? ' on' : ''}" aria-expanded="${i === 1}">${img(r[4], '')}<i aria-hidden="true">${r[0]}</i><span class="ro-t"><b>${r[1]}</b><em>${r[2]}</em><span>${r[3]}</span></span></button>`).join('')}</div>
  <div class="wrap hotel-b"><p>${ty('Завтрак, Wi-Fi, кондиционер, своя ванная и бесплатная парковка. На верхний этаж ведёт лестница, лифта нет.')}</p>${tel('main', 'Позвонить в отель')}</div>
</section>

<section class="says kraft" id="reviews">
  <div class="wrap says-h"><h2>Гости рассказывают</h2><div class="chips" role="group" aria-label="О чём отзывы">${[['', 'Все'], ['h', 'Хаммам'], ['r', 'Ресторан'], ['o', 'Отель'], ['p', 'Праздники']].map(([k, n], i) => `<button type="button" data-f="${k}"${i ? '' : ' class="on"'} aria-pressed="${!i}">${n}</button>`).join('')}</div></div>
  <div class="table" data-table>${D.reviews.map((r, i) => `<blockquote class="nt n${i}" data-t="${r[0]}"><p>«${ty(r[2])}»</p><footer>${r[1]}</footer></blockquote>`).join('')}<figure class="nt ph p0">${img('lamp', 'Турецкая лампа, меню «Босфора» и стаканчики для чая')}</figure><figure class="nt ph p1">${img('m-lamp', 'Ажурные фонари и бассейн')}</figure></div>
</section>

<section class="fin" id="contacts" data-castle>
  <div class="castle">${img('castle', 'Белый замок «Босфора» ночью: зубчатая башня, витражи в окнах, снег')}<canvas aria-hidden="true"></canvas><h2>${ty('Вода тёплая. Приезжайте')}</h2></div>
  <div class="wrap fin-g">
    <div class="fin-t">
      <ul class="tels"><li><a href="tel:${D.tel.hammam[0]}">${D.tel.hammam[1].replace(/ /g, N)}</a><span>Хаммам, с 10:00 до 23:00</span></li><li><a href="tel:${D.tel.rest[0]}">${D.tel.rest[1].replace(/ /g, N)}</a><span>Ресторан</span></li><li><a href="tel:${D.tel.fete[0]}">${D.tel.fete[1].replace(/ /g, N)}</a><span>Праздники, ещё WhatsApp, Telegram и MAX</span></li><li><a href="tel:${D.tel.main[0]}">${D.tel.main[1].replace(/ /g, N)}</a><span>Отель, круглосуточно</span></li></ul>
      <p class="addr">${ty('Пермь, улица Космонавта Леонова, 61')}</p>
      <p>${ty('Рядом с Пермским зоопарком. От остановки «Аэропорт Бахаревка» пешком 460 метров, у входа своя парковка.')}</p>
      <div class="acts"><a class="btn" href="https://yandex.ru/maps/?rtext=~57.955486,56.188099&amp;rtt=auto" target="_blank" rel="noopener"><span>Построить маршрут</span></a><a class="lnk" href="https://vk.ru/bosfor59" target="_blank" rel="noopener">Мы во ВКонтакте</a></div>
    </div>
    <div class="map">${img('map', 'Карта: «Босфор» на улице Космонавта Леонова рядом с зоопарком')}<span class="pin">${seal}</span></div>
  </div>
  <footer class="wrap foot"><p>«Босфор», хаммам, ресторан и отель. С 2015 года</p><p>Фото из альбомов «Босфора». Карта © участники OpenStreetMap</p></footer>
</section>
</main>
<template id="seal-src">${seal}</template>`;

const js = ['vendor/gsap.min.js', 'vendor/ScrollTrigger.min.js', 'vendor/Draggable.min.js', 'vendor/InertiaPlugin.min.js', 'vendor/lenis.min.js', 'water.js', 'hero.js', 'ritual.js', 'vip.js', 'castle.js', 'main.js'].map(f => h('js/' + f));
const starP = (R, a = 1) => 'polygon(' + [...Array(16)].map((_, k) => { const q = (k % 2 ? .7654 : 1) * R, t = (k + 0) * Math.PI / 8; return (50 + q * Math.cos(t)).toFixed(2) + '% ' + (50 + q * a * Math.sin(t)).toFixed(2) + '%'; }).join(',') + ')';
// килевидная арка
const archP = (() => { const B = (t, p) => [0, 1].map(i => (1 - t) ** 3 * p[0][i] + 3 * (1 - t) ** 2 * t * p[1][i] + 3 * (1 - t) * t * t * p[2][i] + t ** 3 * p[3][i]), L = []; for (let k = 0; k <= 26; k++) L.push(B(k / 26, [[0, 31], [0, 12], [35, 12.5], [50, 0]])); const all = [[0, 100], ...L, ...L.slice(0, -1).reverse().map(([x, y]) => [100 - x, y]), [100, 100]]; return 'polygon(' + all.map(p => p[0].toFixed(2) + '% ' + p[1].toFixed(2) + '%').join(',') + ')'; })();
const css = rd('css/site.css').replace(/STARR\(([\d.]+)\)/g, (m, r) => starP(+r, 900 / 1160)).replace(/STAR\(([\d.]+)\)/g, (m, r) => starP(+r)).replace(/ARCH/g, archP);
const html = `<!DOCTYPE html>
<html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Босфор, Пермь: хаммам с бассейнами, ресторан и отель</title><meta name="description" content="${desc}"><meta name="theme-color" content="#04100e">
<meta property="og:type" content="website"><meta property="og:locale" content="ru_RU"><meta property="og:site_name" content="Босфор"><meta property="og:title" content="В Перми есть свой Босфор"><meta property="og:description" content="${desc}"><meta property="og:url" content="${url}"><meta property="og:image" content="${url}assets/og.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="${url}"><link rel="icon" href="assets/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="assets/apple.png">
<link rel="preload" as="font" type="font/woff2" href="assets/fonts/forum.woff2" crossorigin><link rel="preload" as="font" type="font/woff2" href="assets/fonts/asans-400.woff2" crossorigin>
<style>${css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*\n\s*/g, '').replace(/url\(\.\.\//g, 'url(').trim()}</style>
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'DaySpa', name: 'Босфор', image: url + 'assets/og.jpg', telephone: D.tel.hammam[0], address: { '@type': 'PostalAddress', addressLocality: 'Пермь', streetAddress: 'ул. Космонавта Леонова, 61' }, geo: { '@type': 'GeoCoordinates', latitude: 57.955486, longitude: 56.188099 }, sameAs: ['https://vk.ru/bosfor59'] })}</script>
</head><body><script>document.body.classList.add('js')</script>${body}
<script>window.__P=${JSON.stringify(Object.fromEntries(D.programs.map(p => [p.id, { p: p.p, t: p.t, s: p.s, d: ty(p.d), x: ty(p.x) }])))};window.__H=${JSON.stringify(D.halls.map(x => ({ m: x.max, n: x.n, d: ty(x.d) })))};
(function(){var L=${JSON.stringify(js)},i=0;function n(){if(i<L.length){var s=document.createElement('script');s.src=L[i++];s.onload=n;document.body.appendChild(s)}}function g(){setTimeout(n,60)}document.readyState==='complete'?g():addEventListener('load',g)})()</script>
</body></html>`;
fs.writeFileSync('index.html', html.replace(/\n\s+/g, '\n')); console.log('index.html', Math.round(html.length / 1024), 'КБ', (html.match(/—/g) || []).length, 'длинных тире');
