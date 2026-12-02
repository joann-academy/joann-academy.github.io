const tiers = ['600+', '700+', '800+', '900+', '950+'];
// 각 행은 목표 점수, 영역, 상품명, 수강료, 기간, 차시 목차를 정의합니다.
const courseRows = [
[0,'LC','첫 토익 LC 기본',119000,45,'시험 구성과 듣기 준비|Part 1 사람·사물 구분|Part 2 의문사 구분|Part 3 상황과 화자 찾기|Part 4 안내방송 핵심 듣기|파트별 미니 점검'],
[0,'RC','첫 토익 RC 문장구조',129000,45,'품사와 문장 성분|주어와 동사 찾기|목적어와 보어 구분|수식어구 괄호 치기|Part 5 품사 문제|짧은 이메일 읽기'],
[0,'RC','기초 문법 다시 시작',109000,40,'명사와 관사|형용사와 부사|현재와 과거 시제|전치사와 접속사|동명사와 부정사|기초 문법 종합 점검'],
[0,'특강','토익 기본 어휘와 표현',100000,35,'사무실과 일정|전화와 이메일|쇼핑과 환불|출장과 교통|시설과 안내|한 문장으로 복습하기'],
[1,'LC','700+ LC 유형 완성',149000,50,'사진 속 위치와 동작|Part 2 의문문별 응답|간접 응답 익히기|Part 3 목적과 문제 상황|Part 4 일정과 지시 사항|유형별 오답 점검'],
[1,'RC','700+ RC 유형 완성',159000,50,'품사와 수 일치|시제와 태 판단|관계절과 분사구|Part 6 연결 표현|Part 7 단일 지문|시간 제한 혼합 문제'],
[1,'LC','Part 2 질문·응답 집중',139000,40,'Who와 When|How와 Why|부정·부가 의문문|제안과 부탁|돌려 말하는 응답|질문별 오답 분류'],
[1,'RC','Part 5 기본부터 시간 단축',149000,45,'빈칸 주변으로 품사 판단|자동사와 타동사|수식 구조와 수 일치|전치사와 접속사|어휘와 문법 풀이 순서|시간 제한 풀이 및 복기'],
[1,'특강','업무 상황 토익 보카',119000,40,'채용과 인사|계약과 견적|영업과 마케팅|배송과 재고|교육과 행사|유의어와 바꿔 쓰기'],
[2,'LC','800+ LC 실전 빌드업',179000,60,'Part 2 우회 응답|Part 3 다음 행동 예측|화자의 의도 판단|Part 4 숫자와 조건|도표 연계 근거 잡기|제한 시간 실전 점검'],
[2,'RC','800+ RC 실전 빌드업',189000,60,'Part 5 문법과 어휘 구분|Part 6 문장 삽입|Part 7 메시지와 기사|복수 지문 키워드 연결|동의 표현 찾기|시간 배분 연습'],
[2,'LC','Part 3·4 대화와 담화 집중',169000,50,'질문 먼저 읽기|대화의 문제와 해결|시간과 일정 변경 듣기|안내방송과 음성 메시지|그래픽 정보 결합|유형 혼합 훈련'],
[2,'RC','Part 7 단일 지문 집중',169000,50,'이메일 목적과 대상|공지와 광고 조건|채팅의 짧은 암시|기사 핵심 표시|문장 위치 추론|지문별 풀이 시간 점검'],
[2,'특강','800+ 미니 모의고사 해설',179000,55,'듣기 미니 세트 1|읽기 미니 세트 1|듣기 미니 세트 2|읽기 미니 세트 2|오답 원인 분류|개인별 복습 계획'],
[3,'LC','900+ LC 고난도 공략',219000,70,'질문의 전제와 완곡 표현|의도 문제의 전후 맥락|3인 대화 화자 추적|변경 전후 정보 비교|도표·조건 고난도 세트|집중력과 마킹 점검'],
[3,'RC','900+ RC 고난도 공략',229000,70,'문법 경계 유형|다의어와 어휘 결합|지문 삽입의 전후 연결|복수 자료 교차 검증|추론과 함정 선택지|후반부 시간 배분'],
[3,'RC','Part 7 이중·삼중 지문 공략',199000,60,'이메일과 첨부문서 연결|청구서와 공지 대조|채팅과 일정표 대조|인물·일정·가격 표기|간접 근거로 추론하기|복수 지문 실전 세트'],
[3,'LC','의도·도표 고난도 듣기',189000,55,'의도 단서에 표시하기|부탁과 거절의 맥락|지도 방향과 위치|표의 행과 열 좁히기|변동 조건 듣기|실전 속도 복기'],
[3,'특강','900+ 파이널 모의고사 해설',239000,75,'실전 세트 1 풀이 전략|실전 세트 1 LC 해설|실전 세트 1 RC 해설|실전 세트 2 LC 해설|실전 세트 2 RC 해설|시험 직전 오답 복습'],
[4,'LC','950+ LC 최상위 실전',259000,80,'고난도 짧은 응답|의도와 태도 추론|세 화자의 정보 전환|고난도 수치와 조건|빠른 대화 맥락 복원|취약 유형 집중 훈련'],
[4,'RC','950+ RC 최상위 실전',269000,80,'드문 어휘 결합|혼동되는 분사와 접속 표현|문맥 속 어휘 선택|모호한 진술의 근거 대조|복수 지문의 제한 시간 풀이|선택지 정밀 검토'],
[4,'RC','고득점 어휘·패러프레이징',199000,60,'문맥에 따른 다의어|채용·행사 동의 표현|계약·결제 표현 바꾸기|완곡 표현의 의미|부분 일치 오답 제거|지문과 선택지 대조 훈련'],
[4,'특강','950+ 만점 도전 모의고사 해설',299000,90,'실전 세트 1 LC 분석|실전 세트 1 RC 분석|실전 세트 2 LC 분석|실전 세트 2 RC 분석|한 문제 차이의 원인 분석|최종 시간 및 마킹 점검'],
[4,'특강','시험 직전 오답 리셋',159000,45,'오답 기록 분류|LC 반응 지연 줄이기|RC 재독 구간 찾기|시간 손실이 큰 문제 처리|미니 세트 반복 점검|시험 전날 복습 순서'],
];
const courses = courseRows.map(([level, type, title, price, days, outline], index) => ({
  id: 'c' + (index + 1), level, type, title, price, days, lessons: outline.split('|')
}));
const grammarBenefits = ['수업자료 PDF', '토익 주제별 어휘 자료', '토익 빈출 다의어 자료', '토익 유형 변형 Part 5·6 연습자료', '카카오톡 1:1 코칭 (월~금 오전 10시~오후 6시)'];
const foundationCourses = [
  ['g1', 1, '토익 RC의 시작, 8품사와 문장성분|문장의 5형식 (1·2형식)|문장의 5형식 (3~5형식)|품사 결정과 토익 기초 어휘|문장 구조와 주어·동사의 수 일치|문장 구조와 주어·동사의 태|문장 구조와 주어·동사의 시제|준동사 비교, 부정사와 동명사'],
  ['g2', 9, '분사|접속사·접속부사·전치사의 구분|관계사|명사·한정사·부정대명사|대명사 핵심|형용사·부사 핵심|비교구문|전치사']
].map(([id, start, topics], index) => ({
  id, start, level: 0, type: 'RC', title: '토익 기초영문법 ' + (index + 1),
  price: 250000, period: '학습 1개월 + 복습 1개월', lessons: topics.split('|'), benefits: grammarBenefits,
  summary: index === 0
    ? '8품사와 문장 성분부터 시작해 5형식, 수 일치, 태, 시제와 준동사까지 토익 RC의 기초를 다집니다.'
    : '분사와 관계사부터 품사별 핵심과 비교구문까지, 기초영문법 1에서 배운 문장 구조를 토익 RC 문제에 적용합니다.'
}));

