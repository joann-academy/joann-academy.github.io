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
  accountLink.textContent = authSession ? '내 강의실' : '로그인';
  accountLink.href = authSession ? '#classroom' : '#login';
  document.querySelector('.join-link').hidden = Boolean(authSession);
}

function renderAccount(mode = location.hash.slice(1)) {
  if (!Object.hasOwn(accountModes,mode)) return;
  const title = accountModes[mode];
  const blocked = '<p>현재 회원 서비스는 개설 준비 중입니다. 강의 목록과 무료 연습은 바로 이용할 수 있습니다.</p><a class="button light" href="#practice">무료 연습 보기</a>';
  const email = '<label>이메일<input type="email" name="email" autocomplete="email" required></label>';
  const password = '<label>비밀번호<input type="password" name="password" autocomplete="' + (mode === 'login' ? 'current-password' : 'new-password') + '" ' + (mode === 'login' ? '' : 'minlength="8" ') + 'required></label>';
  const links = '<div class="account-links"><a href="#login">로그인</a><a href="#signup">회원가입</a><a href="#reset">비밀번호 찾기</a></div>';
  const formFields = mode === 'recovery' ? password : email + (mode === 'reset' ? '' : password);
  const form = `<form id="auth-form" data-mode="${mode}">${formFields}<button class="button purple" type="submit">${mode === 'reset' ? '재설정 메일 보내기' : title}</button><p id="auth-status" role="status"></p></form>`;
  const classroom = authSession
    ? '<p>계정 인증이 완료되었습니다. 결제와 수강 등록은 개설 후 이용할 수 있습니다.</p><button class="button light" id="sign-out">로그아웃</button><p id="auth-status" role="status"></p>'
    : '<p>로그인하면 내 강의실을 열 수 있습니다.</p><a class="button purple" href="#login">로그인</a>';
  const content = !authClient ? blocked : mode === 'classroom' ? classroom
    : mode === 'recovery' && !recoveryReady ? '<p>재설정 링크를 확인할 수 없습니다. 이메일로 다시 요청해 주세요.</p>' : form;
  accountPanel.innerHTML = `<div class="account-box"><p class="eyebrow">JOANN ENGLISH</p><h1>${title}</h1>${content}${links}</div>`;
}
document.addEventListener('account-route', event => renderAccount(event.detail));
accountPanel.addEventListener('submit', async event => {
  if (event.target.id !== 'auth-form' || !authClient) return;
  event.preventDefault();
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
renderAccount();
enableAuth();
