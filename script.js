// ---------- 메뉴: 보고 있는 섹션 표시 ----------
const links = [...document.querySelectorAll('.menu a')];
const spy = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (en.isIntersecting) links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id));
  });
}, { rootMargin: '-40% 0px -55% 0px' });
['about', 'works', 'guestbook'].forEach(id => spy.observe(document.getElementById(id)));

// ---------- 작품 검색 ----------
const cards = [...document.querySelectorAll('.card')];
document.getElementById('search').addEventListener('input', e => {
  const q = e.target.value.trim().toLowerCase();
  let shown = 0;
  cards.forEach(c => {
    const ok = !q || (c.dataset.search + ' ' + c.textContent).toLowerCase().includes(q);
    c.style.display = ok ? '' : 'none';
    if (ok) shown++;
  });
  document.getElementById('nomatch').style.display = shown ? 'none' : 'block';
  if (q) document.getElementById('works').scrollIntoView({ behavior: 'smooth', block: 'start' });
});

// ---------- 방명록 (이 브라우저에 저장) ----------
const KEY = 'portfolio-guestbook';
const COLORS = ['#3d8f98', '#6a74b8', '#c98a5a', '#5b8a6e', '#b0607a', '#4f6f8f'];
const list = document.getElementById('gbList');
const load = () => JSON.parse(localStorage.getItem(KEY) || '[]');
const save = items => localStorage.setItem(KEY, JSON.stringify(items));

function render() {
  const items = load();
  document.getElementById('gbCount').textContent = items.length;
  list.innerHTML = '';
  if (!items.length) {
    list.innerHTML = '<li class="empty">아직 남겨진 글이 없어요. 첫 번째 방문자가 되어 주세요!</li>';
    return;
  }
  items.forEach((it, i) => {
    const li = document.createElement('li');
    li.innerHTML = '<div class="gb-av"></div><div class="gb-main"><div class="gb-head"><b></b><time></time></div><div class="gb-msg"></div></div><button class="gb-del" title="삭제">삭제</button>';
    const av = li.querySelector('.gb-av');
    av.textContent = it.name.charAt(0);
    av.style.background = COLORS[[...it.name].reduce((s, ch) => s + ch.charCodeAt(0), 0) % COLORS.length];
    li.querySelector('b').textContent = it.name;
    li.querySelector('time').textContent = new Date(it.at).toLocaleString('ko-KR');
    li.querySelector('.gb-msg').textContent = it.msg;
    li.querySelector('.gb-del').onclick = () => {
      if (confirm('이 글을 삭제할까요?')) { const a = load(); a.splice(i, 1); save(a); render(); }
    };
    list.appendChild(li);
  });
}

document.getElementById('gbForm').addEventListener('submit', e => {
  e.preventDefault();
  const name = gbName.value.trim(), msg = gbMsg.value.trim();
  if (!name || !msg) return;
  const items = load();
  items.unshift({ name, msg, at: Date.now() });
  save(items);
  gbMsg.value = '';
  render();
});

render();
