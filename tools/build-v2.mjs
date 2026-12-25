// Сборка второй версии: node tools/build-v2.mjs  ->  v2/index.html
import fs from 'node:fs'; import crypto from 'node:crypto'; import * as D from '../src/data.mjs';
const rd = f => fs.readFileSync(f, 'utf8'), S = JSON.parse(rd('src/sizes.json')), N = '\u00a0';
const Z = fs.existsSync('src/sizes-v2.json') ? JSON.parse(rd('src/sizes-v2.json')) : {};
const h = f => { const p = 'v2/' + f; return f + '?v=' + crypto.createHash('md5').update(fs.readFileSync(p)).digest('hex').slice(0, 8); };
const rub = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, N) + N + '₽';
const ty = s => s.replace(/(^|[\s(«])(а|в|во|и|к|ко|на|не|но|о|об|от|по|с|со|у|за|из|до|для|без|как|или|мы|вы|он|ни)\s+/gi, (m, a, b) => a + b + N).replace(/(^|[\s(«\u00a0])(а|в|и|к|на|не|о|от|по|с|у|за|из|до)\s+/gi, (m, a, b) => a + b + N).replace(/(\d) (₽|м²|мин|час|гост|лет)/g, `$1${N}$2`);
// v:имя берём из v2/assets, остальное общее с первой версией
const src = n => n.startsWith('v:') ? 'assets/img/' + n.slice(2) + '.webp' : '../assets/img/' + n + '.webp';
const size = n => (n.startsWith('v:') ? Z[n.slice(2)] : S[n]) || (() => { throw new Error('нет размера ' + n); })();
const img = (n, alt, o = {}) => { const [w, hh] = size(n); return `<img src="${src(n)}" width="${w}" height="${hh}" alt="${alt}"${o.eager ? '' : ' loading="lazy"'} decoding="async"${o.x ? ' ' + o.x : ''}>`; };
const pic = (l, p, alt, o = {}) => `<picture><source media="(max-aspect-ratio: 1/1)" srcset="${src(p)}">${img(l, alt, o)}</picture>`;
const nb = s => s.replace(/ /g, N);
const tel = (k, t, c = 'btn') => `<a class="${c}" href="tel:${D.tel[k][0]}">${t}</a>`;
const seal = rd('src/seal.svg'), word = rd('src/word.svg').replace('<svg', '<svg class="word" aria-hidden="true"');
const arrow = '<svg viewBox="0 0 256 256" aria-hidden="true"><path fill="currentColor" d="M221.66 133.66l-72 72a8 8 0 0 1-11.32-11.32L196.69 136H40a8 8 0 0 1 0-16h156.69l-58.35-58.34a8 8 0 0 1 11.32-11.32l72 72a8 8 0 0 1 0 11.32Z"/></svg>';
const url = 'https://purich755.github.io/Bosfor/v2/', desc = 'Турецкий хаммам с бассейном, парной и пенным массажем, ресторан и отель на Космонавта Леонова, 61. Программы от 1 500 ₽, аренда VIP-хаммама, банкеты до 170 гостей.';

const DEEP = ['Телефон в раздевалке', 'Вы в тёплой воде', 'Торопиться некуда'];
const RIT = [['stone', 'Тёплый камень', 'Ложитесь на мрамор и ничего не делайте. Он сам прогреет спину.'], ['steam', 'Пар', 'Свод парной выложен синей мозаикой, как ночное небо. Рядом вода из латунного крана.'], ['kese', 'Кесе', 'Жёсткая рукавица снимает всё лишнее. Кожа после неё гладкая до скрипа.'], ['foam', 'Пена', 'Мастер взбивает облако и опускает его на вас целиком. Дальше мыльный массаж.'], ['water', 'Вода', 'Круглый бассейн, струя из излива и пузыри со дна.'], ['tea', 'Чай', 'Он входит в каждую программу. Можно никуда не спешить.']];
const P0 = D.programs[2], stepName = Object.fromEntries(D.steps);
const MASS = [[1200, [['wrap', 'Обёртывание, 45 минут', 'm-body']]], [2500, [['anti', 'Антицеллюлитный', 'm-room']]], [3000, [['stone', 'Горячими камнями', 'm-stone'], ['choco', 'Шоколадный', 'm-lamp'], ['fruit', 'Фруктовый', 'm-body'], ['wine', 'Винотерапия', 'm-wine']]]];
const FETE = [['v:fe-1', 'v:fe-1p', 'Банкетный зал ресторана: стол и бархатные стулья'], ['v:fe-2', 'v:fe-2p', 'Белая летняя терраса, украшенная к свадьбе'], ['v:fe-3', 'v:fe-3p', 'Зелёная территория и летняя терраса снаружи']];

const body = `
<a class="skip" href="#programs">К программам и ценам</a>
<header class="top" data-top>
  <a class="logo" href="#hero" aria-label="Босфор, в начало страницы"><span class="seal">${seal}</span>${word}</a>
  <nav aria-label="Разделы" id="nav"><a href="#programs">Программы</a><a href="#vip">VIP-зал</a><a href="#restaurant">Ресторан</a><a href="#fete">Праздники</a><a href="#hotel">Отель</a><a href="#contacts">Контакты</a></nav>
  <a class="top-tel" href="tel:${D.tel.hammam[0]}">${nb(D.tel.hammam[1])}</a>
  <button class="burger" type="button" aria-expanded="false" aria-controls="nav">Меню</button>
</header>
<main>
<section class="sea" id="hero" data-sea data-words='${JSON.stringify(DEEP)}'>
  <i class="anchor" id="ritual"></i>
  <div class="stage">
    <div class="hall">${pic('v:pool-l', 'v:pool-p', 'Круглый бассейн хаммама в мозаике, над водой льётся струя', { eager: 1, x: 'fetchpriority="high"' })}</div>
    <canvas data-gl aria-hidden="true"></canvas>
    <div class="hero-t">
      <h1>${ty('Турецкий хаммам в Перми')}</h1>
      <p>${ty('Тёплый бассейн, парная, пилинг и пенный массаж. Под той же крышей ресторан и отель.')}</p>
      <div class="acts">${tel('hammam', 'Позвонить в хаммам')}<a class="btn ghost" href="#programs">Программы и цены</a></div>
    </div>
    <p class="sr">${DEEP.join('. ')}.</p>
    <div class="rit" data-rit>
      <h2 class="sr">Как проходит хаммам</h2>
      <div class="rooms">${RIT.map(([k, n], i) => `<div class="room${i ? '' : ' first'}" data-room><div class="jamb"></div><div class="ph">${pic((k === 'water' || k === 'tea' ? 'v:' : '') + k + '-l', (k === 'water' || k === 'tea' ? 'v:' : '') + k + '-p', n, { x: k === 'water' || k === 'tea' ? `data-video="${k}"` : '' })}</div></div>`).join('')}</div>
      <div class="rit-txt">${RIT.map(([k, n, t], i) => `<article class="rt${i ? '' : ' on'}"><h3><span>${n}</span></h3><p>${ty(t)}</p></article>`).join('')}</div>
      <div class="rit-nav" role="group" aria-label="Шаги ритуала">${RIT.map(([k, n], i) => `<button type="button"${i ? '' : ' class="on" aria-current="step"'}>${n.split(' ').pop().replace(/^./, c => c.toUpperCase())}</button>`).join('')}</div>
    </div>
  </div>
</section>

<section class="prog" id="programs">
  <div class="wrap">
    <h2>${ty('Сколько у вас времени?')}</h2>
    <form class="pick" aria-label="Программы хаммама">${D.programs.map(p => `<label><input type="radio" name="prog" value="${p.id}"${p.id === P0.id ? ' checked' : ''}><span>${nb(p.n)}<sup>${rub(p.p)}</sup></span></label>`).join(' ')}</form>
    <div class="prog-g">
      <div class="prog-d" aria-live="polite">
        <p class="price"><span data-roll>${rub(P0.p)}</span></p>
        <p class="dur" data-dur>${P0.t}</p>
        <p data-desc>${ty(P0.d)}</p><p class="note" data-note>${ty(P0.x)}</p>
        ${tel('hammam', 'Позвонить в хаммам')}
      </div>
      <ul class="tiles" data-tiles data-n="${P0.s.length}">${D.steps.map(([k, n]) => `<li data-k="${k}"${P0.s.includes(k) ? '' : ' hidden'}>${img('v:s-' + k, n)}</li>`).join('')}</ul>
    </div>
  </div>
  <div class="sr"><table><caption>Программы хаммама и цены</caption>${D.programs.map(p => `<tr><th>${p.n}</th><td>${rub(p.p)}</td><td>${p.t}</td><td>${p.d} ${p.x}</td></tr>`).join('')}</table></div>
</section>

<section class="vip" id="vip" data-vip>
  <div class="vip-stage">
    <div class="vip-pic">${img('vip-lit', 'Синий зал VIP-хаммама: бассейн, мозаичная стена, диваны')}</div>
    <canvas data-gl aria-hidden="true"></canvas><canvas data-rope aria-hidden="true"></canvas><i data-pull aria-hidden="true"></i>
    <div class="vip-h"><h2>Погасите свет</h2><p>${ty('В VIP-хаммаме можно выключить всё, кроме бассейна. Потяните за кисть и посмотрите.')}</p><button class="btn ghost" type="button" data-light aria-pressed="false"><span>Погасить свет</span></button></div>
  </div>
  <form class="wrap calc" data-calc aria-label="Расчёт аренды">
    <h3>${ty('Во сколько обойдётся на компанию')}</h3>
    <div class="calc-c">
      <div class="seg" role="radiogroup" aria-label="Какой хаммам"><label><input type="radio" name="hall" value="vip" checked><span>VIP-хаммам</span></label><label><input type="radio" name="hall" value="all"><span>Общий целиком</span></label></div>
      <label class="rng"><span>Гостей <output data-g>8</output></span><input type="range" min="1" max="24" value="8" name="guests"></label>
      <label class="rng"><span>Часов <output data-h>3</output></span><input type="range" min="2" max="8" value="3" name="hours"></label>
      <label class="chk"><input type="checkbox" name="room"><span>Комната отдыха, ${rub(1000)} за всё время</span></label>
    </div>
    <div class="calc-s" aria-live="polite"><p class="sum"><b data-sum>${rub(7500)}</b><span>за всю компанию</span></p><p class="per"><b data-per>${rub(938)}</b><span>с человека</span></p><p class="note" data-rule>${ty('2 500 ₽ в час, от двух часов. До 12 гостей без доплаты, дальше 200 ₽ с человека за час.')}</p>${tel('hammam', 'Позвонить в хаммам')}</div>
  </form>
</section>

<section class="mass" id="massage">
  <div class="wrap mass-g">
    <div class="mass-p" data-mass>${[...new Set(D.massage.map(m => m[4]))].map((m, i) => img(m, '', { x: `data-m="${m}"${i ? '' : ' class="on"'}` })).join('')}</div>
    <div class="mass-t">
      <h2>${ty('Можно прийти только на массаж')}</h2>
      <dl>
        <div data-pic="m-classic"><dt data-mp>${rub(2500)}</dt><dd><b>Классический</b><span class="mins" role="radiogroup" aria-label="Длительность классического массажа">${D.classic.map(([m, p], i) => `<label><input type="radio" name="min" value="${p}"${i === 2 ? ' checked' : ''}><span>${m}${N}мин</span></label>`).join('')}</span></dd></div>
        ${MASS.map(([p, l]) => `<div><dt>${rub(p)}</dt><dd>${l.map(([k, n, m]) => `<b data-pic="${m}">${ty(n)}</b>`).join('')}</dd></div>`).join('')}
      </dl>
      <p class="note">${ty('Обёртывание на выбор: со спирулиной, шоколадно-медовое или кокосовое.')}</p>
    </div>
  </div>
</section>

<section class="rest" id="restaurant">
  <div class="rest-top" data-lamp>
    <div class="rest-pic">${img('v:r-lamp', 'Фонари над столами ресторана и вечерний свет в окне', { x: 'data-video="assets/video/lamp.mp4"' })}</div>
    <div class="wrap"><h2>${ty('После пара всегда хочется есть')}</h2><p>${ty('Европейская и авторская кухня, бархатные диваны и фонари над столами. Можно прийти и просто так, без хаммама.')}</p>${tel('rest', 'Позвонить в ресторан')}</div>
  </div>
  <div class="rib" data-rib tabindex="0" role="group" aria-label="Блюда ресторана, прокрутка вбок"><ul>${D.ribbon.map(r => r[0] === 'd' ? `<li class="di">${img('d-' + r[1], D.dishAlt[r[1]])}</li>` : r[0] === 'h' ? `<li class="ha">${img(r[1], r[2])}</li>` : `<li class="qu"><blockquote><p>«${ty(r[1])}»</p><footer>${r[2]}</footer></blockquote></li>`).join('')}</ul></div>
  <div class="wrap rib-b"><button type="button" class="ar" data-dir="-1" aria-label="Назад">${arrow}</button><button type="button" class="ar" data-dir="1" aria-label="Вперёд">${arrow}</button></div>
</section>

<section class="fete" id="fete">
  <div class="fete-s">
    <div class="fete-p" data-arch>${FETE.map(([l, p, a], i) => pic(l, p, a, { x: i === 1 ? 'class="on"' : '' })).join('')}</div>
    <div class="fete-t">
      <h2>${ty('Сколько вас будет?')}</h2>
      <output class="num" data-num for="guests">60</output>
      <div class="hallname" aria-live="polite"><h3 data-hn>Летняя терраса</h3><p data-hd>${ty(D.halls[1].d)}</p></div>
      <div class="scale"><input id="guests" aria-label="Сколько гостей на празднике" type="range" min="2" max="170" value="60" data-guests><div class="ticks" aria-hidden="true"><span style="--x:${(45 - 2) / 168}">45</span><span style="--x:${(70 - 2) / 168}">70</span><span style="--x:1">170</span></div></div>
      <div class="acts"><a class="btn" data-wa href="https://wa.me/79028352210" target="_blank" rel="noopener">Написать про праздник</a><a class="btn ghost" href="tel:${D.tel.fete[0]}">${nb(D.tel.fete[1])}</a></div>
    </div>
  </div>
  <p class="wrap fete-n">${ty('Свадьбы, юбилеи, выпускные и корпоративы под ключ: зал, оформление, звук, свет и спецэффекты. Кнопка откроет WhatsApp банкетного менеджера с готовым сообщением.')}</p>
</section>

<section class="hotel" id="hotel">
  <div class="wrap hotel-h"><h2>${ty('И остаться до утра')}</h2><p>${ty('Девять номеров над хаммамом и рестораном. Стойка работает круглосуточно, заезд с 14:00, выезд до 12:00. С питомцем можно.')}</p></div>
  <div class="acc wrap" data-acc>${D.rooms.map((r, i) => `<button type="button" class="ro${i === 1 ? ' on' : ''}" aria-expanded="${i === 1}"><span class="ro-p">${img(r[4], '')}</span><span class="ro-t"><b>${r[1]}</b><em>${r[2]}</em><span>${r[3]}</span></span></button>`).join('')}</div>
  <div class="wrap hotel-b"><p>${ty('Завтрак, Wi-Fi, кондиционер, своя ванная и бесплатная парковка. На верхний этаж ведёт лестница, лифта нет.')}</p>${tel('main', 'Позвонить в отель')}</div>
</section>

<section class="says" id="reviews">
  <div class="wrap">
    <h2 class="sr">Гости рассказывают</h2>
    <div class="q" data-q aria-live="polite">${D.reviews.map((r, i) => `<blockquote class="${i ? '' : 'on'}" data-t="${r[0]}"><p>«${ty(r[2])}»</p><footer>${r[1]}</footer></blockquote>`).join('')}</div>
    <div class="q-b"><div class="chips" role="group" aria-label="О чём отзывы">${[['', 'Все'], ['h', 'Хаммам'], ['r', 'Ресторан'], ['o', 'Отель'], ['p', 'Праздники']].map(([k, n], i) => `<button type="button" data-f="${k}"${i ? '' : ' class="on"'} aria-pressed="${!i}">${n}</button>`).join('')}</div><div class="ars"><button type="button" class="ar" data-qd="-1" aria-label="Предыдущий отзыв">${arrow}</button><button type="button" class="ar" data-qd="1" aria-label="Следующий отзыв">${arrow}</button></div></div>
  </div>
</section>
</main>

<footer class="fin" id="contacts" data-fin>
  <div class="tank"><canvas aria-hidden="true"></canvas></div>
  <div class="fin-c">
    <div class="wrap">
      <div class="fin-g">
        <div class="fin-l"><h2>${ty('Вода тёплая. Приезжайте')}</h2>
        <ul class="tels"><li><a href="tel:${D.tel.hammam[0]}">${nb(D.tel.hammam[1])}</a><span>Хаммам, с 10:00 до 23:00</span></li><li><a href="tel:${D.tel.main[0]}">${nb(D.tel.main[1])}</a><span>Отель, круглосуточно</span></li><li><a href="tel:${D.tel.rest[0]}">${nb(D.tel.rest[1])}</a><span>Ресторан</span></li><li><a href="tel:${D.tel.fete[0]}">${nb(D.tel.fete[1])}</a><span>Праздники, есть WhatsApp</span></li></ul></div>
        <div class="way">
          <div class="map">${img('map', 'Карта: «Босфор» на улице Космонавта Леонова рядом с зоопарком')}<span class="pin">${seal}</span></div>
          <div><p class="addr">${ty('Пермь, улица Космонавта Леонова, 61')}</p><p>${ty('Рядом с зоопарком, у входа своя парковка. От остановки «Аэропорт Бахаревка» 460 метров пешком.')}</p>
          <div class="acts"><a class="btn" href="https://yandex.ru/maps/?rtext=~57.955486,56.188099&amp;rtt=auto" target="_blank" rel="noopener">Построить маршрут</a><a class="btn ghost" href="https://vk.ru/bosfor59" target="_blank" rel="noopener">ВКонтакте</a></div></div>
        </div>
      </div>
      <p class="legal">${ty('«Босфор», хаммам, ресторан и отель. С 2015 года. Фото из альбомов «Босфора», карта © участники OpenStreetMap')}</p>
    </div>
  </div>
  <p class="giant" aria-hidden="true">Босфор</p>
</footer>
<div class="sheet" hidden></div>`;

const css = rd('css/v2.css');
const js = ['../js/vendor/gsap.min.js', '../js/vendor/ScrollTrigger.min.js', '../js/vendor/Draggable.min.js', '../js/vendor/InertiaPlugin.min.js', '../js/vendor/Flip.min.js', '../js/vendor/lenis.min.js', '../js/water.js', 'js/sea.js', 'js/rooms.js', 'js/vip.js', 'js/tank.js', 'js/main.js'].map(h);
const html = `<!DOCTYPE html>
<html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Босфор, Пермь: турецкий хаммам, ресторан и отель</title><meta name="description" content="${desc}"><meta name="theme-color" content="#061b1d">
<meta property="og:type" content="website"><meta property="og:locale" content="ru_RU"><meta property="og:site_name" content="Босфор"><meta property="og:title" content="Босфор. Турецкий хаммам в Перми"><meta property="og:description" content="${desc}"><meta property="og:url" content="${url}"><meta property="og:image" content="${url}assets/og.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="${url}"><link rel="icon" href="../assets/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="../assets/apple.png">
<link rel="preload" as="font" type="font/woff2" href="assets/fonts/geologica.woff2" crossorigin>
<style>${css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*\n\s*/g, '').trim()}</style>
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'DaySpa', name: 'Босфор', image: url + 'assets/og.jpg', telephone: D.tel.hammam[0], address: { '@type': 'PostalAddress', addressLocality: 'Пермь', streetAddress: 'ул. Космонавта Леонова, 61' }, geo: { '@type': 'GeoCoordinates', latitude: 57.955486, longitude: 56.188099 }, sameAs: ['https://vk.ru/bosfor59'] })}</script>
</head><body><script>document.body.classList.add('js')</script>${body}
<script>window.__P=${JSON.stringify(Object.fromEntries(D.programs.map(p => [p.id, { p: p.p, t: p.t, s: p.s, d: ty(p.d), x: ty(p.x) }])))};window.__H=${JSON.stringify(D.halls.map(x => ({ m: x.max, n: x.n, d: ty(x.d) })))};
(function(){var L=${JSON.stringify(js)},i=0;function n(){if(i<L.length){var s=document.createElement('script');s.src=L[i++];s.onload=n;document.body.appendChild(s)}}function g(){setTimeout(n,60)}document.readyState==='complete'?g():addEventListener('load',g)})()</script>
</body></html>`.replace('<div class="sheet" hidden></div>', '');
fs.writeFileSync('v2/index.html', html.replace(/\n\s+/g, '\n')); console.log('v2/index.html', Math.round(html.length / 1024), 'КБ', (html.match(/[—–]/g) || []).length, 'тире');
