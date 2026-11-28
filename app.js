'use strict';

const main = document.querySelector('#main');
const menu = document.querySelector('#menu');
const menuButton = document.querySelector('#menu-button');
const shade = document.querySelector('#shade');
const drawings = {
  bell:'<path d="M5 18h14l-2-3V9a5 5 0 0 0-10 0v6zM10 21h4"/>',
  user:'<circle cx="11" cy="7" r="3.5"/><path d="M3 21v-2a7 7 0 0 1 7-6h2a7 7 0 0 1 7 6v2zM20 5a7 7 0 0 1 0 8"/>',
  services:'<rect x="3" y="3" width="7" height="7" rx="1.4"/><rect x="14" y="3" width="7" height="7" rx="1.4"/><rect x="3" y="14" width="7" height="7" rx="1.4"/><rect x="14" y="14" width="7" height="7" rx="1.4"/>',
  check:'<path d="M9 4H5v16h14v-5M9 17v-5m4 5v-3"/><circle cx="16" cy="7" r="4"/><path d="M19 10l3 3"/>',
  off:'<path d="M12 2v10M6 5a9 9 0 1 0 12 0M4 21L21 4"/>',
  on:'<path d="M12 2v10M6 5a9 9 0 1 0 12 0"/>',
  usage:'<path d="M3 3v18h18M7 17V7h3v10m3 0V4h3v13m3 0v-6h2v6"/>',
  settings:'<path d="M9 3h6l1 4 4 1 1 5-3 2v4l-5 2-3-3-4 1-3-4 2-4-1-4 4-1z"/><circle cx="12" cy="12" r="3"/>',
  done:'<circle cx="12" cy="12" r="9"/><path d="m7 12 3 3 7-7"/>',
  help:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 8h8m-8 4h8m-8 4h5"/>',
  home:'<path d="m3 10 9-7 9 7v10h-6v-6H9v6H3z"/>',
  login:'<path d="M11 4h9v16h-9m-8-8h12m-4-4 4 4-4 4"/>',
  lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',
};
const icon = name => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${drawings[name] || drawings.help}</svg>`;
const heading = (title, name) => `<h1 class="heading">${icon(name)}${title}</h1>`;
const section = (body, kind = '') => `<section class="panel ${kind}">${body}</section>`;
const action = (label, hash, kind = 'primary') => `<a class="${kind}" href="#${hash}">${label}</a>`;
const submit = (label, kind = 'primary') => `<button class="${kind}" type="submit">${label}</button>`;
const actions = body => `<div class="actions">${body}</div>`;
const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const options = (items, selected = '') => items.map(item => {
  const [value, label] = Array.isArray(item) ? item : [item, item];
  return `<option value="${escapeHtml(value)}"${String(selected) === String(value) ? ' selected' : ''}>${escapeHtml(label)}</option>`;
}).join('');
const select = (name, items, selected, placeholder = '') => `<select id="${name}" name="${name}" required>${placeholder ? '<option value="">' + placeholder + '</option>' : ''}${options(items, selected)}</select>`;
const field = (label, name, type = 'text', extra = '') => {
  const input = `<input id="${name}" name="${name}" type="${type}" ${extra}>`;
  const control = type === 'password' ? `<span class="password">${input}<button type="button" data-password="${name}">표시</button></span>` : input;
  return `<label class="field" for="${name}"><span>${label}</span>${control}</label>`;
};
const labeled = (label, name, control) => `<label class="field" for="${name}"><span>${label}</span>${control}</label>`;
const accordion = (title, content) => `<details class="accordion"><summary>${title}</summary>${content}</details>`;
const form = (type, body) => `<form data-form="${type}">${body}<p class="notice" role="alert" hidden></p></form>`;
const check = (name, label, selected = false) => `<label class="check"><input name="${name}" type="checkbox" ${selected ? 'checked' : ''}>${label}</label>`;

const buildings = [['river','한강 센트럴 7층'],['forest','서울숲 업무동 3층'],['garden','가온빌딩 2층']];
const questions = ['가장 좋아하는 음식은 무엇인가요?','첫 반려동물의 이름은 무엇인가요?','가장 좋아하는 계절은 무엇인가요?'];
const checkTitle = '최근 가스 사용';
const usageTitle = '가스·전기 사용량 내역';
const serviceLinks = [['check',checkTitle,'지난 1시간 동안 사용했는지 확인'],['off','원격 차단'],['on','원격 복귀'],['usage',usageTitle,'날짜와 시간별 사용량 조회'],['settings','설정']];
const links = [['home','홈'],['help','이용 방법'],['profile','내 정보'],['property','건물 선택'],['settings','설정'],['login','로그인']];
const announcements = [
  ['2026.11.25','서비스 점검 안내','12월 2일 오전 1시부터 3시까지 서비스 점검이 진행됩니다.'],
  ['2026.11.18','알림 설정 안내','건물별 알림과 개인 알림을 설정에서 관리할 수 있습니다.'],
];
const initialResults = [
  {date:'11.27 10:45',title:'한강 센트럴 7층',body:'가스 사용 상태를 확인했습니다. 최근 60분 동안 사용 기록이 없습니다.'},
  {date:'11.26 18:20',title:'서울숲 업무동 3층',body:'가스 사용 상태 확인을 완료했습니다.'},
  {date:'11.25 09:05',title:'한강 센트럴 7층',body:'에너지 사용량 조회가 가능합니다.'},
];
function loadState() {
  try { return JSON.parse(localStorage.getItem('energy-demo')) || {}; }
  catch { return {}; }
}
const state = {building:'river',email:'사용자 예시',results:initialResults,gas:{},personal:{},alerts:{},users:[],linked:false,signedIn:false,...loadState()};
const save = () => {
  try { localStorage.setItem('energy-demo', JSON.stringify(state)); }
  catch { /* 저장이 제한된 환경에서는 현재 탭에서만 상태를 유지합니다. */ }
};
const buildingName = id => buildings.find(([key]) => key === id)?.[1] || buildings[0][1];
const propertySelect = (selected, placeholder) => select('building', buildings, selected, placeholder);
const usage = {energy:'gas',period:'month',year:'2026',month:'11',day:'27',contract:'1'};
let completion = '';
let pending = null;
const go = route => {
  if (location.hash === '#' + route) render();
  else location.hash = route;
};
function setMenu(open, restore = false) {
  menu.hidden = shade.hidden = !open;
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
  if (open) menu.querySelector('a')?.focus();
  else if (restore) menuButton.focus();
}
function feed(id, title, symbol, entries) {
  const row = ([date, name, body], index) => `<div class="entry" ${index ? 'hidden' : ''}><time>${escapeHtml(date)}</time><strong>${escapeHtml(name)}</strong><p ${index ? '' : 'hidden'}>${escapeHtml(body)}</p></div>`;
  return `<section><h2>${icon(symbol)}${title}</h2><div class="feed"><div id="${id}">${entries.map(row).join('')}</div><button class="more" type="button" data-feed="${id}" aria-expanded="false" aria-controls="${id}">더 보기 ⌄</button></div></section>`;
}
const contact = () => '<section class="contact"><h2>문의 안내</h2><p>서비스 이용 방법과 알림 설정을 확인해 주세요.</p><a href="#help">이용 방법 보기</a></section>';
function home() {
  return `<h1 hidden>에너지 관리 홈</h1><div class="home-news">${feed('announcements','공지사항','bell',announcements)}${feed('results','결과 알림','user',state.results.map(({date,title,body}) => [date,title,body]))}</div><section class="services"><h2>${icon('services')}서비스 및 기능</h2><div class="tiles">${serviceLinks.map(([hash,label,detail]) => `<a class="tile" href="#${hash}" aria-labelledby="tile-${hash}"${detail ? ` aria-describedby="tile-${hash}-detail"` : ''}>${icon(hash)}<span id="tile-${hash}">${label}</span>${detail ? `<span id="tile-${hash}-detail" class="tile-detail">${detail}</span>` : ''}</a>`).join('')}</div></section>${contact()}`;
}
function property() {
  return heading('건물 선택','home') + form('property',section('<p>관리할 건물을 선택해 주세요.</p>' + labeled('건물','building',propertySelect(state.building,'선택'))) + actions(submit('다음','secondary')));
}
function device(route) {
  const name = serviceLinks.find(([id]) => id === route)[1];
  let status = '';
  if (state.gas[state.building] !== undefined) {
    status = `<p class="hint">예시 공급 상태 · ${state.gas[state.building] ? '공급 중' : '차단됨'}</p>`;
  }
  const isCheck = route === 'check';
  const instruction = isCheck ? '지난 1시간의 가스 사용 여부를 확인할 건물을 선택해 주세요.' : `${name}을 진행할 건물을 선택해 주세요.`;
  const question = isCheck ? '선택한 건물이 지난 1시간 동안 가스를 사용했는지 확인할까요?' : `선택한 건물에서 ${name}을 진행할까요?`;
  return heading(name,route) + form(route,section(`<p>${instruction}</p>` + labeled('건물','building',propertySelect(state.building,'선택')) + status) + actions(`<p>${question}</p>${submit('예')}<p class="hint">예시 화면입니다. 실제 가스 공급에는 영향이 없습니다.</p>`));
}
function energyChart() {
  const isGas = usage.energy === 'gas';
  const days = new Date(Number(usage.year),Number(usage.month),0).getDate();
  const count = usage.period === 'month' ? 12 : usage.period === 'day' ? days : 24;
  const unit = isGas ? 'm³' : 'kWh';
  const unitName = isGas ? '세제곱미터' : '킬로와트시';
  const top = isGas ? (usage.period === 'month' ? 80 : 4) : (usage.period === 'month' ? 400 : 40);
  const key = buildings.findIndex(([id]) => id === state.building)*7 + Number(usage.contract)*5 + (Number(usage.year)-2026)*13 + Number(usage.month)*3 + Number(usage.day);
  const samples = [52,70,83,73,90,68,58,74,54,42,42,41,55,60,45,48,64,77,70,88,85,73,89,75,70,68,53,75,70,55,63];
  const values = Array.from({length:count},(_,i) => samples[(i+(key+1000)%samples.length)%samples.length]);
  const labels = values.map((_,i) => usage.period === 'month' ? `${i+1}월` : usage.period === 'day' ? `${i+1}일` : `${String(i).padStart(2,'0')}:00`);
  return `<div class="chart"><div class="chart-top"><span class="chart-unit">단위 · <abbr title="${unitName}">${unit}</abbr></span><output id="reading" aria-live="polite" aria-atomic="true">막대를 선택하면 사용량이 표시됩니다</output></div><div class="plot"><div class="scale" aria-hidden="true">${[1,.75,.5,.25,0].map(n => '<span>'+top*n+'</span>').join('')}</div><div class="bars">${values.map((v,i) => {
    const value = (v*top/100).toLocaleString('ko-KR',{maximumFractionDigits:1});
    const amount = `${value} ${unit}`;
    const description = `${labels[i]} · ${amount}`;
    return `<button class="bar" type="button" data-reading="${amount}" data-period-label="${labels[i]}" aria-label="${description}" aria-pressed="false"><i style="height:${v}%"></i></button>`;
  }).join('')}</div></div><div class="axis" aria-hidden="true">${labels.map((label,i) => `<span>${usage.period === 'month' && (i % 2 === 0 || i === 11) || usage.period === 'day' && i % 5 === 0 || usage.period === 'hour' && i % 4 === 0 ? label : ''}</span>`).join('')}</div></div>`;
}
function usagePage() {
  const units = [['gas','가스'],['electric','전기']];
  const periods = [['month','월별'],['day','일별'],['hour','시간별']];
  const buttons = (key, items) => items.map(([value,label]) => `<button type="button" data-usage="${key}" data-value="${value}" aria-pressed="${usage[key]===value}">${label}</button>`).join('');
  const range = (n,suffix) => Array.from({length:n},(_,i) => [i+1,`${i+1}${suffix}`]);
  const fieldRow = (name,label,control) => `<div class="inline"><label for="${name}">${label}</label>${control}</div>`;
  const days = new Date(Number(usage.year),Number(usage.month),0).getDate();
  const dates = `<div class="inline period-fields">${select('year',[[2024,'2024년'],[2025,'2025년'],[2026,'2026년']],usage.year)}${usage.period==='month' ? '<span>1월~12월</span>' : select('month',range(12,'월'),usage.month)}${usage.period==='hour' ? select('day',range(days,'일'),usage.day) : ''}</div>`;
  const title = periods.find(([val])=>val===usage.period)[1]+' '+units.find(([val])=>val===usage.energy)[1]+' 사용량';
  return heading(usageTitle,'usage') + section('<p>선택한 건물의 에너지 사용량을 확인할 수 있습니다.</p><hr>' + fieldRow('building','건물',propertySelect(state.building)) + (usage.energy==='electric' ? fieldRow('contract','계약',select('contract',[[1,'전기 계약 1'],[2,'전기 계약 2']],usage.contract)) : ''),'white') + `<div class="tabs" role="group" aria-label="에너지원">${buttons('energy',units)}</div>` + section(`<div class="period" role="group" aria-label="조회 주기">${buttons('period',periods)}</div>${dates}`,'white') + section(`<h2>${icon('usage')}${title}</h2>${energyChart()}<p class="hint">막대를 터치하거나 클릭하면 사용량이 표시됩니다. 키보드로는 탭으로 이동한 뒤 엔터 또는 스페이스바로 선택하세요.</p><p class="hint">그래프에는 예시 사용량이 표시됩니다.</p>`);
}
function settings() {
  const users = state.users.map((name,i) => action(escapeHtml(name),'member-'+i,'secondary')).join('');
  const alertLink = (hash,title,detail) => `<a class="secondary settings-link" href="#${hash}" aria-labelledby="${hash}-title" aria-describedby="${hash}-detail"><span id="${hash}-title">${title}</span><span class="settings-detail" id="${hash}-detail">${detail}</span></a>`;
  return heading('설정','settings') + section(`<h2>${icon('bell')}알림 설정</h2>
    <div class="stack">
      ${alertLink('personal','개인 알림 설정','내가 받을 이메일·메신저 알림과 시간 관리')}
      ${alertLink('alerts','건물 알림 설정','선택한 건물의 자동 알림과 연락처 관리')}
      <div class="selected-building"><span>선택한 건물 <strong>${buildingName(state.building)}</strong></span><a href="#property">건물 변경</a></div>
    </div>`,'white') + section(`<div class="stack">
      <h2>${icon('user')}계정 및 사용자</h2>
      ${action('내 계정 정보','profile','secondary')}
      <h3 class="registered-title">등록 사용자</h3>
      ${users || '<p class="hint">추가된 사용자가 없습니다</p>'}
      ${action('사용자 추가','add-user','secondary')}
    </div>`);
}
function profile() {
  return heading('설정','settings') + section(`<h2>${icon('user')}내 정보</h2><div class="stack"><h2 class="section-name">메신저 연동</h2><p>${state.linked?'예시 연동 완료':'연동 대기'}</p>${action('메신저 연동 관리','messenger','green')}<hr><h2 class="section-name">이메일</h2><p>${escapeHtml(state.email)}</p><a href="#email">이메일 변경</a><a href="#password">비밀번호 변경</a></div>`) + actions(action('개인 알림 설정','personal','secondary'));
}
const times = Array.from({length:24},(_,i)=>[i,i+'시']);
const durations = [[1,'1시간'],[2,'2시간'],[3,'3시간'],[4,'4시간'],[6,'6시간']];
function notifications(kind) {
  const values = kind==='personal' ? state.personal : (state.alerts[state.building] || {});
  const row = (label,name,items,initial) => labeled(label,name,select(name,items,values[name] ?? initial));
  const group = (title,body) => `<div class="group"><h2 class="section-name">${title}</h2>${body}</div>`;
  const personal = group('전날 가스 미사용 알림',check('unused','이메일로 받기',values.unused ?? true)+check('unusedMessage','메신저로 받기',values.unusedMessage)+row('알림 시간','unusedTime',times,9))
    + group('에너지 사용량 알림',check('energy','이메일로 받기',values.energy ?? true)+check('energyMessage','메신저로 받기',values.energyMessage)+row('알림 주기','frequency',['매주','매월'],'매주')+row('알림 요일','weekday',['월요일','화요일','수요일','목요일','금요일','토요일','일요일'],'월요일')+row('알림 시간','energyTime',times,9))
    + group('가스 사용량 수집 실패 알림',check('failure','이메일로 받기',values.failure ?? true));
  const phone = (name,required) => field(name==='phone'?'전화번호 1':'전화번호 2',name,'tel',`pattern="[0-9]{9,11}" placeholder="숫자만 입력" value="${escapeHtml(values[name])}" ${required?'required':''}`);
  const alerts = group('자동 알림 연락처',phone('phone',true)+phone('phone2',false)+row('메신저 알림 대상','recipient',['대표 사용자',...state.users],'대표 사용자')+check('message','메신저로 받기',values.message))
    + group('장시간 사용 알림',check('call','전화 알림 받기',values.call ?? true)+row('여름 기준','summer',durations,2)+row('겨울 기준','winter',durations,4)+'<p class="hint">설정한 사용 시간을 초과하면 알림을 받도록 설정할 수 있습니다.</p>');
  return heading('설정','settings') + section(`<h2>${icon(kind==='personal'?'user':'home')}${kind==='personal'?'개인 알림 설정':'건물 알림 설정'}</h2>`,'white') + form(kind,section(kind==='personal'?personal:alerts)+actions(submit('확인하기','secondary')));
}
const required = 'required';
const newPassword = 'required minlength="8" maxlength="20" autocomplete="new-password"';
const passwordHint = '<p class="hint">영문 대문자, 소문자, 숫자 중 두 종류 이상을 조합해 8~20자로 입력해 주세요.</p>';
function passwordFields() {
  return field('새 비밀번호','password','password',newPassword)+passwordHint+field('새 비밀번호 확인','confirmPassword','password',newPassword);
}
function securityFields() {
  return '<h2 class="section-name">보안 질문 설정</h2><p>본인 확인에 사용할 질문과 답변을 입력해 주세요.</p>'+labeled('질문','question',select('question',questions,'','선택'))+field('답변','answer','text','required maxlength="20"');
}
function account(route) {
  const loginId = field('로그인 아이디','loginId','text','required autocomplete="username"');
  if (route==='login' || route==='messenger') {
    const isLogin = route==='login';
    return heading(isLogin?'로그인':'메신저 연동','login') + form(route,section('<h2>서비스 점검 안내</h2><p>'+announcements[0][2]+'</p><hr><p>예시 아이디와 비밀번호를 입력해 주세요.</p>'+loginId+field('비밀번호','password','password','required autocomplete="current-password"'))+actions(submit(isLogin?'로그인':'연동하기')+'<a href="#recover">비밀번호를 잊으셨나요?</a>'+action(isLogin?'이용자 등록':'돌아가기',isLogin?'signup':'profile','secondary')));
  }
  if (route==='recover') return heading('비밀번호 찾기','lock')+form(route,section('<p>등록한 예시 아이디와 보안 질문을 입력해 주세요.</p>'+loginId+'<hr>'+securityFields())+actions(submit('다음','secondary')));
  if (route==='reset') return heading('새 비밀번호 설정','lock')+form(route,section(passwordFields())+actions(submit('변경하기')));
  if (route==='signup') return heading('이용자 등록','user')+form(route,section('<h2>로그인 정보</h2>'+loginId+passwordFields())+actions(submit('다음','secondary')));
  if (route==='signup-details') return heading('이용자 등록','user')+form(route,section('<h2>사용자 정보 설정</h2>'+field('이메일','email','email',required)+field('첫 번째 연락처','phone','tel','required pattern="[0-9]{9,11}"')+field('두 번째 연락처','phone2','tel','pattern="[0-9]{9,11}"')+'<hr>'+securityFields())+actions(submit('다음','secondary')));
  if (route==='password') return heading('설정','settings')+section('<h2>비밀번호 변경</h2>','white')+form(route,section(field('현재 비밀번호','current','password','required autocomplete="current-password"')+passwordFields())+actions(submit('변경하기')));
  const adding = route==='add-user';
  if (route==='add-details') return heading('사용자 추가 등록','user')+form(route,section(securityFields())+actions(submit('다음','secondary')));
  return heading('설정','settings')+section('<h2>'+(adding?'사용자 추가':'이메일 변경')+'</h2>','white')+form(route,section(accordion('확인 사항','<p>이 시연에서는 입력한 주소로 이메일을 발송하지 않습니다.</p>')+(adding?'':'<p>현재 이메일 · '+escapeHtml(state.email)+'</p>')+field('이메일','email','email',required)+field('이메일 확인','confirmEmail','email',required)+(adding?passwordFields():''))+actions(submit(adding?'다음':'등록하기')));
}
const help = () => heading('이용 방법','help') + section('<p>에너지 관리의 기능별 이용 방법을 확인하세요.</p>'+
  accordion(checkTitle,'<p>확인할 건물을 선택하고 요청을 제출하면 최근 1시간의 가스 사용 여부를 확인할 수 있습니다.</p>')+
  accordion('원격 차단 및 복귀','<p>홈에서 기능과 건물을 선택한 뒤 예시 요청을 진행하세요.</p>')+
  accordion(usageTitle,'<p>에너지 종류와 조회 기간을 선택한 뒤 그래프 막대를 눌러 사용량을 확인하세요.</p>')+
  accordion('건물 및 개인 알림 설정','<p>설정에서 건물 알림을, 내 정보에서 개인 알림을 관리할 수 있습니다.</p>'));
function confirmPage() {
  if (!pending) return heading('확인','done')+section('<p>확인할 항목이 없습니다.</p>','white')+actions(action('홈으로 돌아가기','home','back'));
  return heading(pending.title,'done')+section(`<dl>${pending.rows.map(([key,value])=>`<dt>${escapeHtml(key)}</dt><dd>${escapeHtml(value)}</dd>`).join('')}</dl>`)+form('confirm',actions(submit(pending.label)+action('돌아가기',pending.back,'back')));
}
function review(title, rows, back, commit, label='저장하기') {
  pending = {title,rows,back,commit,label};
  go('confirm');
}
function finish(message) { completion = message; go('complete'); }
const pages = {home,property,usage:usagePage,settings,profile,help,confirm:confirmPage,
  complete:()=>heading('처리 완료','done')+section(`<p>${escapeHtml(completion || '예시 작업 처리가 완료되었습니다.')}</p>`,'white')+actions(action('홈으로 돌아가기','home','back')),
  logout:()=>heading('로그아웃','login')+form('logout',section('<p>예시 이용을 종료할까요?</p>','white')+actions(submit('로그아웃'))),
  privacy:()=>heading('개인정보 처리 안내','lock')+section('<p>설정과 예시 기록은 이 브라우저에 저장됩니다. 실제 계정 정보 대신 예시 값을 사용해 주세요. 비밀번호와 보안 질문 답변은 저장하지 않습니다.</p>','white'),
  terms:()=>heading('이용 약관','help')+section('<p>이 웹앱은 에너지 관리 기능을 체험하기 위한 시연입니다. 실제 가스 공급 제어, 사용자 인증 및 알림 발송을 제공하지 않습니다.</p>','white'),
  map:()=>heading('사이트맵','services')+section(`<div class="stack">${[...links,...serviceLinks.slice(0,-1)].map(([key,label])=>action(label,key,'secondary')).join('')}</div>`),
};
function render(focus = true) {
  const route = location.hash.slice(1) || 'home';
  const routes = links.map(([id,label]) => id==='login'&&state.signedIn?['logout','로그아웃']:[id,label]);
  menu.innerHTML = routes.map(([id,label])=>`<a href="#${id}"${id===route?' aria-current="page"':''}>${label}</a>`).join('')+action('메신저 연동','messenger','green');
  const memberMatch = /^member-(\d+)$/.exec(route);
  if (Object.hasOwn(pages,route)) main.innerHTML = pages[route]();
  else if (['off','on','check'].includes(route)) main.innerHTML = device(route);
  else if (['personal','alerts'].includes(route)) main.innerHTML = notifications(route);
  else if (['login','messenger','signup','signup-details','recover','reset','password','email','add-user','add-details'].includes(route)) main.innerHTML = account(route);
  else if (memberMatch && state.users[Number(memberMatch[1])]) {
    const n = Number(memberMatch[1]);
    main.innerHTML = heading('사용자 정보','user')+section(`<p>${escapeHtml(state.users[n])}</p>`)+form('delete-user',actions(`<input type="hidden" name="member" value="${n}">`+submit('사용자 삭제','secondary')+action('설정으로 돌아가기','settings','back')));
  } else main.innerHTML = heading('페이지를 찾을 수 없습니다','help')+actions(action('홈으로 돌아가기','home','back'));
  if (focus) {
    setMenu(false);
    main.focus({preventScroll:true});
    window.scrollTo(0,0);
  }
}
menuButton.addEventListener('click',()=>setMenu(menu.hidden,!menu.hidden));
shade.addEventListener('click',()=>setMenu(false,true));
menu.addEventListener('click',event=>{if(event.target.closest('a'))setMenu(false);});
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!menu.hidden)setMenu(false,true);});
window.addEventListener('hashchange',()=>render());
main.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if (!button) return;
  if (button.dataset.feed) {
    const expanded=button.getAttribute('aria-expanded')==='true';
    button.setAttribute('aria-expanded',String(!expanded));
    button.textContent=expanded?'더 보기 ⌄':'닫기 ⌃';
    const [first,...rest]=document.getElementById(button.dataset.feed).children;
    first.querySelector('p').hidden=expanded;
    rest.forEach(entry=>{entry.hidden=expanded;});
  }
  if (button.dataset.usage) {
    const {usage:key,value}=button.dataset;
    usage[key]=value;
    render(false);
    main.querySelector(`[data-usage="${key}"][data-value="${value}"]`).focus();
  }
  if (button.dataset.password) {
    const input=document.getElementById(button.dataset.password);
    const show=input.type==='password';
    input.type=show?'text':'password';
    button.textContent=show?'숨기기':'표시';
  }
  if (button.dataset.reading) showReading(button);
});
function showReading(button) {
  const selected = main.querySelector('.bar[aria-pressed="true"]');
  if (selected === button) return;
  selected?.setAttribute('aria-pressed','false');
  button.setAttribute('aria-pressed','true');
  const period = document.createElement('span');
  period.textContent = button.dataset.periodLabel + ' ·';
  const amount = document.createElement('span');
  amount.textContent = button.dataset.reading;
  document.querySelector('#reading').replaceChildren(period, ' ', amount);
}
main.addEventListener('change',event=>{
  if(location.hash!=='#usage')return;
  const {name,value}=event.target;
  if(name==='building') { state.building=value; save(); }
  else if(Object.hasOwn(usage,name))usage[name]=value;
  const days=new Date(Number(usage.year),Number(usage.month),0).getDate();
  usage.day=String(Math.min(days,Number(usage.day)));
  render(false);
  document.getElementById(name)?.focus();
});
let registrationStarted = false;
let inviteAddress = '';
main.addEventListener('submit',event=>{
  const current=event.target;
  const route=current.dataset.form;
  if (!route) return;
  event.preventDefault();
  const data=Object.fromEntries(new FormData(current));
  const error=message=>{
    const notice=current.querySelector('[role="alert"]');
    notice.hidden=false;
    notice.textContent=message;
    notice.scrollIntoView({block:'nearest'});
  };
  if(data.confirmPassword !== undefined){
    const categories=[/[A-Z]/,/[a-z]/,/[0-9]/].filter(pattern=>pattern.test(data.password)).length;
    if(!/^[a-zA-Z0-9]{8,20}$/.test(data.password)||categories<2)return error('비밀번호 입력 조건을 확인해 주세요.');
    if(data.password!==data.confirmPassword)return error('비밀번호가 서로 일치하지 않습니다.');
  }
  if(data.confirmEmail!==undefined&&data.email.toLowerCase()!==data.confirmEmail.toLowerCase())return error('이메일이 서로 일치하지 않습니다.');
  switch(route){
    case 'property':
      state.building=data.building;
      save();
      go('settings');
      break;
    case 'check':
    case 'off':
    case 'on': {
      const name=serviceLinks.find(([id])=>id===route)[1];
      const property=buildingName(data.building);
      review('요청 내용 확인',[['건물',property],['요청',name]],route,()=>{
        if(route!=='check')state.gas[data.building]=route==='on';
        const body=route==='check'?'예시 확인 결과 · 최근 60분 동안 사용 기록이 없습니다.':'예시 '+name+' 처리를 완료했습니다.';
        const date=new Intl.DateTimeFormat('ko-KR',{month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false,timeZone:'Asia/Seoul'}).format(new Date());
        state.results=[{date,title:property,body},...state.results].slice(0,10);
        save();
        finish(body+' 홈의 결과 알림에서 확인할 수 있습니다.');
      },'요청하기');
      break;
    }
    case 'personal':
    case 'alerts': {
      const values={...data};
      current.querySelectorAll('input[type=checkbox]').forEach(box=>{values[box.name]=box.checked;});
      const isPersonal=route==='personal';
      const building=state.building;
      const status=value=>value?'받기':'받지 않기';
      const rows=isPersonal?[
        ['가스 미사용 이메일 알림',status(values.unused)],['가스 미사용 메신저 알림',status(values.unusedMessage)],['가스 미사용 알림 시간',values.unusedTime+'시'],
        ['사용량 이메일 알림',status(values.energy)],['사용량 메신저 알림',status(values.energyMessage)],['사용량 알림 일정',values.frequency+' '+values.weekday+' '+values.energyTime+'시'],
        ['수집 실패 이메일 알림',status(values.failure)]
      ]:[['건물',buildingName(building)],['전화번호 1',values.phone],['전화번호 2',values.phone2||'미등록'],['메신저 알림 대상',values.recipient],['메신저 알림',status(values.message)],['전화 알림',status(values.call)],['여름 기준',values.summer+'시간'],['겨울 기준',values.winter+'시간']];
      review('알림 설정 확인',rows,route,()=>{
        if(isPersonal)state.personal=values;
        else state.alerts[building]=values;
        save();
        finish('알림 설정을 이 브라우저에 저장했습니다.');
      });
      break;
    }
    case 'login':
    case 'logout':
      state.signedIn=route==='login';
      save();
      go(route==='login'?'home':'login');
      break;
    case 'messenger':
      state.linked=true;
      save();
      finish('예시 메신저 연동을 완료했습니다.');
      break;
    case 'signup':
      registrationStarted=true;
      go('signup-details');
      break;
    case 'signup-details': {
      if(!registrationStarted){go('signup');break;}
      const {email,phone,phone2,question}=data;
      review('등록 내용 확인',[['이메일',email],['첫 번째 연락처',phone],['두 번째 연락처',phone2||'미등록'],['보안 질문',question]],route,()=>{
        state.email=email;
        registrationStarted=false;
        save();
        finish('예시 이용자 등록을 완료했습니다.');
      },'등록하기');
      break;
    }
    case 'recover': go('reset'); break;
    case 'reset':
    case 'password':
      finish('예시 비밀번호 변경 절차를 완료했습니다.');
      break;
    case 'email':
      state.email=data.email;
      save();
      finish('예시 이메일을 변경했습니다.');
      break;
    case 'add-user':
      if(state.users.includes(data.email))return error('이미 추가한 이메일입니다.');
      inviteAddress=data.email;
      go('add-details');
      break;
    case 'add-details': {
      if(!inviteAddress){go('add-user');break;}
      const email=inviteAddress;
      review('사용자 추가 확인',[['이메일',email],['보안 질문',data.question]],route,()=>{
        if(!state.users.includes(email))state.users.push(email);
        inviteAddress='';
        save();
        finish('예시 사용자를 추가했습니다.');
      },'등록하기');
      break;
    }
    case 'delete-user': {
      const index=Number(data.member);
      const email=state.users[index];
      if(!email){go('settings');break;}
      review('사용자 삭제 확인',[['삭제할 사용자',email]],'member-'+index,()=>{
        state.users=state.users.filter(user=>user!==email);
        save();
        finish('예시 사용자를 삭제했습니다.');
      },'삭제하기');
      break;
    }
    case 'confirm': {
      const request=pending;
      pending=null;
      request?.commit();
      break;
    }
  }
});
render(false);