const packRows = [['첫 토익 스타트',1,2,198000],['유형 완성',5,6,248000],['실전 빌드업',10,11,288000],['고득점 공략',15,16,348000],['최상위 실전',20,21,396000]];
const packs = packRows.map(([name, lc, rc, price], level) => {
  const included = [courses[lc - 1], courses[rc - 1]];
  const original = included.reduce((sum, course) => sum + course.price, 0);
  return {id: 'p' + (level + 1), level, title: tiers[level] + ' ' + name + ' 패키지', price, included, original, discount: Math.round((original-price)/original*100), days: Math.max(...included.map(course=>course.days))};
});
const samples = {
LC:[
['Where is the new printer?', ['It’s next to the elevator.', 'I’d like two copies.', 'Yes, it prints in color.'],0,'Where는 장소를 묻습니다. 프린터와 관련된 단어보다 위치를 나타내는 next to를 듣는 것이 중요합니다.'],
['Could you send me the revised schedule?', ['The conference room is upstairs.', 'I already forwarded it this morning.', 'It begins on Friday.'],1,'부탁에 대해 이미 보냈다고 답합니다. Yes가 없어도 상황에 맞는 응답입니다.'],
['The 9 a.m. tour is full, but I can put you on the noon tour if you don’t mind waiting.', ['The visitor can join at noon.', 'The morning tour was canceled.', 'The noon tour is already full.'],0,'full의 대상은 9시 투어입니다. but 뒤에서 정오 투어가 대안으로 제시됩니다.'],
['The west entrance is closed today. If you’re visiting the exhibition, please use the entrance beside the café.', ['Use the entrance beside the café.', 'Go to the west entrance.', 'Meet a guide inside the café.'],0,'전시장 방문객이 이용할 입구는 카페 옆입니다. 서쪽 입구는 폐쇄됐습니다.'],
['I can approve the revised quote, provided installation is included in the quoted price.', ['The speaker requests a separate invoice.', 'Approval depends on installation being included.', 'The speaker has already rejected the quote.'],1,'provided는 조건을 나타냅니다. 견적 금액에 설치가 포함되어야 승인할 수 있습니다.']],
RC:[
['The assistant prepared a _____ report for the manager.', ['detail', 'detailed', 'detail carefully'],1,'빈칸은 명사 report를 수식하는 자리입니다. 형용사 detailed가 알맞습니다.'],
['Please contact reception _____ you need a parking pass.', ['during', 'if', 'despite'],1,'뒤에 주어와 동사가 있는 절이 이어집니다. 조건을 나타내는 접속사 if가 알맞습니다.'],
['The office will be closed on Friday. Orders received after Thursday noon will be processed on Monday. When will an order placed at 3 p.m. Thursday be processed?', ['Thursday', 'Friday', 'Monday'],2,'목요일 3시는 정오 이후입니다. 금요일 휴무와 함께 처리 일정을 구분해 읽어야 합니다.'],
['The venue seats 150, but bookings of more than 120 require prior approval. What applies to a booking for 130 people?', ['It exceeds the venue capacity.', 'It requires prior approval.', 'It qualifies for an automatic discount.'],1,'수용 인원 150명과 승인 기준 120명이 다릅니다. 130명은 사전 승인 대상입니다.'],
['The supplier agreed to waive the delivery fee, contingent on payment within ten business days. What must the customer do to avoid the fee?', ['Pay within ten business days.', 'Request a different carrier.', 'Purchase a larger order.'],0,'contingent on은 어떤 조건에 달려 있음을 뜻합니다. 열 영업일 안에 지급하는 것이 배송비 면제 조건입니다.']],
특강:[
['What does “reschedule” mean?', ['Change the time of an event.', 'Attend an event online.', 'Register a new account.'],0,'reschedule은 예정된 일정의 시간이나 날짜를 변경한다는 뜻입니다.'],
['The goods are currently out of stock. What does this mean?', ['The goods are on sale.', 'The goods are unavailable now.', 'The goods have been delivered.'],1,'out of stock은 재고가 없어 지금 구매하거나 출고할 수 없다는 뜻입니다.'],
['The manager will look into the issue. What will the manager do?', ['Ignore it.', 'Investigate it.', 'Postpone the meeting.'],1,'look into는 문제의 원인이나 세부 내용을 조사한다는 뜻입니다.'],
['The contract will lapse unless both parties renew it. What will happen without renewal?', ['It will take effect.', 'It will automatically expire.', 'It will be transferred.'],1,'lapse는 약정이나 권리가 기간 만료로 효력을 잃는 것을 뜻합니다.'],
['The figures are preliminary and subject to revision. Which statement is supported?', ['The figures may change.', 'The figures have been audited.', 'The figures cannot be disclosed.'],0,'preliminary는 잠정적이라는 뜻이며 subject to revision은 수정될 수 있음을 나타냅니다.']]
};
