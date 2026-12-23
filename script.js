const $ = id => document.getElementById(id);

// ---------- 메뉴: 보고 있는 섹션 표시, 휴대폰 메뉴 열고 닫기 ----------
const links = [...document.querySelectorAll('.menu a')];
const secs = ['about', 'works', 'guestbook'].map($);
function mark() {
  const end = scrollY > 0 && innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
  const now = end ? secs[2] : secs.findLast(s => s.getBoundingClientRect().top < innerHeight * .35) || secs[0];
  const id = scrollY < 10 ? 'about' : now.id;
  links.forEach(a => {
    const on = a.getAttribute('href') === '#' + id;
    a.classList.toggle('active', on);
    if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
  });
}
addEventListener('scroll', mark, { passive: true });
addEventListener('resize', mark);
function openMenu(open) {
  $('menu').classList.toggle('open', open);
  $('menuBtn').setAttribute('aria-expanded', open);
}
$('menuBtn').onclick = () => openMenu(!$('menu').classList.contains('open'));
links.forEach(a => a.addEventListener('click', () => openMenu(false)));
addEventListener('keydown', e => {
  if (e.key === 'Escape' && $('menu').classList.contains('open')) { openMenu(false); $('menuBtn').focus(); }
});

// ---------- 작품: 개수, 검색, 분류 ----------
const cards = [...document.querySelectorAll('.card')];
const tabs = [...document.querySelectorAll('.filter button')];
const soon = cards.filter(c => c.dataset.cat === 'soon').length;
$('nAll').textContent = cards.length;
$('nDone').textContent = cards.length - soon;
$('nSoon').textContent = soon;

let cat = 'all';
function filter() {
  const q = $('search').value.trim().toLowerCase();
  let shown = 0;
  cards.forEach(c => {
    const text = (c.dataset.search + ' ' + c.querySelector('.body').textContent).toLowerCase();
    c.hidden = !((cat === 'all' || c.dataset.cat === cat) && text.includes(q));
    if (!c.hidden) shown++;
  });
  $('grid').hidden = !shown;
  $('nomatch').hidden = !!shown;
}
function pick(next) {
  cat = next;
  tabs.forEach(t => t.setAttribute('aria-pressed', t.dataset.cat === cat));
  filter();
}
tabs.forEach(t => { t.onclick = () => pick(t.dataset.cat); });
$('search').addEventListener('input', () => {
  filter();
  // 좁은 화면은 검색창이 고정돼 있지 않아서, 입력 중에 옮기면 검색창이 사라진다
  if ($('search').value.trim() && matchMedia('(min-width: 1100px)').matches) $('works').scrollIntoView();
});
$('search').addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.isComposing) { $('search').blur(); $('works').scrollIntoView(); }
});
$('resetBtn').onclick = () => { $('search').value = ''; pick('all'); tabs[0].focus(); };

// ---------- 방명록 (이 브라우저에 저장) ----------
const KEY = 'portfolio-guestbook';
let items = [];
try { items = JSON.parse(localStorage.getItem(KEY)) || []; } catch {}

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(items)); }
  catch { alert('이 브라우저에서는 글을 저장할 수 없어요. 새로고침하면 사라져요.'); }
}

function render() {
  $('gbCount').textContent = items.length;
  $('gbList').innerHTML = items.length ? '' : '<li class="empty">아직 남겨진 글이 없어요. 첫 소감을 남겨 보세요!</li>';
  items.forEach(it => {
    const li = document.createElement('li');
    li.innerHTML = '<div><b></b><time></time><p></p></div><button type="button"><svg class="ic" aria-hidden="true"><use href="#i-trash"/></svg></button>';
    li.querySelector('b').textContent = it.name;
    li.querySelector('time').textContent = new Date(it.at).toLocaleDateString('ko-KR');
    li.querySelector('p').textContent = it.msg;
    const del = li.querySelector('button');
    del.setAttribute('aria-label', it.name + '님의 글 삭제');
    del.onclick = () => {
      if (!confirm('이 글을 삭제할까요?')) return;
      items = items.filter(x => x !== it);
      save(); render();
    };
    $('gbList').append(li);
  });
}

$('gbForm').addEventListener('submit', e => {
  e.preventDefault();
  const name = $('gbName').value.trim(), msg = $('gbMsg').value.trim();
  if (!name || !msg) return;
  items.unshift({ name, msg, at: Date.now() });
  save(); render();
  $('gbMsg').value = '';
});
$('cheerBtn').addEventListener('click', () => $('gbName').focus({ preventScroll: true }));

render();
mark();
