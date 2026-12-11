const $ = s => document.querySelector(s);
const S = { g(k, d) { try { const v = JSON.parse(localStorage.getItem('rd_' + k)); return v ?? d } catch (e) { return d } }, s(k, v) { localStorage.setItem('rd_' + k, JSON.stringify(v)) } };
let books = S.g('books_v2', SEED), users = S.g('users', SEEDUSERS), cart = S.g('cart', []), wish = S.g('wish', []), orders = S.g('orders', []), reviews = S.g('reviews', SEEDREVIEWS), user = S.g('user', null), viewed = S.g('viewed', []);
const save = () => { ['books', 'users', 'cart', 'wish', 'orders', 'reviews', 'user', 'viewed'].forEach(k => S.s(k === 'books' ? 'books_v2' : k, eval(k))) };
const inr = n => '₹' + Math.round(n).toLocaleString('en-IN'), pr = b => Math.round(b.mrp * (1 - b.disc / 100)), esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const find = id => books.find(b => b.id === id);
function cover(b) {
  if (b.img) return b.img; const w = esc(b.title).split(' '), L = []; let c = ''; w.forEach(x => { if ((c + ' ' + x).length > 13 && c) { L.push(c); c = x } else c = c ? c + ' ' + x : x }); L.push(c);
  const t = L.slice(0, 5).map((l, i) => `<text x='100' y='${110 + i * 26}' text-anchor='middle' font-family='Georgia,serif' font-size='20' fill='#F8F6F0'>${l}</text>`).join('');
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 300'><rect width='200' height='300' fill='${b.color}'/><rect x='12' y='12' width='176' height='276' fill='none' stroke='#D8C5A5' stroke-width='1.5'/>${t}<text x='100' y='268' text-anchor='middle' font-family='Georgia,serif' font-size='11' fill='#D8C5A5' letter-spacing='2'>${esc(b.author.toUpperCase())}</text></svg>`)
}
const stars = (r, n) => `<span class="stars">${'★'.repeat(Math.round(r))}${'☆'.repeat(5 - Math.round(r))}<i>${r.toFixed(1)}${n ? ` (${n})` : ''}</i></span>`;
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('show'), 2200) }
const view = h => { $('#app').innerHTML = h; scrollTo(0, 0) };
function card(b) {
  return `<article class="card">${b.sales > 70 ? '<span class="tag">Bestseller</span>' : ''}<button class="wl ${wish.includes(b.id) ? 'on' : ''}" onclick="togWish('${b.id}')" aria-label="Wishlist">♥</button>
<a href="#/book/${b.id}"><img loading="lazy" src="${cover(b)}" alt="${esc(b.title)}"><h4>${esc(b.title)}</h4></a><div class="au">${esc(b.author)}</div>${stars(b.rating)}
<div class="price"><b>${inr(pr(b))}</b><s>${inr(b.mrp)}</s><em>${b.disc}% off</em></div><button class="btn sm" onclick="addCart('${b.id}')" ${b.stock < 1 ? 'disabled' : ''}>${b.stock < 1 ? 'Out of stock' : 'Add to Cart'}</button></article>`
}
function nav() {
  $('#catnav').innerHTML = `<div class="ni"><a href="#/">Home</a></div>` + CATS.slice(0, 8).filter(c => c !== 'Science Fiction' || 1).map(c => c).concat([]).slice(0, 0).join('') +
    ["Fiction", "Non-Fiction", "Mystery & Thriller", "Romance", "Science Fiction", "Business", "Academic", "Kids & Teens"].map(c => `<div class="ni"><a href="#/shop?cat=${encodeURIComponent(c)}">${c}</a><div class="dd"><a href="#/shop?cat=${encodeURIComponent(c)}">All ${c}</a><a href="#/shop?cat=${encodeURIComponent(c)}&sort=new">New in ${c}</a><a href="#/shop?cat=${encodeURIComponent(c)}&sort=pop">Bestselling ${c}</a></div></div>`).join('') +
    `<div class="ni"><a href="#/shop?sort=pop">Bestsellers</a></div><div class="ni"><a href="#/shop?sort=new">New Releases</a></div>`;
  $('#wc').textContent = wish.length; $('#cc').textContent = cart.reduce((a, i) => a + i.qty, 0); $('#acc').textContent = user ? user.name.split(' ')[0] : 'Sign in'
}
function togWish(id) { wish = wish.includes(id) ? wish.filter(x => x !== id) : [...wish, id]; save(); nav(); route(true); toast('Wishlist updated') }
function addCart(id, qty = 1, fmt) { const b = find(id); fmt = fmt || b.formats[0]; const l = cart.find(i => i.id === id && i.fmt === fmt); const n = (l ? l.qty : 0) + qty; if (n > b.stock) return toast('Only ' + b.stock + ' in stock'); l ? l.qty = n : cart.push({ id, qty, fmt }); save(); nav(); toast('Added to cart') }
function doSearch(e) { e.preventDefault(); location.hash = '#/shop?q=' + encodeURIComponent($('#q').value.trim()) }
const qs = () => Object.fromEntries(new URLSearchParams((location.hash.split('?')[1] || '')));
/* ---------- ROUTER ---------- */
let SHOP = { page: 1 };
function route(keep) {
  const p = location.hash.slice(2).split('?')[0].split('/'), r = p[0] || 'home'; $('#modal').innerHTML = ''; document.body.classList.remove('navopen');
  const R = { home, shop, book: () => bookPage(p[1]), cart: cartPage, checkout, account: () => account(p[1]), admin: () => admin(p[1]), page: () => info(p[1]), done: () => doneP(p[1]) };
  const sy = scrollY; (R[r] || home)(); if (keep) scrollTo(0, sy)
}
addEventListener('hashchange', () => route());
/* ---------- HOME ---------- */
function home() {
  const top = [...books].sort((a, b) => b.sales - a.sales), fresh = [...books].sort((a, b) => b.added - a.added);
  const pref = [...new Set([...wish, ...cart.map(i => i.id), ...viewed].map(i => find(i)?.cat))].filter(Boolean);
  const rec = pref.length ? books.filter(b => pref.includes(b.cat) && !wish.includes(b.id)).slice(0, 5) : top.slice(0, 5);
  view(`<section class="hero"><div class="wrap"><div><h1>Find Your Next Favourite Book.</h1><p>Explore stories, discover new perspectives and find books worth keeping.</p><a class="btn gold" href="#/shop">Explore Books</a> <a class="btn alt" href="#/shop?sort=pop">Discover Bestsellers</a></div>
 <div class="fan">${[top[0], top[1], top[2]].map(b => `<img src="${cover(b)}" alt="">`).join('')}</div></div></section>
 <section class="s wrap"><h2 class="t">Shop by Category</h2><div class="cgrid">${CATS.map(c => `<a class="cc" href="#/shop?cat=${encodeURIComponent(c)}"><img src="images/categories/${c.toLowerCase().replace(/[^a-z]+/g, '-')}.svg" alt="">${c}<small>${books.filter(b => b.cat === c).length} titles</small></a>`).join('')}</div></section>
 <section class="s wrap"><h2 class="t">Bestsellers <a href="#/shop?sort=pop">View all</a></h2><div class="car">${top.slice(0, 10).map(card).join('')}</div></section>
 <section class="s wrap"><h2 class="t">New Arrivals <a href="#/shop?sort=new">View All</a></h2><div class="grid">${fresh.slice(0, 5).map(card).join('')}</div></section>
 <section class="s wrap"><h2 class="t">Editor's Picks</h2><div class="pick">${[top[3], top[5], top[8]].map(b => `<div><a href="#/book/${b.id}"><img src="${cover(b)}" alt=""></a><span><h3>${esc(b.title)}</h3><p class="au">by ${esc(b.author)}</p><p>${esc(b.desc)}</p><a class="btn sm alt" href="#/book/${b.id}">View book</a></span></div>`).join('')}</div></section>
 <section class="s wrap"><div class="offers"><a href="#/shop?sort=pop"><h3>Up to 30% off selected books</h3>Limited-time savings across genres.</a><a href="#/shop?cat=Fiction"><h3>Weekend reading collection</h3>Stories for slow Sundays.</a><a href="#/shop?cat=Academic"><h3>Student book deals</h3>Textbooks and references at better prices.</a></div></section>
 <section class="s wrap"><h2 class="t">${pref.length ? 'Recommended for You' : 'Popular Right Now'}</h2><div class="grid">${rec.map(card).join('')}</div></section>
 <section class="s wrap"><h2 class="t">Reading Collections</h2><div class="cgrid">${[["Books for Beginners", "cat=Kids %26 Teens"], ["Must-Read Classics", "cat=Fiction"], ["Best Business Books", "cat=Business"], ["Popular Programming Books", "q=code"], ["Weekend Reads", "cat=Romance"]].map(c => `<a class="cc" href="#/shop?${c[1]}">${c[0]}</a>`).join('')}</div></section>
 <section class="s wrap"><h2 class="t">What Readers Say</h2><div class="rev">${reviews.slice(0, 3).map(r => `<blockquote>${stars(r.rating)}<p>“${esc(r.text)}”</p><b>${esc(r.name)}</b></blockquote>`).join('')}</div></section>
 <section class="news"><h2>Stay Inspired. Stay Reading.</h2><p>New releases and reading lists, once a week.</p><form onsubmit="event.preventDefault();toast('Subscribed. Check your inbox soon.');this.reset()"><input type="email" required placeholder="Your email address"><button class="btn gold">Subscribe</button></form></section>`)
}
/* ---------- SHOP ---------- */
function shop() { const q = qs(); SHOP = { cat: q.cat || '', q: q.q || '', sort: q.sort || 'pop', author: '', maxp: 1000, rate: 0, fmt: '', avail: false, pub: '', page: 1, ...(SHOP.keep ? SHOP : {}) }; SHOP.keep = 0; view('<div class="loading">Loading books…</div>'); setTimeout(drawShop, 200) }
function drawShop() {
  const authors = [...new Set(books.map(b => b.author))].sort(), pubs = [...new Set(books.map(b => b.publisher))].sort();
  view(`<div class="wrap shop"><aside class="side"><h3>Filters</h3><h5>Category</h5><select onchange="sf('cat',this.value)"><option value="">All</option>${CATS.map(c => `<option ${SHOP.cat === c ? 'selected' : ''}>${c}</option>`).join('')}</select>
 <h5>Author</h5><select onchange="sf('author',this.value)"><option value="">All</option>${authors.map(a => `<option ${SHOP.author === a ? 'selected' : ''}>${esc(a)}</option>`).join('')}</select>
 <h5>Max price: <span id="pv">${inr(SHOP.maxp)}</span></h5><input type="range" min="200" max="1000" step="50" value="${SHOP.maxp}" oninput="$('#pv').textContent=inr(this.value)" onchange="sf('maxp',+this.value)" style="width:100%">
 <h5>Customer rating</h5><select onchange="sf('rate',+this.value)">${[[0, 'Any'], [4, '4★ & up'], [4.5, '4.5★ & up']].map(r => `<option value="${r[0]}" ${SHOP.rate == r[0] ? 'selected' : ''}>${r[1]}</option>`).join('')}</select>
 <h5>Format</h5><select onchange="sf('fmt',this.value)"><option value="">Any</option>${['Paperback', 'Hardcover', 'eBook'].map(f => `<option ${SHOP.fmt === f ? 'selected' : ''}>${f}</option>`).join('')}</select>
 <h5>Publisher</h5><select onchange="sf('pub',this.value)"><option value="">All</option>${pubs.map(p => `<option ${SHOP.pub === p ? 'selected' : ''}>${esc(p)}</option>`).join('')}</select>
 <h5>Availability</h5><label><input type="checkbox" ${SHOP.avail ? 'checked' : ''} onchange="sf('avail',this.checked)"> In stock only</label><p><button class="btn sm alt" onclick="location.hash='#/shop'">Reset</button></p></aside>
 <div id="res"></div></div>`); drawRes()
}
function sf(k, v) { SHOP[k] = v; SHOP.page = 1; SHOP.keep = 1; drawRes() }
function drawRes() {
  const s = SHOP, ql = s.q.toLowerCase().replace(/-/g, ''); let r = books.filter(b => (!s.cat || b.cat === s.cat) && (!s.author || b.author === s.author) && pr(b) <= s.maxp && b.rating >= s.rate && (!s.fmt || b.formats.includes(s.fmt)) && (!s.pub || b.publisher === s.pub) && (!s.avail || b.stock > 0) && (!ql || (b.title + b.author + b.cat + b.publisher).toLowerCase().includes(ql) || b.isbn.includes(ql)));
  const so = { pop: (a, b) => b.sales - a.sales, new: (a, b) => b.added - a.added, lo: (a, b) => pr(a) - pr(b), hi: (a, b) => pr(b) - pr(a), rate: (a, b) => b.rating - a.rating }; r.sort(so[s.sort]);
  const n = s.page * 12; $('#res').innerHTML = `<div class="bar"><h2 style="margin:0">${s.q ? `Results for “${esc(s.q)}”` : s.cat || 'All Books'} <small style="font:14px Inter;color:var(--grey)">${r.length} books</small></h2><select onchange="sf('sort',this.value)">${[['pop', 'Popularity'], ['new', 'Newest arrivals'], ['lo', 'Price: low to high'], ['hi', 'Price: high to low'], ['rate', 'Highest rated']].map(o => `<option value="${o[0]}" ${s.sort === o[0] ? 'selected' : ''}>${o[1]}</option>`).join('')}</select></div>
 ${r.length ? `<div class="grid">${r.slice(0, n).map(card).join('')}</div>` : '<div class="box">No books match these filters. Try removing a filter or searching a different title, author or ISBN.</div>'}
 ${r.length > n ? '<div class="pages"><button class="btn alt" onclick="SHOP.page++;SHOP.keep=1;drawRes()">Load more</button></div>' : ''}`
}
/* ---------- PRODUCT ---------- */
let PD = {};
function bookPage(id) {
  const b = find(id); if (!b) return view('<div class="wrap box">Book not found. <a href="#/shop">Browse books</a></div>'); viewed = [id, ...viewed.filter(x => x !== id)].slice(0, 10); save(); PD = { fmt: b.formats[0], q: 1 };
  const rv = reviews.filter(r => r.book === id), rel = books.filter(x => x.cat === b.cat && x.id !== id).slice(0, 4);
  view(`<div class="wrap pd"><div><div class="zoomw"><img class="main" src="${cover(b)}" alt="${esc(b.title)}"></div><div class="thumbs"><img src="${cover(b)}" alt=""><img src="${cover({ ...b, color: '#292929' })}" alt=""></div><p><button class="btn sm alt" onclick="preview('${id}')">Preview pages</button></p></div>
 <div><h1>${esc(b.title)}</h1><p>by <b>${esc(b.author)}</b></p>${stars(b.rating, b.reviews + rv.length)}<div class="price" style="font-size:20px"><b>${inr(pr(b))}</b><s>${inr(b.mrp)}</s><em>${b.disc}% off</em></div>
 <p class="${b.stock > 0 ? 'ok' : 'err'}">${b.stock > 5 ? 'In stock' : b.stock > 0 ? 'Only ' + b.stock + ' left' : 'Out of stock'}</p><b>Format</b><div class="opt">${b.formats.map(f => `<button class="${f === PD.fmt ? 'on' : ''}" onclick="PD.fmt='${f}';this.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===this))">${f}</button>`).join('')}</div>
 <div class="q"><button onclick="PD.q=Math.max(1,PD.q-1);$('#pq').textContent=PD.q">−</button><span id="pq">1</span><button onclick="PD.q=Math.min(${b.stock},PD.q+1);$('#pq').textContent=PD.q">+</button></div>
 <button class="btn" onclick="addCart('${id}',PD.q,PD.fmt)" ${b.stock < 1 ? 'disabled' : ''}>Add to Cart</button> <button class="btn gold" onclick="addCart('${id}',PD.q,PD.fmt);location.hash='#/checkout'" ${b.stock < 1 ? 'disabled' : ''}>Buy Now</button> <button class="btn alt" onclick="togWish('${id}')">${wish.includes(id) ? 'Remove from wishlist' : '♡ Wishlist'}</button>
 <h3 style="margin-top:28px">About this book</h3><p>${esc(b.desc)}</p><h3>About the author</h3><p>${esc(b.author_bio)}</p>
 <div class="meta"><span>ISBN</span>${b.isbn}<span>Publisher</span>${esc(b.publisher)}<span>Published</span>${b.date}<span>Language</span>${b.lang}<span>Pages</span>${b.pages}<span>Category</span>${b.cat}</div></div></div>
 <div class="wrap"><h2>Customer Reviews</h2>${rv.map(r => `<div class="box">${stars(r.rating)} <b>${esc(r.name)}</b>${r.verified ? ' <small class="ok">Verified buyer</small>' : ''}<p>${esc(r.text)}</p></div>`).join('') || '<p>No reviews yet.</p>'}
 <div class="box"><h3>Write a review</h3><div class="f"><select id="rr">${[5, 4, 3, 2, 1].map(n => `<option>${n}</option>`).join('')}</select><input id="rt" placeholder="Share your thoughts"></div><p><button class="btn sm" onclick="addReview('${id}')">Submit review</button> <small>Only verified customers who bought this book can review.</small></p></div>
 <h2>Related books</h2><div class="grid">${rel.map(card).join('')}</div></div>`)
}
function preview(id) { const b = find(id); $('#modal').innerHTML = `<div class="mb"><h3>${esc(b.title)}: sample</h3><p style="white-space:pre-line;font-family:Georgia,serif">${esc(b.preview)}</p><button class="btn" onclick="$('#modal').innerHTML=''">Close</button></div>` }
function addReview(id) { if (!user) return location.hash = '#/account'; const ok = orders.some(o => o.email === user.email && o.items.some(i => i.id === id)); if (!ok) return toast('Only verified buyers can review this book'); const t = $('#rt').value.trim(); if (!t) return toast('Write a few words first'); reviews.push({ name: user.name, rating: +$('#rr').value, text: t, book: id, verified: 1 }); save(); toast('Review posted'); route(true) }
/* ---------- CART ---------- */
function totals() { const sub = cart.reduce((a, i) => a + find(i.id).mrp * i.qty, 0), pay = cart.reduce((a, i) => a + pr(find(i.id)) * i.qty, 0), cd = S.g('coupon', ''), cp = cd === 'READORA10' ? Math.round(pay * .1) : 0, ship = pay - cp >= 499 || !pay ? 0 : 49; return { sub, disc: sub - pay, cp, ship, total: pay - cp + ship, cd } }
function cartPage() {
  if (!cart.length) return view('<div class="wrap box" style="margin:40px auto;text-align:center"><h2>Your cart is empty</h2><a class="btn" href="#/shop">Browse books</a></div>'); const t = totals();
  view(`<div class="wrap two"><div class="box"><h2>Shopping Cart</h2>${cart.map((i, x) => { const b = find(i.id); return `<div class="row"><img src="${cover(b)}" alt=""><div><b>${esc(b.title)}</b><br><small>${i.fmt} · ${inr(pr(b))}</small></div><div class="q"><button onclick="qty(${x},-1)">−</button><span>${i.qty}</span><button onclick="qty(${x},1)">+</button></div><b>${inr(pr(b) * i.qty)}</b><button class="btn sm alt" onclick="cart.splice(${x},1);save();nav();cartPage()">Remove</button></div>` }).join('')}</div>${sumBox(t)}<a class="btn" style="width:100%;text-align:center;margin-top:14px;display:block" href="#/checkout">Proceed to Checkout</a></div>`.replace('</div></div><div class="box sum">', '</div><div><div class="box sum">') + '</div>')
}
function sumBox(t) {
  return `<div class="box sum"><h3>Order Summary</h3><p><span>Subtotal (MRP)</span>${inr(t.sub)}</p><p><span>Discount</span>−${inr(t.disc)}</p>${t.cp ? `<p><span>Coupon READORA10</span>−${inr(t.cp)}</p>` : ''}<p><span>Shipping</span>${t.ship ? inr(t.ship) : 'Free'}</p><p class="tot"><span>Total</span>${inr(t.total)}</p>
 <div style="display:flex;gap:6px"><input id="cp" placeholder="Coupon code" style="flex:1;padding:8px" value="${t.cd}"><button class="btn sm" onclick="applyC()">Apply</button></div></div>`
}
function applyC() { const c = $('#cp').value.trim().toUpperCase(); if (c && c !== 'READORA10') return toast('Invalid coupon code'); S.s('coupon', c); toast(c ? 'Coupon applied' : 'Coupon removed'); route() }
function qty(x, d) { const i = cart[x], b = find(i.id), n = i.qty + d; if (n < 1) return; if (n > b.stock) return toast('Only ' + b.stock + ' in stock'); i.qty = n; save(); nav(); cartPage() }
/* ---------- CHECKOUT ---------- */
function checkout() {
  if (!cart.length) return location.hash = '#/cart'; const t = totals(), u = user || {};
  view(`<div class="wrap two"><div><div class="box"><h2>Checkout</h2><div class="f" id="cf"><div><label>Full name</label><input id="n" value="${esc(u.name || '')}"></div><div><label>Email</label><input id="e" type="email" value="${esc(u.email || '')}"></div><div><label>Phone (10 digits)</label><input id="p"></div><div><label>PIN code</label><input id="z"></div><div class="full"><label>Address</label><input id="a"></div><div><label>City</label><input id="c"></div><div><label>State</label><input id="s"></div>
 <div class="full"><label>Delivery method</label><select id="d"><option value="0">Standard (4–6 days)</option><option value="99">Express (1–2 days) +₹99</option></select></div>
 <div class="full"><label>Payment method</label><select id="m"><option>UPI</option><option>Debit/Credit Card</option><option>Net Banking</option><option>Cash on Delivery</option></select></div></div>
 <div class="note">Simulated payment: this is a demo store. No real money is charged and no real transaction takes place.</div><p id="er" class="err"></p><button class="btn" id="pb" onclick="placeOrder()">Place order (simulated payment)</button></div></div><div>${sumBox(t)}</div></div>`)
}
function placeOrder() {
  const v = id => $('#' + id).value.trim(), er = []; if (v('n').length < 2) er.push('Enter your full name.'); if (!/^\S+@\S+\.\S+$/.test(v('e'))) er.push('Enter a valid email.'); if (!/^[6-9]\d{9}$/.test(v('p'))) er.push('Enter a valid 10-digit mobile number.'); if (!/^\d{6}$/.test(v('z'))) er.push('Enter a 6-digit PIN code.'); if (v('a').length < 5 || !v('c') || !v('s')) er.push('Complete the address, city and state.');
  $('#er').innerHTML = er.join('<br>'); if (er.length) return; const t = totals(), ex = +v('d'), b = $('#pb'); b.disabled = true; b.textContent = 'Processing simulated payment…';
  setTimeout(() => {
    const o = { id: 'RD' + Date.now().toString().slice(-8), email: v('e'), name: v('n'), items: cart.map(i => ({ ...i, title: find(i.id).title, price: pr(find(i.id)) })), total: t.total + ex, status: 'Pending', date: new Date().toISOString().slice(0, 10), addr: `${v('a')}, ${v('c')}, ${v('s')} ${v('z')}`, payment: $('#m').value + ' (simulated)' };
    cart.forEach(i => find(i.id).stock -= i.qty); orders.unshift(o); cart = []; S.s('coupon', ''); save(); nav(); location.hash = '#/done/' + o.id
  }, 1200)
}
function doneP(id) { view(`<div class="wrap box narrow" style="text-align:center"><h2>Thank you for your order</h2><p>Order <b>${id}</b> was placed (simulated payment). We'll email updates as it ships.</p><a class="btn" href="#/account/orders">Track order</a> <a class="btn alt" href="#/shop">Keep browsing</a></div>`) }
/* ---------- ACCOUNT ---------- */
const jwt = u => btoa(JSON.stringify({ alg: 'demo' })) + '.' + btoa(JSON.stringify({ sub: u.email, exp: Date.now() + 864e5 })) + '.demo-signature';
function account(tab) {
  if (!user) return authPage(); tab = tab || 'profile'; const mine = orders.filter(o => o.email === user.email);
  const T = [['profile', 'My Profile'], ['orders', 'My Orders'], ['wishlist', 'My Wishlist'], ['addresses', 'Saved Addresses'], ['tracking', 'Order Tracking'], ['settings', 'Account Settings']];
  const body = {
    profile: `<div class="box"><h3>${esc(user.name)}</h3><p>${esc(user.email)}<br>Member since ${user.joined || '2026'}</p></div>`,
    orders: `<table><tr><th>Order</th><th>Date</th><th>Total</th><th>Status</th></tr>${mine.map(o => `<tr><td>${o.id}</td><td>${o.date}</td><td>${inr(o.total)}</td><td>${o.status}${o.status === 'Pending' ? ` <a href="#" onclick="cancelO('${o.id}');return false">Cancel</a>` : ''}</td></tr>`).join('') || '<tr><td colspan=4>No orders yet.</td></tr>'}</table>`,
    wishlist: wish.length ? `<div class="grid">${wish.map(find).filter(Boolean).map(card).join('')}</div>` : '<div class="box">Your wishlist is empty.</div>',
    addresses: `<div class="box">${mine.length ? [...new Set(mine.map(o => o.addr))].map(a => `<p>${esc(a)}</p>`).join('') : 'Addresses from your orders will be saved here.'}</div>`,
    tracking: mine.map(o => { const st = ['Pending', 'Processing', 'Shipped', 'Delivered'], i = Math.max(st.indexOf(o.status), 0); return `<div class="box"><b>${o.id}</b>${o.status === 'Cancelled' ? ' <span class="err">Cancelled</span>' : `<p>${st.map((s, x) => `<span style="color:${x <= i ? '#182B49' : '#aaa'};font-weight:${x <= i ? 700 : 400}">${x <= i ? '●' : '○'} ${s}</span>`).join(' &nbsp;— ')}</p>`}</div>` }).join('') || '<div class="box">No orders to track.</div>',
    settings: `<div class="box f"><div><label>Name</label><input id="sn" value="${esc(user.name)}"></div><div><label>New password</label><input id="sp" type="password"></div><div class="full"><button class="btn" onclick="saveSet()">Save changes</button> <button class="btn alt" onclick="user=null;save();nav();location.hash='#/'">Log out</button></div></div>`
  }[tab];
  view(`<div class="wrap" style="padding:30px 20px"><h2>My Account</h2>${user.role === 'admin' ? '<p><a class="btn sm" href="#/admin">Open admin dashboard</a></p>' : ''}<div class="tabs">${T.map(t => `<a class="${t[0] === tab ? 'on' : ''}" href="#/account/${t[0]}">${t[1]}</a>`).join('')}</div>${body}</div>`)
}
function cancelO(id) { const o = orders.find(x => x.id === id); o.status = 'Cancelled'; o.items.forEach(i => { const b = find(i.id); if (b) b.stock += i.qty }); save(); toast('Order cancelled'); route(true) }
function saveSet() { user.name = $('#sn').value || user.name; const u = users.find(x => x.email === user.email); u.name = user.name; if ($('#sp').value.length >= 6) u.password = $('#sp').value; save(); nav(); toast('Saved') }
let AM = 'login';
function authPage() {
  view(`<div class="box narrow"><h2>${{ login: 'Sign in', reg: 'Create account', forgot: 'Reset password' }[AM]}</h2><div class="f" style="grid-template-columns:1fr">${AM === 'reg' ? '<input id="an" placeholder="Full name">' : ''}<input id="ae" type="email" placeholder="Email">${AM !== 'forgot' ? '<input id="ap" type="password" placeholder="Password (min 6 characters)">' : ''}${AM === 'forgot' ? '<input id="ap" type="password" placeholder="New password (min 6 characters)">' : ''}</div><p id="ar" class="err"></p>
 <button class="btn" onclick="auth()">${{ login: 'Sign in', reg: 'Create account', forgot: 'Reset password' }[AM]}</button><p class="sm"><a href="#" onclick="AM='reg';authPage();return false">Create account</a> · <a href="#" onclick="AM='login';authPage();return false">Sign in</a> · <a href="#" onclick="AM='forgot';authPage();return false">Forgot password?</a></p><p class="note">Demo admin: admin@readora.com / admin123. Data is stored in this browser only.</p></div>`)
}
function auth() {
  const e = $('#ae').value.trim().toLowerCase(), p = $('#ap').value, er = m => $('#ar').textContent = m; if (!/^\S+@\S+\.\S+$/.test(e)) return er('Enter a valid email.'); if (p.length < 6) return er('Password must be at least 6 characters.'); let u = users.find(x => x.email === e);
  if (AM === 'reg') { if (u) return er('An account with this email already exists.'); const n = $('#an').value.trim(); if (n.length < 2) return er('Enter your name.'); u = { name: n, email: e, password: p, role: 'customer', joined: new Date().toISOString().slice(0, 10) }; users.push(u) }
  else if (AM === 'forgot') { if (!u) return er('No account found for this email.'); u.password = p; toast('Password reset. Please sign in.'); AM = 'login'; save(); return authPage() }
  else if (!u || u.password !== p) return er('Incorrect email or password.');
  user = { name: u.name, email: u.email, role: u.role, joined: u.joined, token: jwt(u) }; save(); nav(); toast('Welcome, ' + u.name.split(' ')[0]); location.hash = u.role === 'admin' ? '#/admin' : '#/account'
}
/* ---------- ADMIN ---------- */
function admin(tab) {
  if (!user || user.role !== 'admin') { return view('<div class="wrap box narrow">Admin access only. <a href="#/account">Sign in as admin</a></div>') } tab = tab || 'stats';
  const rev = orders.filter(o => o.status !== 'Cancelled').reduce((a, o) => a + o.total, 0), T = [['stats', 'Overview'], ['books', 'Books'], ['orders', 'Orders'], ['customers', 'Customers'], ['reports', 'Reports']];
  const pop = {}; orders.forEach(o => o.items.forEach(i => pop[i.title] = (pop[i.title] || 0) + i.qty)); const mon = {}; orders.forEach(o => mon[o.date.slice(0, 7)] = (mon[o.date.slice(0, 7)] || 0) + o.total);
  const B = {
    stats: `<div class="stats"><div><b>${inr(rev)}</b>Total revenue</div><div><b>${orders.length}</b>Total orders</div><div><b>${users.filter(u => u.role === 'customer').length}</b>Customers</div><div><b>${books.length}</b>Books</div><div><b>${orders.filter(o => o.status === 'Pending').length}</b>Pending orders</div><div><b>${books.filter(b => b.stock < 5).length}</b>Low stock</div></div>`,
    books: `<div class="box"><h3>Add book</h3><div class="f"><input id="bt" placeholder="Title"><input id="ba" placeholder="Author"><select id="bc">${CATS.map(c => `<option>${c}</option>`).join('')}</select><input id="bm" type="number" placeholder="MRP ₹"><input id="bd" type="number" placeholder="Discount %"><input id="bs" type="number" placeholder="Stock"><input id="bi" type="file" accept="image/*" class="full"></div><p><button class="btn sm" onclick="addBook()">Add book</button></p></div>
 <table><tr><th>Title</th><th>MRP</th><th>Disc %</th><th>Stock</th><th></th></tr>${books.map(b => `<tr><td>${esc(b.title)}</td><td><input type="number" value="${b.mrp}" style="width:80px" onchange="upd('${b.id}','mrp',this.value)"></td><td><input type="number" value="${b.disc}" style="width:60px" onchange="upd('${b.id}','disc',this.value)"></td><td><input type="number" value="${b.stock}" style="width:70px" onchange="upd('${b.id}','stock',this.value)"></td><td><a href="#" onclick="if(confirm('Delete this book?')){books=books.filter(x=>x.id!=='${b.id}');save();admin('books')}return false">Delete</a></td></tr>`).join('')}</table>`,
    orders: `<table><tr><th>Order</th><th>Customer</th><th>Total</th><th>Status</th></tr>${orders.map(o => `<tr><td>${o.id}</td><td>${esc(o.name)}<br><small>${esc(o.email)}</small></td><td>${inr(o.total)}</td><td><select onchange="orders.find(x=>x.id==='${o.id}').status=this.value;save();toast('Status updated')">${['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map(s => `<option ${o.status === s ? 'selected' : ''}>${s}</option>`).join('')}</select></td></tr>`).join('') || '<tr><td colspan=4>No orders yet.</td></tr>'}</table>`,
    customers: `<table><tr><th>Name</th><th>Email</th><th>Role</th><th></th></tr>${users.map(u => `<tr><td>${esc(u.name)}</td><td>${esc(u.email)}</td><td>${u.role}</td><td>${u.role === 'customer' ? `<a href="#" onclick="users=users.filter(x=>x.email!=='${u.email}');save();admin('customers');return false">Remove</a>` : ''}</td></tr>`).join('')}</table>`,
    reports: `<div class="two" style="padding:0"><div><h3>Popular books</h3><table>${Object.entries(pop).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<tr><td>${esc(k)}</td><td>${v} sold</td></tr>`).join('') || '<tr><td>No sales yet.</td></tr>'}</table><h3>Monthly revenue</h3><table>${Object.entries(mon).map(([k, v]) => `<tr><td>${k}</td><td>${inr(v)}</td></tr>`).join('') || '<tr><td>No revenue yet.</td></tr>'}</table></div><div><h3>Inventory</h3><table>${books.filter(b => b.stock < 10).map(b => `<tr><td>${esc(b.title)}</td><td class="err">${b.stock} left</td></tr>`).join('') || '<tr><td>All stocked.</td></tr>'}</table></div></div>`
  }[tab];
  view(`<div class="wrap" style="padding:30px 20px"><h2>Admin Dashboard</h2><div class="tabs">${T.map(t => `<a class="${t[0] === tab ? 'on' : ''}" href="#/admin/${t[0]}">${t[1]}</a>`).join('')}</div>${B}</div>`)
}
function upd(id, k, v) { find(id)[k] = +v; save(); toast('Saved') }
function addBook() {
  const v = i => $('#' + i).value, t = v('bt').trim(), a = v('ba').trim(); if (!t || !a || !(+v('bm') > 0)) return toast('Title, author and MRP are required');
  const mk = img => { books.unshift({ id: 'b' + Date.now(), title: t, author: a, cat: v('bc'), mrp: +v('bm'), disc: Math.min(+v('bd') || 0, 90), rating: 4, reviews: 0, publisher: 'READORA Select', pages: 200, isbn: '978' + Date.now().toString().slice(-10), date: new Date().toISOString().slice(0, 10), lang: 'English', stock: +v('bs') || 10, formats: ['Paperback'], color: COLORS[CATS.indexOf(v('bc'))], desc: BLURB, author_bio: a + ' is an author published by READORA.', added: books.length + 1, sales: 0, preview: 'Sample pages coming soon.', img }); save(); toast('Book added'); admin('books') };
  const f = $('#bi').files[0]; if (f) { const r = new FileReader(); r.onload = () => mk(r.result); r.readAsDataURL(f) } else mk()
}
/* ---------- INFO PAGES ---------- */
function info(k) {
  const P = { about: ['About READORA', 'READORA is an independent online bookstore built for curious readers. Every page has a story.'], contact: ['Contact Us', 'Email hello@readora.example. We reply within one business day.'], faq: ['Frequently Asked Questions', 'Orders ship within 2 days. Pay via UPI, card, net banking or cash on delivery. Use code READORA10 for 10% off.'], shipping: ['Shipping Information', 'Free shipping above ₹499. Otherwise ₹49. Express delivery is ₹99.'], returns: ['Returns and Refunds', 'Return unread books within 7 days of delivery for a full refund.'], privacy: ['Privacy Policy', 'We store only what we need to fulfil your order and never sell your data.'], terms: ['Terms and Conditions', 'By using READORA you agree to fair use of the site and our return policy.'], social: ['Follow READORA', 'Our social profiles are coming soon.'] }[k] || ['Page not found', 'This page does not exist.'];
  view(`<div class="wrap box narrow" style="max-width:720px"><h2>${P[0]}</h2><p>${P[1]}</p><a class="btn" href="#/">Back to home</a></div>`)
}
nav(); route();
