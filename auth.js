const accountPanel = document.getElementById('account-page');
const accountLink = document.getElementById('account-link');
const authConfig = window.JOANN_AUTH || {};
let authClient;
let authSession;
let recoveryReady = false;
const recoveryRedirect = location.origin + location.pathname + '?auth=recovery';
const confirmationRedirect = location.origin + location.pathname + '?auth=confirm';
const initialAuthMode = new URLSearchParams(location.search).get('auth');
const accountModes = {login:'로그인', signup:'회원가입', reset:'비밀번호 재설정', recovery:'새 비밀번호 설정', classroom:'내 강의실'};

function updateAccountLink() {
  accountLink.hidden = Boolean(authSession); document.getElementById("signup-link").hidden = Boolean(authSession);
}

function renderAccount(mode = location.hash.slice(1)) {
  const show = Object.hasOwn(accountModes,mode);
  const academy = document.getElementById('academy-page');
  const returning = !academy.hidden ? false : !show;
  academy.hidden = show;
  accountPanel.hidden = !show;
  if (!show) {
    if (returning) document.getElementById(mode || 'top')?.scrollIntoView();
    return;
  }
  const title = accountModes[mode];
  const email = '<label>이메일<input type="email" name="email" autocomplete="email" required></label>';
  const password = '<label>비밀번호<input type="password" name="password" autocomplete="' + (mode === 'login' ? 'current-password' : 'new-password') + '" ' + (mode === 'login' ? '' : 'minlength="8" ') + 'required></label>';
  const alternate = mode === 'signup' ? '<a class="btn dark" href="#login">로그인</a>' : '<a class="btn dark" href="#signup">회원가입</a>';
  const links = `<div class="account-links">${alternate}${mode === 'login' ? '<a href="#reset">비밀번호 찾기</a>' : ''}</div>`;
  const formFields = mode === 'recovery' ? password : email + (mode === 'reset' ? '' : password);
  const unavailable = !authClient;
  const form = `<form id="auth-form" data-mode="${mode}"><fieldset${unavailable ? ' disabled aria-describedby="auth-unavailable"' : ''} aria-label="${title}">${formFields}<button class="btn gold" type="submit">${mode === 'reset' ? '재설정 메일 보내기' : title}</button></fieldset>${unavailable ? '<p id="auth-unavailable">회원 서비스는 연결 준비 중입니다.</p>' : ''}<p id="auth-status" role="status"></p></form>`;
  const savedItems = [...savedCourses].sort().map(index =>
    `<li><a href="#grammar-${index + 1}">토익 기초영문법 ${index + 1}<small>총 8강 · 강의 목차 보기</small></a><button type="button" data-remove-course="${index}" aria-label="기초영문법 ${index+1} 관심 강의 삭제">삭제</button></li>`).join('');
  const classroom = `<div class="room-panel"><h2>수강 중인 강의</h2><p>등록된 강의가 없습니다. 온라인 수강 등록은 개설 준비 중입니다.</p></div><div class="room-panel"><h2>관심 강의</h2><p>관심 강의는 이 브라우저에 저장됩니다.</p>${savedItems ? '<ul class="saved-list">'+savedItems+'</ul>' : '<a class="btn dark" href="#detailed-courses">강의 둘러보기</a>'}</div>${authSession ? '<button class="btn dark" id="sign-out">로그아웃</button><p id="auth-status" role="status"></p>' : ''}`;
  const content = mode === 'classroom' ? classroom
    : mode === 'recovery' && !recoveryReady ? '<p>재설정 링크를 확인할 수 없습니다. 이메일로 다시 요청해 주세요.</p>' : form;
  accountPanel.innerHTML = `<div class="account-box"><p class="eyebrow">JOANN ENGLISH</p><h1>${title}</h1>${content}${authSession ? '' : links}</div>`;
}
const savedCourses = new Set();
try {
  const saved = JSON.parse(localStorage.getItem('joan-saved-courses') || '[]');
  if (Array.isArray(saved)) saved.filter(index=>Number.isInteger(index)&&index>=0&&index<2).forEach(index=>savedCourses.add(index));
} catch {}
function updateSavedCourses() {
  document.querySelectorAll('[data-save-course]').forEach(button=>{
    const saved = savedCourses.has(Number(button.dataset.saveCourse));
    button.setAttribute('aria-pressed',String(saved));
    button.textContent = saved ? '관심 강의 저장됨' : '관심 강의 저장';
  });
}
document.addEventListener('click',event=>{
  const control = event.target.closest('[data-save-course], [data-remove-course]');
  if (!control) return;
  const index = Number(control.dataset.saveCourse ?? control.dataset.removeCourse);
  if (savedCourses.has(index)) savedCourses.delete(index);
  else savedCourses.add(index);
  try { localStorage.setItem('joan-saved-courses',JSON.stringify([...savedCourses])); } catch {}
  updateSavedCourses();
  if (control.dataset.removeCourse !== undefined) renderAccount();
});
window.addEventListener('hashchange',()=>{
  renderAccount();
  if (!accountPanel.hidden) {
    window.scrollTo(0,0);
    const heading = accountPanel.querySelector('h1');
    heading.tabIndex = -1;
    heading.focus({preventScroll:true});
  }
});
accountPanel.addEventListener('submit', async event => {
  if (event.target.id !== 'auth-form') return;
  event.preventDefault();
  if (!authClient) return;
  const form = event.target;
  const action = form.dataset.mode;
  const fields = new FormData(form);
  const email = fields.get('email');
  const password = fields.get('password');
  const status = document.getElementById('auth-status');
  const submit = form.querySelector('button');
  submit.disabled = true;
  status.textContent = '처리 중입니다.';
  try {
    const auth = authClient.auth;
    const result = action === 'signup' ? await auth.signUp({email,password,options:{emailRedirectTo:confirmationRedirect}})
      : action === 'reset' ? await auth.resetPasswordForEmail(email,{redirectTo:recoveryRedirect})
      : action === 'recovery' ? await auth.updateUser({password})
      : await auth.signInWithPassword({email,password});
    if (result.error) {
      status.textContent = action === 'login' ? '로그인할 수 없습니다. 이메일, 비밀번호와 이메일 인증 여부를 확인해 주세요.'
        : '요청을 처리할 수 없습니다. 입력 내용을 확인하고 다시 시도해 주세요.';
      return;
    }
    if (action === 'login' || action === 'recovery' || result.data?.session) {
      recoveryReady = false;
      location.hash = 'classroom';
    } else {
      status.textContent = action === 'signup' ? '받은편지함에서 회원가입 인증 링크를 확인해 주세요.'
        : '입력한 이메일에 연결된 계정이 있으면 재설정 메일이 발송됩니다.';
    }
    form.reset();
  } catch {
    status.textContent = '연결에 문제가 발생했습니다. 잠시 후 다시 시도해 주세요.';
  } finally { submit.disabled = false; }
});
accountPanel.addEventListener('click', async event => {
  if (event.target.id !== 'sign-out' || !authClient) return;
  const {error} = await authClient.auth.signOut().catch(()=>({error:true}));
  if (error) { document.getElementById('auth-status').textContent = '로그아웃을 완료하지 못했습니다. 다시 시도해 주세요.'; return; }
  location.hash = 'login';
});
async function enableAuth() {
  if (!authConfig.url || !authConfig.publishableKey) return;
  try {
    const {createClient} = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.86.0/+esm');
    authClient = createClient(authConfig.url, authConfig.publishableKey, {auth:{flowType:'pkce'}});
    authClient.auth.onAuthStateChange((event,session)=>{
      authSession = session;
      if (event === 'PASSWORD_RECOVERY') {
        recoveryReady = true;
        history.replaceState(null,'',location.pathname+'#recovery');
        document.dispatchEvent(new Event('account-auth-route'));
      } else if (event === 'SIGNED_OUT') recoveryReady = false;
      updateAccountLink();
      if (['INITIAL_SESSION','SIGNED_OUT','PASSWORD_RECOVERY'].includes(event)) renderAccount();
    });
    if (initialAuthMode === 'confirm' && !location.hash) location.hash = 'classroom';
  } catch {
    authClient = undefined;
  } finally { renderAccount(); }
}
document.addEventListener('account-auth-route',()=>window.dispatchEvent(new Event('hashchange')));
updateSavedCourses();
renderAccount();
enableAuth();

