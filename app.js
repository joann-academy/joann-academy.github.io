const el = id => document.getElementById(id);
const won = value => value.toLocaleString('ko-KR') + '원';
const products = [...foundationCourses, ...courses, ...packs];
const product = id => products.find(item => item.id === id);
const types = ['전체', 'LC', 'RC', '특강'];
const navGroups = [
  ['토익 강의', 'courses', [['전체 강의','courses'],['기초영문법','grammar'],['600+ 입문','toeic-600'],['700+ 기본','toeic-700'],['800+ 중급','toeic-800'],['900+ 고득점','toeic-900'],['950+ 최상위','toeic-950'],['LC 듣기','lc'],['RC 읽기','rc'],['어휘·모의고사','special']]],
  ['통합 패키지','packages',[['패키지 비교','packages'],...packs.map(pack=>[pack.title,'course-'+pack.id])]],
  ['학습 지원','roadmap',[['목표 점수별 로드맵','roadmap'],['레벨 진단','diagnosis'],['무료 연습 전체','practice'],['LC 듣기 연습','practice-lc'],['RC 읽기 연습','practice-rc'],['어휘 연습','practice-voca']]],
  ['토익 자료실','test-format',[['시험 구성·파트별 가이드','test-format'],['2주·4주 학습 플래너','planner'],['상황별 핵심 어휘','vocab'],['공식 시험 일정·접수','exam']]],
  ['학원 소개','about',[['조앤 영어학원','about'],['원장 인사말','letter'],['1:1 코칭','coach']]],
  ['수강 안내','guide',[['수강 신청 안내','guide'],['자주 묻는 질문','faq'],['내 강의실','classroom']]]
];
const courseRoutes = {
  courses: [-1,'전체','내 목표에 맞는 토익 강의'],
  grammar: [0,'RC','토익 기초영문법'],
  lc: [-1,'LC','토익 LC 듣기'],
  rc: [-1,'RC','토익 RC 읽기'],
  special: [-1,'특강','토익 어휘·모의고사'],
  ...Object.fromEntries(tiers.map((tier,index)=>['toeic-'+parseInt(tier,10),[index,'전체',tier+' 목표 강의']]))
};
let grammarOnly = false;
const dialog = el('modal');
const levelNames = ['입문', '기본', '중급', '고득점', '최상위'];
let level = -1, type = '전체', limit = 6, toastTimer;
let cart = [];
try {
  const saved = JSON.parse(localStorage.getItem('joann-course-cart') || '[]');
  if (Array.isArray(saved)) cart = [...new Set(saved.filter(id => product(id)))];
} catch {}

