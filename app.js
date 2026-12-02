const el = id => document.getElementById(id);
const won = value => value.toLocaleString('ko-KR') + '원';
const products = [...foundationCourses, ...courses, ...packs];
const product = id => products.find(item => item.id === id);
const types = ['전체', 'LC', 'RC', '특강'];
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
    && (type === '전체' || course.type === type)
    && query.split(/\s+/).every(word => [course.title, course.type, tiers[course.level], ...course.lessons].join(' ').toLowerCase().includes(word)));
  el('levels').innerHTML = ['전체 강의', ...tiers.map((tier, index) => tier + ' ' + levelNames[index])].map((label, index) =>
    `<button data-level="${index - 1}" aria-pressed="${level === index - 1}">${label}</button>`).join('');
  el('types').innerHTML = types.map(label => `<button data-type="${label}" aria-pressed="${type === label}">${label}</button>`).join('');
  el('results').textContent = '강의 ' + matches.length + '개';
  const foundations = matches.filter(course => course.start);
  el('foundation-grid').hidden = foundations.length === 0;
  el('foundation-grid').innerHTML = foundations.map(foundationCard).join('');
  const regularMatches = matches.filter(course => !course.start);
  const featured = [courses[0], courses[5], courses[9], courses[10], courses[14], courses[21]];
  const ordered = level < 0 && type === '전체' && !query ? [...featured, ...regularMatches.filter(course => !featured.includes(course))] : regularMatches;
  el('course-grid').innerHTML = ordered.slice(0, limit).map(course => `<article class="card"><div class="cover" data-type="${course.type}"><span>JOANN TOEIC / ${course.type}</span><strong>${tiers[course.level]}</strong></div><div class="card-body"><h3>${course.title}</h3><p>${course.lessons[0]} · ${course.lessons[course.lessons.length - 2]}</p><span class="meta">${course.lessons.length}강 · ${course.days}일</span><div class="pricing"><strong>${won(course.price)}</strong><button class="button light" data-detail="${course.id}">강의 상세</button></div></div></article>`).join('') || (foundations.length ? '' : '<p>검색 결과가 없습니다. 다른 점수대나 키워드로 찾아보세요.</p>');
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
function foundationCard(item) {
  return `<article class="foundation"><div class="foundation-head"><span class="course-tag">토익 기초반 · RC 문법</span><span class="foundation-count">총 ${item.lessons.length}강</span><h3>${item.title}</h3><div class="foundation-meta"><span>${item.period}</span><strong>${won(item.price)}</strong></div></div><div class="foundation-body"><h4>강의 목차 <span>${item.start}~${item.start + item.lessons.length - 1}강</span></h4>${lessonList(item)}${benefitsList(item)}<a class="button purple" href="#course-${item.id}">강의 상세 보기</a></div></article>`;
}
function detail(item) {
  if (dialog.open) dialog.close();
  const route = '#course-' + item.id;
  if (location.hash !== route) location.hash = route;
}
function renderPage() {
  const hash = location.hash;
  const item = hash.startsWith('#course-') ? product(hash.slice(8)) : null;
  const page = el('course-page');
  const wasDetail = !page.hidden;
  page.hidden = !item;
  el('home').hidden = Boolean(item);
  if (!item) {
    document.title = '조앤 영어학원 | 목표 점수에 맞춘 토익 인강';
    if (wasDetail) document.getElementById(hash.slice(1) || 'home')?.scrollIntoView();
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
window.addEventListener('hashchange', renderPage);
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
  if (move) el('courses').scrollIntoView();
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
  if (data.level !== undefined) { selectFilters(Number(data.level), type); el('levels').querySelector('[aria-pressed=true]').focus(); }
  if (data.type !== undefined) { selectFilters(level, data.type); el('types').querySelector('[aria-pressed=true]').focus(); }
  if (data.recommend !== undefined) selectFilters(Number(data.recommend), data.area, true);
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
  if (data.browse !== undefined) { dialog.close(); location.hash = '#courses'; el('courses').scrollIntoView(); }
  if (data.order !== undefined) modal('수강 신청 안내', `<p>개설 준비 중입니다. 현재 강의는 이 브라우저의 장바구니에 저장되며 결제 및 수강 등록은 개설 후 이용하실 수 있습니다.</p><p class="total"><span>${cart.length}개 상품</span><strong>${won(cart.reduce((sum,id)=>sum+product(id).price,0))}</strong></p><button class="button light" data-cart>장바구니 돌아가기</button>`);
  if (data.room !== undefined) modal('내 강의실', '<p>수강 개설 준비 중입니다. 등록 전에도 각 강의의 강의 목차과 예제 문제를 확인할 수 있습니다.</p><button class="button purple" data-browse>강의 둘러보기</button>');
  if (data.about !== undefined) modal('조앤 원장 인사말', letter);
});
document.addEventListener('submit', event => {
  if (event.target.id !== 'sample-form') return;
  event.preventDefault();
  sample(product(event.target.dataset.id), {answer:Number(new FormData(event.target).get('choice'))});
  el('feedback').tabIndex = -1;
  el('feedback').focus();
});
const letter = `<p>안녕하세요? 조앤 영어학원 원장 조앤입니다.</p>
<p>어릴 때는 영어 선생님을 좋아해서 자연스럽게 외국어에 호기심이 생겼고, 이후 팝송을 즐겨 들으며 영어를 더욱 좋아하게 되었습니다. 그렇게 영어를 재미있게, 또 치열하게 공부하다 보니 어느새 영어를 가르치는 자리까지 오게 되었습니다. 1990년대 카세트 워크맨을 들으며 테이프가 씹혀 망가졌던 오디오의 기억을 간직한, 이른바 ‘연식이 좀 된’ 강사입니다. 하지만 영어를 향한 열정만큼은 그 누구에게도 뒤지지 않기에, 이렇게 온라인 영어학원의 문을 열게 되었습니다.</p>
<p>대학에서 오랫동안 토익·토플·텝스 강의를 진행했고, 수십 차례 토익 만점을 받았습니다. 더불어 영어학원을 오랜 기간 운영하며 수많은 초·중·고등학생과 대학생들을 지도했고, 그 과정 속에서 잊지 못할 소중한 경험과 깊은 보람을 느꼈습니다. 영어 원서를 읽고 북토크를 하며 즐겁게 영어를 접했던 초등학생들이 중학교에 진학해서도 시험 영어에 흔들리지 않도록 탄탄한 문법의 기초를 잡아주었고, 본격적인 내신과 수능을 앞둔 고등학생들에게는 수험 영어에 대비할 수 있는 전략을 세워 함께 공부했습니다. 저의 두 아이 역시 제가 직접 영어를 지도해, 이제는 어엿한 대학생으로 성장했습니다.</p>
<p>목적이 분명한 시험 영어는 그 시험의 본질에 맞게 준비할 때 시간 대비 가장 효율적인 학습이 됩니다. 또한 실생활에서의 대화를 위한 생활 영어를 연습하신다면, 상황에 맞는 표현들을 익히며 많이 듣고, 따라 하고, 반복해서 연습하는 노력을 통해 나날이 실력이 향상되는 것을 직접 느끼실 수 있을 것입니다.</p>
<p>강의 현장에서 마주했던 수많은 사례를 바탕으로, 앞으로 만나 뵙게 될 수강생분들께서 가장 필요로 하는 부분을 정확히 짚어드리는 좋은 길잡이가 되고 실전 노하우를 아낌없이 나누고 싶습니다. 단순한 지식 전달을 넘어 학습자 개개인의 부족한 부분을 채워주는 수업이 될 수 있도록 ‘1:1 코칭’을 마련한 이유도 바로 여기에 있습니다.</p>
<p>‘영어 공부를 하는데 문법을 꼭 해야 하나’, ‘우리나라가 문법에 쏟은 시간과 비용을 회화에 썼더라면 모든 국민이 영어를 잘했을 텐데’라는 시선에서 자유롭지 못한 것도 사실입니다. 하지만 한국의 교육 환경과 시험 제도의 틀 안에서 피할 수 없는 과정인 만큼, 문법 공부를 하면서 영어 문장의 기본 원리를 익히고 그것을 말과 글로 자유롭게 활용하는 응용력도 함께 기르시길 권해드립니다. 지금은 마음만 먹으면 뛰어난 학습 도구를 활용해 얼마든지 영어 실력을 키울 수 있는 좋은 시대입니다. 어제보다 더 나은 오늘의 나, 더 높은 영어 실력과 각자의 꿈과 비전을 향해 힘차게 나아가시는 여러분이 되시길 진심으로 기대합니다.</p>
<p>이제는 AI 열풍으로 외국어를 몰라도 소통이 가능하고, 어디를 가더라도 두렵지 않은 시대가 되었습니다. 하지만 세계 공용어인 영어를 유창하게 구사한다면, 아니 유창한 수준까지는 아니더라도 영어를 직접 읽고 이해할 수 있는 힘만 갖추더라도 훨씬 더 넓고 깊은 세상을 경험하실 수 있으며 그 경험은 분명 특별할 것입니다.</p>
<p>여러분의 영어에 든든한 날개를 달아드리고 싶습니다. 부디 준비해 드린 강의를 잘 활용하셔서 배움의 즐거움을 만끽하는 소중한 시간이 되시길 바랍니다.</p><p>조앤 드림</p>`;
render();
updateCart();
renderPage();
