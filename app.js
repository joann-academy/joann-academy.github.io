const trackData = [
  ['대표과정','토익(TOEIC) 기초반 RC 마스터 과정','토익 RC의 뼈대가 되는 기초 영문법부터 독해, 실전 문제 풀이까지 준비합니다.',['토익 기초영문법 1','토익 기초영문법 2','토익 기초독해법','토익 실전 PART5,6 문제 풀이','토익 실전 PART7 문제 풀이']],
  ['영문법','모두의 영문법','핵심 문법부터 탄탄한 마스터 문법까지',['문법여왕 기초핵심영문법','문법여왕 마스터영문법']],
  ['생활회화','Easy Conversation','실생활의 다양한 상황에 맞는 자연스러운 영어 표현 익히기',['Situation English']]
];
const courses = [
  ['토익 RC의 시작, 8품사와 문장성분','문장의 5형식 완전정복 (1-2형식)','문장의 5형식 완전정복 (3-5형식)','품사결정 & 토익 기초 어휘','문장구조-주어 동사의 일치 (수)','문장구조-주어 동사의 일치 (태)','문장구조-주어 동사의 일치 (시제)','준동사 비교, 부정사 vs 동명사'],
  ['분사','접속사, 접속부사, 전치사 구분','관계사','명사, 한정사, 부정대명사','대명사 핵심','형용사, 부사 핵심','비교구문','전치사']
];
const benefits = ['수업자료 PDF 무료제공','토익 주제별 어휘 자료 무료제공','토익 빈출 다의어 자료 무료제공','토익 기출 변형 PART 5,6 연습자료','카톡 1:1 코칭 (운영시간 월~금 10:00~18:00)'];
const faq = [
  ['환불정책','개설 후 적용되는 환불 규정은 수강 신청 전에 안내됩니다.'],
  ['수강결제를 했는데 수강시작은 언제부터 가능한가요?','수강 시작일과 이용 기간은 결제 전에 확인할 수 있도록 안내할 예정입니다.'],
  ['수강확인증은 어떻게 받을수있나요?','수강확인증 발급 방법은 코칭 및 상담 채널에서 안내할 예정입니다.'],
  ['화면 캡쳐 차단 메세지 해결 방법','재생 중 캡처 감지 안내가 표시되면 실행 중인 화면 녹화 또는 캡처 프로그램을 종료하고 다시 시도해 주세요.'],
  ['ZOOM 관련 화면 캡쳐 차단 메세지 해결 방법','Zoom이 실행 중일 때 재생 문제가 발생하면 Zoom을 종료한 후 다시 접속해 주세요.']
];
const el = id => document.getElementById(id);
el('tracks').innerHTML = trackData.map(([category,title,description,items],i)=> `<article class="panel track"><span class="tag">TRACK 0${i+1} · ${category}</span><h3>${title}</h3><p>${description}</p><ul>${items.map((item,j)=>`<li><span>• ${item}</span><small>${i===0&&j<2?'과정 안내':'순차 오픈 예정'}</small></li>`).join('')}</ul>${i===0?'<a href="#detailed-courses" class="text-link">상세 커리큘럼 보기</a>':''}</article>`).join('');
el('courses').innerHTML = courses.map((list,i)=> `<article class="panel course" id="grammar-${i+1}"><div class="course-head"><div class="course-top"><span class="tag">토익(TOEIC) 기초반 RC 마스터 과정</span><small>총 8강 구성</small></div><h4>토익 기초영문법 ${i+1}</h4><dl><div><dt>수강 기간</dt><dd>학습기간 1개월 + 복습기간 1개월</dd></div><div><dt>수강료</dt><dd class="price">25만원</dd></div></dl></div><div class="course-body"><h5>강의 목차 (${i*8+1}강 ~ ${i*8+8}강)</h5><ol class="lessons">${list.map((lesson,j)=>`<li><b>${i*8+j+1}강</b><span>${lesson}</span></li>`).join('')}</ol><div class="benefits"><h5>★ 수강생 특전</h5><ul>${benefits.map(item=>`<li><b>✓</b> ${item}</li>`).join('')}</ul></div><button class="btn gold" data-enroll="${i}">토익 기초영문법 ${i+1} 수강 신청하기</button><button type="button" class="btn dark save-course" data-save-course="${i}" aria-pressed="false">관심 강의 저장</button></div></article>`).join('');
el('faq-list').innerHTML = faq.map(([q,a],i)=>`<details id="${i===0?'faq-refund':'faq-'+i}"${i===0?' open':''}><summary><b>Q${i+1}</b> ${q}</summary><div><p>${a}</p>${i===2?'<button class="btn dark" data-coach>카카오톡 1:1 코칭</button>':''}</div></details>`).join('');
const menu = el('menu');
const nav = el('nav');
function toggleNav(open) {
  nav.classList.toggle('open',open);
  menu.setAttribute('aria-label',open?'메뉴 닫기':'메뉴 열기');
  menu.setAttribute('aria-expanded',String(open));
}
menu.addEventListener('click',()=>toggleNav(menu.getAttribute('aria-expanded')!=='true'));
nav.addEventListener('click',event=>{if(event.target.closest('a')) toggleNav(false);});
const popup = el('popup');
popup.querySelector('.close').addEventListener('click',()=>popup.close());
function openPopup(title,content, kind = '') {
  popup.dataset.kind = kind;
  el('popup-content').innerHTML = `<h3 id="popup-title">${title}</h3>${content}`;
  popup.showModal();
}
document.addEventListener('click',event=>{
  const control = event.target.closest('button');
  if(!control) return;
  if(control.hasAttribute('data-coach')){
    const channel = window.JOANN_AUTH?.kakaoChannel;
    const channelButton = typeof channel === 'string' && /^https:\/\/pf\.kakao\.com\/[\w/-]+$/.test(channel)
      ? '<a class="btn kakao" href="' + channel + '">카카오톡 채널 연결</a>'
      : '<button class="btn kakao" type="button" disabled>카카오톡 채널 연결 (추후 링크 연동)</button>';
    openPopup('카카오톡 1:1 코칭 & 상담','<p>학습 질문, 커리큘럼 상담, 수강확인증 발급 요청 모두<br>카카오톡 1:1 채팅으로 편하게 문의해주세요!</p><div class="coach-hours"><strong>운영시간</strong><span>월 ~ 금 10:00 AM ~ 6:00 PM</span></div><p class="coach-note">주말 및 공휴일 문의는 다음 영업일에 순차 답변드립니다.</p>'+channelButton,'coach');
  } else if(control.dataset.enroll!==undefined){
    openPopup('강의 수강 신청',`<p>선택하신 과정의 수강 신청 안내입니다.</p><label for="enroll-course">선택 과정</label><select id="enroll-course">${courses.map((_,i)=>`<option${i===Number(control.dataset.enroll)?' selected':''}>토익 기초영문법 ${i+1} (학습 1개월+복습 1개월 / 25만원)</option>`).join('')}</select><p>온라인 접수와 결제는 개설 준비 중입니다.</p>`);
  } else if(control.dataset.info){
    openPopup(control.dataset.info,'<p>수강 서비스 개설 전에 안내될 예정입니다.</p>');
  }
});