function updateCart() {
  el('count').textContent = cart.length;
  try { localStorage.setItem('joann-course-cart', JSON.stringify(cart)); } catch {}
}
function message(text) {
  clearTimeout(toastTimer);
  el('toast').textContent = text;
  toastTimer = setTimeout(() => { el('toast').textContent = ''; }, 2600);
}
function render() {
  const query = el('search').value.trim().toLowerCase();
  const matches = [...foundationCourses, ...courses].filter(course => (level < 0 || course.level === level)
    && (!grammarOnly || course.start)
    && (type === '전체' || course.type === type)
    && query.split(/\s+/).every(word => [course.title, course.type, tiers[course.level], ...course.lessons].join(' ').toLowerCase().includes(word)));
  el('levels').innerHTML = ['전체 강의', ...tiers.map((tier, index) => tier + ' ' + levelNames[index])].map((label, index) =>
    `<button data-level="${index - 1}" aria-pressed="${level === index - 1}">${label}</button>`).join('');
  el('types').innerHTML = types.map(label => `<button data-type="${label}" aria-pressed="${type === label}">${label}</button>`).join('');
  el('results').textContent = '강의 ' + matches.length + '개';
  const featured = [...foundationCourses, courses[0], courses[5], courses[9], courses[10]];
  const ordered = level < 0 && type === '전체' && !query ? [...featured, ...matches.filter(course => !featured.includes(course))] : matches;
  el('course-grid').innerHTML = ordered.slice(0, limit).map(course => `<article class="card"><div class="cover" data-type="${course.type}"${course.start ? ' data-foundation' : ''}><span>JOANN TOEIC / ${course.start ? '기초영문법' : course.type}</span><strong>${course.start ? 'RC' : tiers[course.level]}</strong></div><div class="card-body"><h3>${course.title}</h3><p>${course.lessons[0]} · ${course.lessons[course.lessons.length - 2]}</p><span class="meta">총 ${course.lessons.length}강 · ${course.period || course.days+'일'}</span><div class="pricing"><strong>${won(course.price)}</strong><button class="button light" data-detail="${course.id}">강의 상세</button></div></div></article>`).join('') || '<p>검색 결과가 없습니다. 다른 점수대나 키워드로 찾아보세요.</p>';
  el('more').hidden = ordered.length <= limit;
}
el('pack-grid').innerHTML = packs.map(pack => `<article class="pack"><span class="badge">${pack.discount}% 할인</span><h3>${pack.title}</h3><span class="meta">LC + RC · ${pack.days}일</span><s class="old">${won(pack.original)}</s><strong>${won(pack.price)}</strong><button class="button light" data-detail="${pack.id}">패키지 구성</button></article>`).join('');
function modal(title, content) {
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  el('modal-content').innerHTML = `<div class="dialog-body"><h2 id="modal-title">${title}</h2>${content}</div>`;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  el('close').focus();
}
function lessonList(item) {
  return `<ol class="lesson-list" start="${item.start || 1}">${item.lessons.map((lesson, index) => `<li><span class="lesson-number">${(item.start || 1) + index}강</span><span>${lesson}</span></li>`).join('')}</ol>`;
}
function benefitsList(item) {
  return item.benefits ? `<section class="course-benefits"><h3>수강생 혜택</h3><ul>${item.benefits.map(benefit => `<li>${benefit}</li>`).join('')}</ul></section>` : '';
}
function detail(item) {
  if (dialog.open) dialog.close();
  const route = '#course-' + item.id;
  if (location.hash !== route) location.hash = route;
}
function renderPage() {
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  const hash = location.hash;
  const item = hash.startsWith('#course-') ? product(hash.slice(8)) : null;
  const page = el('course-page');
  const route = hash.slice(1) || 'home';
  const group = navGroups.find(([, , links]) => links.some(([, key]) => key === route))
    || (item && navGroups[0]);
  page.hidden = !item;
  el('home').hidden = Boolean(item);
  updateNavigation(route, group);
  if (!item) {
    const filter = courseRoutes[route];
    let view = filter ? 'courses' : ['practice','practice-lc','practice-rc','practice-voca'].includes(route) ? 'practice'
      : ['login','signup','reset','recovery','classroom'].includes(route) ? 'account' : route;
    const sections = [...document.querySelectorAll('[data-view]')];
    if (!sections.some(section=>section.dataset.view === view)) view = 'home';
    for (const section of sections) section.hidden = section.dataset.view !== view;
    el('subnav').hidden = !group || view === 'practice';
    el('subnav').innerHTML = group ? `<nav class="wrap" aria-label="${group[0]} 소메뉴">${group[2].map(([label,key])=>navLink(label,key,route,true)).join('')}</nav>` : '';
    if (filter) {
      grammarOnly = route === 'grammar';
      el('courses').querySelector('h2').textContent = filter[2];
      selectFilters(filter[0], filter[1], true);
    }
    if (view === 'practice') renderPractice(route);
    if (view === 'planner') renderPlanner();
    if (view === 'account') document.dispatchEvent(new CustomEvent('account-route',{detail:route}));
    const label = group?.[2].find(([, key]) => key === route)?.[0];
    document.title = label ? label + ' | 조앤 영어학원' : '조앤 영어학원 | 목표 점수에 맞춘 토익 인강';
    window.scrollTo({top:0,behavior:'instant'});
    return;
  }
  const packageCourse = Boolean(item.included);
  const area = packageCourse ? 'LC + RC' : item.type;
  const duration = item.period || item.days + '일';
  const quantity = packageCourse ? '강의 ' + item.included.length + '개' : '총 ' + item.lessons.length + '강';
  const description = item.summary || (packageCourse
    ? '같은 목표 점수의 LC와 RC를 함께 준비할 수 있는 통합 과정입니다.'
    : item.lessons.slice(0, 3).join(' · '));
  const outline = packageCourse ? `<div class="included-courses">${item.included.map(course => `<a href="#course-${course.id}" class="included"><span class="course-tag">${course.type}</span><strong>${course.title}</strong><span>총 ${course.lessons.length}강 · 상세 보기</span></a>`).join('')}</div>` : lessonList(item);
  const discount = packageCourse ? `<p class="purchase-discount"><s>${won(item.original)}</s><strong>${won(item.original-item.price)} 절약</strong></p>` : '';
  document.title = item.title + ' | 조앤 영어학원';
  page.innerHTML = `<section class="detail-hero" data-area="${area}"><div class="wrap detail-intro"><a class="detail-back" href="${packageCourse ? '#packages' : '#courses'}">${packageCourse ? '통합 패키지' : '전체 강의'}</a><p class="eyebrow">JOANN TOEIC · ${area}</p><h1 tabindex="-1">${item.title}</h1><p class="detail-description">${description}</p><div class="detail-tags"><span>${tiers[item.level]} 목표</span><span>${quantity}</span><span>${duration}</span></div></div></section><div class="wrap detail-content"><section class="outline-panel"><h2>${packageCourse ? '포함 강의' : '강의 목차'}</h2>${outline}${benefitsList(item)}</section><aside class="purchase"><p class="eyebrow">수강 안내</p><h2>${item.title}</h2><dl><div><dt>수강 기간</dt><dd>${duration}</dd></div><div><dt>강의 구성</dt><dd>${area} · ${quantity}</dd></div></dl><div class="purchase-price"><span>수강료</span><strong>${won(item.price)}</strong></div>${discount}<button class="button purple" data-add="${item.id}">장바구니 담기</button>${packageCourse ? '' : `<button class="button light" data-sample="${item.id}">예제 문제 풀기</button>`}</aside></div>`;
  window.scrollTo({top: 0, behavior: 'instant'});
  page.querySelector('h1').focus({preventScroll:true});
}
window.addEventListener('hashchange', () => {
  renderPage();
  const heading = document.querySelector('[data-view]:not([hidden]) h2, [data-view]:not([hidden]) h1');
  if (heading && el('course-page').hidden) {
    heading.tabIndex = -1;
    heading.focus({preventScroll:true});
  }
});
function sample(item, options = {}) {
  const [prompt, choices, correct, explanation] = samples[item.type][item.level];
  const listening = item.type === 'LC';
  modal('예제 문제 · ' + item.title, `<p>${listening ? '다음 음성을 듣고 가장 알맞은 답을 고르세요.' : prompt}</p>${listening ? '<button class="button light" data-listen="' + item.id + '">예문 음성 재생</button><details><summary>영어 대본 보기</summary><p>' + prompt + '</p></details>' : ''}<form id="sample-form" data-id="${item.id}"><fieldset><legend>보기</legend>${choices.map((choice, index) => `<label><input required type="radio" name="choice" value="${index}" ${options.answer === index ? 'checked' : ''}> ${choice}</label>`).join('')}</fieldset><div class="dialog-actions"><button class="button purple" type="submit">정답 확인</button><button class="button light" type="button" data-detail="${item.id}">강의 목차 보기</button></div><div id="feedback" role="status">${options.answer === undefined ? '' : `<p><strong>${options.answer === correct ? '정답입니다.' : '정답은 ' + (correct + 1) + '번입니다.'}</strong> ${explanation}</p>`}</div></form>`);
}
function showCart() {
  const items = cart.map(product);
  const total = items.reduce((sum, item) => sum + item.price, 0);
  modal('장바구니', items.length
    ? items.map(item => `<div class="cart-line"><span>${item.title}<br><strong>${won(item.price)}</strong></span><button class="button light" data-remove="${item.id}" aria-label="${item.title} 삭제">삭제</button></div>`).join('') + `<p class="total"><span>예상 결제 금액</span><strong>${won(total)}</strong></p><button class="button purple" data-order>수강 신청 확인</button>`
    : '<p>담긴 강의가 없습니다.</p><button class="button purple" data-browse>강의 둘러보기</button>');
}
function add(item) {
  const includedIds = item.included?.map(course => course.id) || [];
  const covering = cart.map(product).find(pack => pack.included?.some(course => course.id === item.id));
  if (covering) { showCart(); message('이미 담긴 패키지에 포함된 강의입니다.'); return; }
  if (!cart.includes(item.id)) {
    cart = cart.filter(id => !includedIds.includes(id));
    cart.push(item.id);
    updateCart();
  }
  showCart();
}
function selectFilters(nextLevel, nextType, move) {
  level = nextLevel;
  type = nextType;
  limit = 6;
  if (move) el('search').value = '';
  render();

}
el('search').addEventListener('input', () => { limit = 6; render(); });
el('more').addEventListener('click', () => { const oldLimit = limit; limit += 6; render(); el('course-grid').querySelectorAll('button')[oldLimit]?.focus({preventScroll:true}); });
el('quiz').addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const recent = Number(data.get('score'));
  const goal = Number(data.get('goal'));
  const recommended = Math.max(0, Math.min(recent + 1, goal) - 1);
  const area = data.get('area');
  el('recommendation').innerHTML = `<p><strong>${tiers[recommended]} ${levelNames[recommended]}${area === '전체' ? '' : ' · ' + area}</strong> 과정을 먼저 살펴보세요.</p><button class="button outline" data-recommend="${recommended}" data-area="${area}">추천 강의 보기</button>`;
});
el('close').addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); });
document.addEventListener('click', event => {
  const target = event.target.closest('button');
  if (!target) return;
  const data = target.dataset;
  if (data.level !== undefined) { grammarOnly = false; selectFilters(Number(data.level), type); el('levels').querySelector('[aria-pressed=true]').focus(); }
  if (data.type !== undefined) { grammarOnly = false; selectFilters(level, data.type); el('types').querySelector('[aria-pressed=true]').focus(); }
  if (data.recommend !== undefined) {
    const next = 'toeic-' + parseInt(tiers[Number(data.recommend)],10);
    if (location.hash === '#'+next) selectFilters(Number(data.recommend), data.area, true);
    else {
      window.addEventListener('hashchange', () => selectFilters(Number(data.recommend), data.area, true), {once:true});
      location.hash = next;
    }
  }
  if (data.detail) detail(product(data.detail));
  if (data.sample) sample(product(data.sample));
  if (data.listen) {
    if (!('speechSynthesis' in window)) { target.textContent = '이 환경에서는 대본을 이용해 주세요'; return; }
    const item = product(data.listen);
    speechSynthesis.cancel();
    const phrase = new SpeechSynthesisUtterance(samples.LC[item.level][0]);
    phrase.lang = 'en-US';
    phrase.rate = 0.9;
    phrase.onerror = event => { if (!['canceled','interrupted'].includes(event.error)) target.textContent = '음성 재생이 어려우면 대본을 이용해 주세요'; };
    speechSynthesis.speak(phrase);
  }
  if (data.add) add(product(data.add));
  if (data.remove) { cart = cart.filter(id => id !== data.remove); updateCart(); showCart(); }
  if (data.cart !== undefined) showCart();
  if (data.browse !== undefined) { dialog.close(); location.hash = 'courses'; }
  if (data.order !== undefined) modal('수강 신청 안내', `<p>개설 준비 중입니다. 현재 강의는 이 브라우저의 장바구니에 저장되며 결제 및 수강 등록은 개설 후 이용하실 수 있습니다.</p><p class="total"><span>${cart.length}개 상품</span><strong>${won(cart.reduce((sum,id)=>sum+product(id).price,0))}</strong></p><button class="button light" data-cart>장바구니 돌아가기</button>`);
  
  if (data.about !== undefined) location.hash = 'letter';
});
document.addEventListener('submit', event => {
  if (event.target.id !== 'sample-form') return;
  event.preventDefault();
  sample(product(event.target.dataset.id), {answer:Number(new FormData(event.target).get('choice'))});
  el('feedback').tabIndex = -1;
  el('feedback').focus();
});
const letter = `<p class="letter-salutation">안녕하세요? 조앤 영어학원 원장 조앤입니다.</p>
<section class="letter-chapter"><h2>영어를 좋아하던 학생에서 강사로</h2><p>어릴 때는 영어 선생님을 좋아해서 자연스럽게 외국어에 호기심이 생겼고, 이후 팝송을 즐겨 들으며 영어를 더욱 좋아하게 되었습니다. 그렇게 영어를 재미있게, 또 치열하게 공부하다 보니 어느새 영어를 가르치는 자리까지 오게 되었습니다. 1990년대 카세트 워크맨을 들으며 테이프가 씹혀 망가졌던 오디오의 기억을 간직한, 이른바 ‘연식이 좀 된’ 강사입니다. 하지만 영어를 향한 열정만큼은 그 누구에게도 뒤지지 않기에, 이렇게 온라인 영어학원의 문을 열게 되었습니다.</p>
<p>대학에서 오랫동안 토익·토플·텝스 강의를 진행했고, 수십 차례 토익 만점을 받았습니다. 더불어 영어학원을 오랜 기간 운영하며 수많은 초·중·고등학생과 대학생들을 지도했고, 그 과정 속에서 잊지 못할 소중한 경험과 깊은 보람을 느꼈습니다. 영어 원서를 읽고 북토크를 하며 즐겁게 영어를 접했던 초등학생들이 중학교에 진학해서도 시험 영어에 흔들리지 않도록 탄탄한 문법의 기초를 잡아주었고, 본격적인 내신과 수능을 앞둔 고등학생들에게는 수험 영어에 대비할 수 있는 전략을 세워 함께 공부했습니다. 저의 두 아이 역시 제가 직접 영어를 지도해, 이제는 어엿한 대학생으로 성장했습니다.</p>
</section><section class="letter-chapter"><h2>목적에 맞는 영어 공부</h2><p>목적이 분명한 시험 영어는 그 시험의 본질에 맞게 준비할 때 시간 대비 가장 효율적인 학습이 됩니다. 또한 실생활에서의 대화를 위한 생활 영어를 연습하신다면, 상황에 맞는 표현들을 익히며 많이 듣고, 따라 하고, 반복해서 연습하는 노력을 통해 나날이 실력이 향상되는 것을 직접 느끼실 수 있을 것입니다.</p>
</section><section class="letter-chapter"><h2>1:1 코칭을 마련한 이유</h2><p>강의 현장에서 마주했던 수많은 사례를 바탕으로, 앞으로 만나 뵙게 될 수강생분들께서 가장 필요로 하는 부분을 정확히 짚어드리는 좋은 길잡이가 되고 실전 노하우를 아낌없이 나누고 싶습니다. 단순한 지식 전달을 넘어 학습자 개개인의 부족한 부분을 채워주는 수업이 될 수 있도록 ‘1:1 코칭’을 마련한 이유도 바로 여기에 있습니다.</p>
</section><section class="letter-chapter"><h2>배운 영어를 말과 글로</h2><p>‘영어 공부를 하는데 문법을 꼭 해야 하나’, ‘우리나라가 문법에 쏟은 시간과 비용을 회화에 썼더라면 모든 국민이 영어를 잘했을 텐데’라는 시선에서 자유롭지 못한 것도 사실입니다. 하지만 한국의 교육 환경과 시험 제도의 틀 안에서 피할 수 없는 과정인 만큼, 문법 공부를 하면서 영어 문장의 기본 원리를 익히고 그것을 말과 글로 자유롭게 활용하는 응용력도 함께 기르시길 권해드립니다. 지금은 마음만 먹으면 뛰어난 학습 도구를 활용해 얼마든지 영어 실력을 키울 수 있는 좋은 시대입니다. 어제보다 더 나은 오늘의 나, 더 높은 영어 실력과 각자의 꿈과 비전을 향해 힘차게 나아가시는 여러분이 되시길 진심으로 기대합니다.</p>
<p>이제는 AI 열풍으로 외국어를 몰라도 소통이 가능하고, 어디를 가더라도 두렵지 않은 시대가 되었습니다. 하지만 세계 공용어인 영어를 유창하게 구사한다면, 아니 유창한 수준까지는 아니더라도 영어를 직접 읽고 이해할 수 있는 힘만 갖추더라도 훨씬 더 넓고 깊은 세상을 경험하실 수 있으며 그 경험은 분명 특별할 것입니다.</p>
</section><div class="letter-closing"><p>여러분의 영어에 든든한 날개를 달아드리고 싶습니다. 부디 준비해 드린 강의를 잘 활용하셔서 배움의 즐거움을 만끽하는 소중한 시간이 되시길 바랍니다.</p><p class="letter-signature">조앤 드림</p></div>`;
const menuIcons = {
  courses:'📚', grammar:'✏️', 'toeic-600':'🌱', 'toeic-700':'📘', 'toeic-800':'🎯', 'toeic-900':'🏅', 'toeic-950':'🏆',
  lc:'🎧', rc:'📖', special:'📝', packages:'🎁',
  roadmap:'🗺️', diagnosis:'🧭', practice:'🧩', 'practice-lc':'🎧', 'practice-rc':'📖', 'practice-voca':'🔤',
  'test-format':'📋', planner:'📅', vocab:'🔤', exam:'🗓️', about:'🏫', letter:'💬', coach:'🤝',
  guide:'🧾', faq:'❓', classroom:'💻'
};
function navLink(label,key,route,showIcon = false) {
  const symbol = menuIcons[key] || '📦';
  const icon = showIcon ? `<span class="menu-icon" aria-hidden="true">${symbol}</span>` : '';
  return `<a href="#${key}"${key === route ? ' aria-current="page"' : ''}>${icon}<span>${label}</span></a>`;
}
function updateNavigation(route, group) {
  el('main-nav').innerHTML = navGroups.map(([label,key,links]) =>
    `<details class="nav-group"><summary${group?.[1] === key ? ' class="active"' : ''}>${label}</summary><div class="nav-drop">${links.map(([name,path])=>navLink(name,path,route,true)).join('')}</div></details>`).join('');
  el('main-nav').classList.remove('nav-open');
  el('menu-toggle').setAttribute('aria-expanded','false');
}
el('menu-toggle').addEventListener('click', () => {
  const open = el('main-nav').classList.toggle('nav-open');
  el('menu-toggle').setAttribute('aria-expanded', String(open));
});
el('main-nav').addEventListener('click', event => {
  const current = event.target.closest('details');
  if (!current) return;
  el('main-nav').querySelectorAll('details[open]').forEach(group => {
    if (group !== current || event.target.closest('a')) group.open = false;
  });
});
document.addEventListener('click', event => {
  if (!event.target.closest('header')) el('main-nav').querySelectorAll('details[open]').forEach(group => { group.open = false; });
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  const open = el('main-nav').querySelector('details[open]');
  if (open) { open.open = false; open.querySelector('summary').focus(); }
});
const roadmap = [
  ['첫 토익의 기본기','문장 성분과 품사부터 정리하고, LC는 장소와 의문사를 구분하는 연습부터 시작하세요.'],
  ['파트별 유형 익히기','Part 2 질문·응답과 Part 5 문법을 유형별로 나눈 뒤, 짧은 지문으로 읽기 감각을 키우세요.'],
  ['실전 풀이 순서 잡기','Part 3·4 질문 미리 읽기와 Part 7 시간 배분을 연습하고, 오답의 근거를 표시하세요.'],
  ['고난도 유형 좁히기','LC 의도·도표 문제와 RC 복수 지문을 풀며 반복해서 틀리는 유형을 집중 복습하세요.'],
  ['시험 전 정밀 점검','제한 시간 안에 풀고, 마지막 몇 문제에서 실수하는 원인을 시간·어휘·근거로 분류하세요.']
];
el('roadmap-grid').innerHTML = roadmap.map(([title,copy],index)=>`<article class="route-card"><span class="course-tag">${tiers[index]}</span><div><h3>${title}</h3><p>${copy}</p></div><a class="button light" href="#toeic-${parseInt(tiers[index],10)}">강의 보기</a></article>`).join('');
const practiceAreas = [
  {route:'practice-lc',type:'LC', title:'LC 듣기', english:'LISTENING', label:'질문·응답과 상황 이해', intro:'짧은 질문에서 대화 속 조건까지, 음성을 듣고 핵심 정보를 찾아보세요.', tips:['첫 문장에서 상황을 파악하세요.','답을 고른 뒤 대본에서 근거를 확인하세요.']},
  {route:'practice-rc',type:'RC', title:'RC 읽기', english:'READING', label:'문장 구조와 독해', intro:'빈칸 앞뒤의 구조와 지문 속 단서를 살펴보고 답의 근거를 찾아보세요.', tips:['빈칸 문제는 필요한 품사를 먼저 판단하세요.','독해 문제는 선택지의 조건을 지문과 대조하세요.']},
  {route:'practice-voca',type:'특강', title:'토익 어휘', english:'VOCABULARY', label:'업무 영어와 표현', intro:'일정 변경, 재고, 계약 등 토익에서 만나는 표현을 문맥 속에서 익혀 보세요.', tips:['단어를 앞뒤 표현과 묶어 읽어보세요.','해설을 본 뒤 같은 표현으로 문장을 만들어 보세요.']}
];
const practicePage = el('practice-page');
let activePractice;
let practiceLevel = 0;
const practiceAnswers = new Map();
function practiceIllustration(type) {
  const listening = type === 'LC';
  const reading = type === 'RC';
  return `<div class="study-art ${listening ? 'study-wave' : reading ? 'study-lines' : 'study-words'}" aria-hidden="true">${listening
    ? '<i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i>'
    : reading ? '<i></i><i></i><i></i><i></i><i></i>' : '<span>offer</span><span>confirm</span><span>schedule</span>'}</div>`;
}
function renderPractice(route) {
  activePractice = practiceAreas.find(area=>area.route === route);
  practiceLevel = 0;
  const routes = [['무료 연습 전체','practice'],...practiceAreas.map(area=>[area.title,area.route])];
  const title = activePractice?.title || '토익 무료 연습';
  const intro = activePractice?.intro || '듣기, 읽기, 어휘 중 연습할 영역을 고르고 600+부터 950+까지 내 목표에 맞는 문제를 풀어보세요.';
  const tabs = routes.map(([label,key])=>navLink(label,key,route,true)).join('');
  const art = activePractice ? practiceIllustration(activePractice.type)
    : `<div class="practice-stack" aria-hidden="true"><div><span>LC</span>${practiceIllustration('LC')}</div><div><span>RC</span>${practiceIllustration('RC')}</div><div><span>WORD</span>${practiceIllustration('특강')}</div></div>`;
  const content = activePractice
    ? `<div class="wrap training-layout"><div><div class="training-levels" role="group" aria-label="목표 점수 선택">${tiers.map((tier,index)=>`<button type="button" data-practice-level="${index}" aria-pressed="${index===0}">${tier}<small>${levelNames[index]}</small></button>`).join('')}</div><div id="practice-question"></div></div><aside class="training-aside"><h2>풀이 팁</h2><ol>${activePractice.tips.map(tip=>`<li>${tip}</li>`).join('')}</ol><a class="text-link" href="#${activePractice.type === '특강' ? 'vocab' : 'test-format'}">${activePractice.type === '특강' ? '상황별 핵심 어휘 보기' : '토익 파트별 공부법 보기'}</a></aside></div>`
    : `<div class="wrap training-index"><div class="training-heading"><h2>어떤 영역을 연습할까요?</h2><p>각 영역에서 목표 점수별 문제 5개와 해설을 볼 수 있습니다.</p></div><div class="training-cards">${practiceAreas.map(area=>`<a class="training-card" href="#${area.route}" data-study="${area.route}"><div class="training-cover"><span>${area.english}</span>${practiceIllustration(area.type)}</div><div class="training-card-copy"><h3>${area.title}</h3><p>${area.label}</p><span class="training-cta">문제 풀기</span></div></a>`).join('')}</div></div>`;
  practicePage.innerHTML = `<div class="practice-hero" data-study="${route}"><div class="wrap practice-hero-inner"><div><p class="eyebrow">JOANN ENGLISH · FREE PRACTICE</p><h1 id="practice-title">${title}</h1><p>${intro}</p></div>${art}</div></div><div class="practice-nav"><nav class="wrap" aria-label="무료 연습 메뉴">${tabs}</nav></div>${content}`;
  if (activePractice) renderPracticeQuestion();
}
function renderPracticeQuestion(focus = false) {
  const [prompt, choices, correct, explanation] = samples[activePractice.type][practiceLevel];
  const key = activePractice.route + ':' + practiceLevel;
  const answer = practiceAnswers.get(key);
  const answered = answer !== undefined;
  const listening = activePractice.type === 'LC';
  const course = courses.find(item=>item.type===activePractice.type && item.level===practiceLevel);
  const next = practiceLevel + 1;
  const feedback = answered ? `<div class="training-feedback" id="practice-feedback" tabindex="-1" data-correct="${answer===correct}"><strong>${answer===correct ? '정답입니다' : '정답은 ' + String.fromCharCode(65+correct) + '입니다'}</strong><p>${explanation}</p></div>` : '';
  const media = listening ? `<div class="training-audio"><button type="button" class="button light" data-listen="${course.id}">음성 재생</button><details><summary>영어 대본 보기</summary><p lang="en">${prompt}</p></details></div>` : '';
  el('practice-question').innerHTML = `<article class="training-question"><div class="question-top"><span class="course-tag">${tiers[practiceLevel]} · ${activePractice.label}</span><span>${practiceLevel+1} / ${tiers.length} 문제</span></div><form id="inline-practice"><fieldset${answered ? ' disabled' : ''}><legend id="practice-prompt" tabindex="-1"${listening ? '' : ' lang="en"'}>${listening ? (practiceLevel < 2 ? '음성을 듣고 질문에 알맞은 응답을 고르세요.' : '음성을 듣고 내용과 일치하는 보기를 고르세요.') : prompt}</legend>${choices.map((choice,index)=>`<label class="training-choice"${answered && index === correct ? ' data-answer="correct"' : answered && index === answer ? ' data-answer="incorrect"' : ''}><input type="radio" name="answer" value="${index}" required${answer===index?' checked':''}><span class="choice-letter">${String.fromCharCode(65+index)}</span><span lang="en">${choice}</span></label>`).join('')}</fieldset>${media}${feedback}<div class="training-actions">${answered ? `<button class="button light" type="button" data-practice-reset>다시 풀기</button>${next<tiers.length ? `<button class="button purple" type="button" data-practice-level="${next}">다음 난이도</button>` : '<a class="button purple" href="#practice">다른 영역 연습하기</a>'}` : '<button class="button purple" type="submit">정답 확인</button>'}</div></form></article>`;
  practicePage.querySelectorAll('.training-levels button').forEach(button=>button.setAttribute('aria-pressed',String(Number(button.dataset.practiceLevel)===practiceLevel)));
  if (focus) el('practice-prompt').focus();
}
practicePage.addEventListener('click',event=>{
  const control = event.target.closest('button');
  if (!control || !activePractice) return;
  if (control.dataset.practiceLevel !== undefined) {
    practiceLevel = Number(control.dataset.practiceLevel);
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    renderPracticeQuestion(!control.closest('.training-levels'));
  }
  if (control.dataset.practiceReset !== undefined) {
    practiceAnswers.delete(activePractice.route + ':' + practiceLevel);
    renderPracticeQuestion(true);
  }
});
practicePage.addEventListener('submit',event=>{
  if (event.target.id !== 'inline-practice') return;
  event.preventDefault();
  practiceAnswers.set(activePractice.route + ':' + practiceLevel, Number(new FormData(event.target).get('answer')));
  renderPracticeQuestion();
  el('practice-feedback').focus();
});
const partGuide = [
  ['사진 묘사',6,'사람의 동작과 사물의 위치를 나눠 들으세요.'],
  ['질문·응답',25,'첫 의문사를 잡고 직접 답하지 않는 응답도 복습하세요.'],
  ['짧은 대화',39,'대화의 목적과 다음 행동을 구분하세요.'],
  ['담화 이해',30,'화자의 목적을 파악하고 시간·장소·조건 변경을 표시하세요.'],
  ['문장 빈칸',30,'빈칸 앞뒤 구조를 보고 품사와 의미 중 무엇을 묻는지 판단하세요.'],
  ['문단 빈칸',16,'앞뒤 문장의 연결 관계와 문서의 목적을 확인하세요.'],
  ['독해',54,'질문에 나온 이름·시간·조건을 지문과 대조하세요.']
];
el('format-rows').innerHTML = partGuide.map(([type,count,tip], index)=>`<tr><th scope="row">Part ${index+1}</th><td>${type} · ${count}문항</td><td>${tip}</td></tr>`).join('');
const weeklyPlans = {
  2: [['빈출 유형과 약점 확인','Part 2 질문·응답 10문제 풀기','Part 5 문법·어휘 15문제 풀기','Part 7 단일 지문 2세트 읽기','틀린 문제의 이유 한 줄씩 기록하기'],['시간 안에 실전 풀이','Part 3·4 대화와 담화 각각 2세트 풀기','Part 6과 복수 지문을 시간 재고 풀기','LC·RC 실전 세트 풀기','오답과 시간 배분 최종 점검하기']],
  4: [['문장과 듣기의 기본기','품사와 문장 성분 정리하기','Part 1 사진 묘사 6문제 풀기','Part 2 의문사 질문 10문제 풀기','틀린 표현 5개 복습하기'],['유형별 문제에 적용','Part 5 품사·수 일치 15문제 풀기','Part 2 우회 응답 10문제 풀기','Part 6 문단 빈칸 2세트 풀기','오답을 문법·어휘·해석으로 나누기'],['실전 감각 만들기','Part 3·4에서 목적과 다음 행동 찾기','Part 7 단일 지문을 시간 재고 풀기','복수 지문에서 시간과 조건 대조하기','반복해서 틀린 유형 2개 다시 풀기'],['시간 배분과 최종 복습','LC·RC 실전 세트를 제한 시간 안에 풀기','문제를 건너뛸 기준 정하기','오답과 자주 헷갈린 어휘 복습하기','시험 일정과 준비물 확인하기']]
};
function renderPlanner() {
  const weeks = el('planner-period').value;
  el('planner-grid').innerHTML = weeklyPlans[weeks].map(([title,...steps],index)=>`<article class="practice-card"><h3>${index+1}주차 · ${title}</h3>${steps.map((step,item)=>{
    const key = `joann-plan-${weeks}-${index}-${item}`;
    let checked = false;
    try { checked = localStorage.getItem(key) === '1'; } catch {}
    return `<label class="plan-step"><input type="checkbox" data-plan="${key}"${checked ? ' checked' : ''}><span>${step}</span></label>`;
  }).join('')}</article>`).join('');
}
el('planner-period').addEventListener('change',renderPlanner);
el('planner-print').addEventListener('click',()=>window.print());
el('planner-grid').addEventListener('change',event=>{
  const key = event.target.dataset.plan;
  if (key) {
    try { localStorage.setItem(key,event.target.checked ? '1' : '0'); } catch {}
  }
});
const words = [
  ['일정과 회의',[['reschedule','일정을 변경하다','We need to reschedule the training session.'],['tentative','잠정적인','The tentative date is May 12.'],['venue','행사 장소','The venue is close to the station.'],['attend','참석하다','All managers will attend the meeting.']]],
  ['사무실과 채용',[['forward','전달하다','Please forward the message to the team.'],['vacancy','공석','There is a vacancy in the sales department.'],['approve','승인하다','The director approved the proposal.'],['revise','수정하다','Please revise the last paragraph.']]],
  ['주문과 배송',[['invoice','청구서','The invoice lists all delivery charges.'],['out of stock','재고가 없는','This model is currently out of stock.'],['shipment','배송 물품','Your shipment will arrive on Friday.'],['waive','면제하다','We will waive the delivery fee.']]]
];
el('vocab-grid').innerHTML = words.map(([title,entries])=>`<article class="practice-card"><h3>${title}</h3><dl class="word-list">${entries.map(([word,meaning,example])=>`<div><dt>${word}</dt><dd>${meaning}<small>${example}</small></dd></div>`).join('')}</dl></article>`).join('');
const homeCourses = [
  ['g1','처음 시작하는 토익 문법'],
  ['g2','문법 개념을 문제에 적용'],
  ['c10','빠르게 듣고 핵심 구분'],
  ['c11','독해 근거와 시간 배분']
];
el('home-course-grid').innerHTML = homeCourses.map(([id,summary])=>{
  const item = product(id);
  const group = item.start ? '기초영문법' : tiers[item.level] + ' · ' + item.type;
  return `<a class="home-course" href="#course-${id}"><div class="home-course-art" data-tint="${item.start ? 'foundation' : item.type}"><span>${group}</span><strong>${item.start ? 'RC 0'+(item.start===1?1:2) : item.type}</strong></div><div class="home-course-copy"><h3>${item.title}</h3><p>${summary}</p><div><span>총 ${item.lessons.length}강</span><strong>${won(item.price)}</strong></div></div></a>`;
}).join('');
el('home-level-grid').innerHTML = tiers.map((tier,index)=>`<a href="#toeic-${parseInt(tier,10)}"><strong>${tier}</strong><span>${roadmap[index][0]}</span></a>`).join('');
el('home-pack-grid').innerHTML = [packs[0],packs[2],packs[4]].map(pack=>`<article class="home-package"><span class="course-tag">${tiers[pack.level]} · LC + RC</span><h3>${pack.title}</h3><p>${pack.included.map(course=>course.title).join(' + ')}</p><div><s>${won(pack.original)}</s><strong>${won(pack.price)}</strong></div><a href="#course-${pack.id}" class="button light">패키지 상세</a></article>`).join('');
el('letter-body').innerHTML = letter;
render();
updateCart();
renderPage();
