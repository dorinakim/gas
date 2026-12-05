"use strict";

const frame = document.querySelector(".screen");
const id = Number(frame.dataset.nodeId.split(":").at(-1));
const prefix = id === 10 ? "./" : "../";
const demoStatus = new URLSearchParams(location.search).get("status");
const gasCheckRoute = new Set([934, 956, 982, 1004, 1133, 1155, 1181, 1203]);
const url = target => {
  const route = target === 10 ? prefix + "index.html" : prefix + "screens/" + target + ".html";
  return demoStatus === "idle" && (target === 10 || gasCheckRoute.has(target)) ? route + "?status=idle" : route;
};

function fitScreen() {
  const outer = frame.parentElement;
  const scale = outer.clientWidth / frame.offsetWidth;
  frame.style.transform = scale < 1 ? `scale(${scale})` : "";
  outer.style.height = `${frame.offsetHeight * scale}px`;
}
fitScreen();
window.addEventListener("resize", fitScreen);

const nodes = id === 10
  ? [...frame.querySelectorAll(".home-stage > [data-node-id]")]
  : [...frame.children];
const fields = [];
const marked = new Set();
const position = (element, target, padding = 0) => {
  element.style.left = `${target.offsetLeft - padding}px`;
  element.style.top = `${target.offsetTop - padding}px`;
  element.style.width = `${target.offsetWidth + 2 * padding}px`;
  element.style.height = `${target.offsetHeight + 2 * padding}px`;
};

function notice(message) {
  let status = document.querySelector(".demo-status");
  if (!status) {
    status = document.createElement("div");
    status.className = "demo-status";
    status.setAttribute("role", "status");
    document.body.append(status);
  }
  status.hidden = false;
  status.textContent = message;
  clearTimeout(notice.timer);
  notice.timer = setTimeout(() => { status.hidden = true; }, 3000);
}

function action(target, label, destination, padding = 0) {
  if (!target || marked.has(target)) return;
  marked.add(target);
  const control = document.createElement(typeof destination === "number" ? "a" : "button");
  if (control instanceof HTMLAnchorElement) control.href = url(destination);
  else {
    control.type = "button";
    control.addEventListener("click", destination);
  }
  control.className = "action";
  control.setAttribute("aria-label", label);
  position(control, target, padding);
  if (getComputedStyle(target).getPropertyValue("--translate-x").trim() === "-50%") {
    control.style.translate = "-50% 0";
  }
  (target.closest(".home-stage") || frame).append(control);
}
function named(name) { return nodes.find(node => node.dataset.name === name); }
function labelAfter(node) {
  const text = nodes.slice(nodes.indexOf(node) + 1).find(item => item.matches("p"));
  return text?.textContent.trim() || "계속";
}

const featureTiles = {
  "tile/消し忘れ確認": ["가스 밸브 잠금 여부 확인", 934],
  "tile/遠隔遮断": ["가스 공급 원격 차단", 1022],
  "tile/遠隔復帰": ["가스 공급 차단 해제", 1062],
  "tile/エネルギー使用量": ["에너지 사용량 확인", 697],
  "tile/設定": ["설정", 1283]
};
const primaryRoutes = {
  224: [267, 267, 318], 267: [1255, 224, 318], 318: [373], 373: [419],
  419: [456, 373], 456: [10], 472: [511], 511: [537], 537: [553],
  553: [581], 581: [612], 612: [10], 982: [1004],
  1022: [1044], 1044: [10], 1062: [1084], 1084: [1115, 1062], 1115: [10],
  1181: [1203], 1221: [224, 1610], 1255: [1549], 1335: [1359],
  1359: [1746], 1388: [1746, 1879], 1418: [1451], 1451: [10],
  1469: [1531], 1501: [1531], 1531: [10], 1549: [1576, 1255], 1576: [10],
  1610: [1668], 1668: [1717, 1610], 1717: [10], 1746: [1804],
  1804: [1853, 1746], 1853: [10], 1879: [1915], 1915: [10],
  1933: [1991], 1991: [2024], 2024: [2051, 1991], 2051: [553]
};
const detailsRoutes = { 640: 664, 664: 640, 1501: 1469, 1469: 1501, 1879: 1871, 1871: 1879 };
const optionsRoutes = {
  934: [956, 982], 956: [934, 982], 982: [956, 982],
  1133: [1155, 1181], 1155: [1133, 1181], 1181: [1155, 1181],
  1283: [1307, 1335], 1307: [1283, 1335], 1335: [1307, 1335]
};
const usageViews = { 697: [0,0], 738: [0,1], 786: [0,2], 835: [1,0], 139: [1,1], 879: [1,2] };
const usageRoutes = [[697,738,786], [835,139,879]];
const texts = selector => nodes.filter(node => node.textContent.trim() === selector);
const linkText = (label, target, padding = 4) => {
  for (const node of texts(label)) action(node, label, target, padding);
};

if (id === 190) {
  const previous = Number(new URLSearchParams(location.search).get("from"));
  action(named("close"), "메뉴 닫기", Number.isInteger(previous) && previous >= 10 && previous <= 2068 ? previous : 10);
  const links = {TOP:10, "이용 방법":640, "마이페이지":1221, "건물 선택":1283, "각종 설정":1359, "로그아웃":553};
  for (const [label, target] of Object.entries(links)) linkText(label, target, 6);
  action(named("btn/LINE"), "LINE 친구 추가", 224);
} else {
  action(named("menu"), "메뉴", () => { location.href = `${url(190)}?from=${id}`; });
}
action(named("logo/Seoul Gas"), "Seoul Gas 홈", 10);
for (const [name, [label, target]] of Object.entries(featureTiles)) action(named(name), label, target);
for (const panel of frame.querySelectorAll("[data-home-panel]")) {
  const [summary, details, toggle] = panel.children;
  toggle.addEventListener("click", () => {
    const expanded = toggle.getAttribute("aria-expanded") !== "true";
    summary.hidden = expanded;
    details.hidden = !expanded;
    toggle.setAttribute("aria-expanded", String(expanded));
    const label = panel.getAttribute("aria-label");
    toggle.setAttribute("aria-label", expanded ? `${label} 닫기` : `${label} 더 보기`);
    fitScreen();
  });
}
if (id === 76) {
  for (const node of nodes.filter(node => node.dataset.name === "more")) {
    action(node, labelAfter(node), 10);
  }
}
if (detailsRoutes[id]) {
  for (const node of nodes.filter(node => /^(accordion|accordion\/head)$/.test(node.dataset.name || ""))) {
    action(node, labelAfter(node), detailsRoutes[id]);
  }
}
if (optionsRoutes[id]) {
  const [toggle, select] = optionsRoutes[id];
  action(named("select"), "건물 선택", toggle);
  action(named("dropdown"), "건물 선택 적용", select);
  for (const node of nodes.filter(node => node.dataset.name === "selected")) action(node, "건물 선택 적용", select);
}
if (usageViews[id]) {
  const [energy, granularity] = usageViews[id];
  ["가스", "전기"].forEach((label, index) => linkText(label, usageRoutes[index][granularity], 8));
  ["월별", "일별", "시간별"].forEach((label, index) => linkText(label, usageRoutes[energy][index], 8));
  action(named("select"), "건물 선택", 127);
}
if (id === 127) {
  action(named("select"), "선택 목록 닫기", 697);
  action(named("dropdown"), "건물 선택 적용", 697);
}
linkText("TOP 페이지로 돌아가기", 10);
linkText("비밀번호를 잊으셨다면 여기", 472);
if (id === 1221 || id === 1255) {
  for (const node of nodes) {
    const text = node.textContent.trim();
    if (node.matches("p") && text.startsWith("이메일 주소를 변경하시려면")) action(node, "이메일 주소 변경", 1501, 4);
    if (node.matches("p") && text.startsWith("비밀번호를 변경하시려면")) action(node, "비밀번호 변경", 1418, 4);
  }
}
if (id === 1359) {
  const link = nodes.find(node => node.matches("p") && node.textContent.trim().startsWith("사용자를 추가/삭제하시려면"));
  action(link, "사용자 관리", 1388, 4);
}

const questions = [
  "좋아하는 음식은?", "반려동물의 이름은?", "당신의 취미는?", "좋아하는 관광지는?",
  "어린 시절의 영웅은?", "어린 시절의 별명은?", "어린 시절의 동아리 활동은?",
  "어머니의 결혼 전 성은?", "졸업한 초등학교는?", "처음 본 영화는?"
];
const times = ["9:00〜10:00", "10:00〜11:00", "11:00〜12:00", "12:00〜13:00"];
const selectOptions = {
  373: [questions], 472: [questions], 581: [questions], 1991: [questions],
  1022: [["서울특별시 마포구 월드컵북로 396", "강남스퀘어빌딩 7층"]],
  1062: [["서울특별시 마포구 월드컵북로 396", "강남스퀘어빌딩 7층"]],
  1610: [times, ["매일", "매주", "매월"], ["월", "화", "수", "목", "금", "토", "일"], times],
  1746: [["1시간", "2시간"], ["1시간", "2시간"]]
};
let selectIndex = 0;
for (const node of nodes.filter(node => node.dataset.name?.startsWith("select") && node.dataset.name !== "selected")) {
  if (marked.has(node)) continue;
  const name = node.dataset.name;
  const label = labelAfter(node);
  let options = selectOptions[id]?.[selectIndex++];
  const isYear = name === "select/year";
  if (isYear) options = ["2022", "2023", "2024", "2025", "2026"];
  if (name === "select/month") options = Array.from({length:12}, (_, i) => String(i+1));
  if (name === "select/day") options = Array.from({length:30}, (_, i) => String(i+1));
  if (!options) continue;
  const select = document.createElement("select");
  select.className = "field";
  select.setAttribute("aria-label", options === questions ? "비밀 질문" : name.split("/")[1] === "year" ? "연도" : name.endsWith("/month") ? "월" : name.endsWith("/day") ? "일" : "항목 선택");
  if (isYear) {
    select.classList.add("usage-year");
    select.setAttribute("aria-label", "대상 연도");
    for (const option of options) select.add(new Option(option));
    const displayedYear = node.nextElementSibling;
    const updateLabel = () => { displayedYear.textContent = select.value; };
    select.addEventListener("change", updateLabel);
    select.value = "2026";
  } else {
    select.add(new Option(label, ""));
    for (const option of options.filter(option => option !== label)) select.add(new Option(option));
    select.addEventListener("change", () => select.classList.toggle("has-value", Boolean(select.value)));
  }
  position(select, node);
  frame.append(select);
}

let lastInput;
for (const node of nodes) {
  const name = node.dataset.name || "";
  if (name === "input" || name.startsWith("input/")) {
    const label = nodes.slice(0, nodes.indexOf(node)).reverse().find(item => item.matches("p") && !["필수", "선택"].includes(item.textContent.trim()))?.textContent.trim() || "입력";
    const input = document.createElement("input");
    input.type = label.includes("비밀번호") ? "password" : label.includes("이메일") ? "email" : /연락처|전화번호/.test(label) ? "tel" : "text";
    input.autocomplete = "off";
    input.setAttribute("aria-label", label);
    input.className = "field";
    input.addEventListener("input", () => input.classList.toggle("has-value", Boolean(input.value)));
    position(input, node);
    frame.append(input);
    fields.push(input);
    lastInput = input;
  } else if (name.startsWith("icon/eye") && lastInput?.type === "password") {
    const password = lastInput;
    action(node, "비밀번호 표시 전환", () => { password.type = password.type === "password" ? "text" : "password"; }, 5);
  } else if (name === "checkbox" || name.startsWith("checkbox/")) {
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = name.endsWith("/checked");
    checkbox.className = "field";
    checkbox.setAttribute("aria-label", labelAfter(node));
    checkbox.addEventListener("change", () => {
      node.dataset.unchecked = String(!checkbox.checked && name.endsWith("/checked"));
      node.dataset.checked = String(checkbox.checked && !name.endsWith("/checked"));
    });
    position(checkbox, node, 2);
    frame.append(checkbox);
    fields.push(checkbox);
  }
}

const buttons = nodes.filter(node => node.dataset.name?.startsWith("btn/") && !node.dataset.name.endsWith("/disabled"));
primaryRoutes[id]?.forEach((target, index) => {
  const button = buttons[index];
  if (!button) return;
  const label = labelAfter(button);
  const checkFields = fields.length && !/back|no|outline/.test(button.dataset.name);
  action(button, label, checkFields ? () => {
    for (const field of fields) {
      if (!field.reportValidity()) return;
    }
    if ([318,1933,1084].includes(id) && fields.some(field => field.type === "checkbox" && !field.checked)) {
      notice("확인 항목에 체크해 주세요.");
      return;
    }
    location.href = url(target);
  } : target);
});

const gasReading = frame.querySelector("[data-gas-reading]");
if (gasReading && demoStatus === "idle") {
  gasReading.textContent = "지난 60분 동안 가스 사용량이 없습니다.";
  frame.querySelector("[data-cutoff-link]").classList.remove("gas-check-primary");
  const leave = gasReading.nextElementSibling.querySelector('a[href="../index.html"]');
  leave.classList.add("gas-check-primary");
  leave.href = url(10);
  gasReading.nextElementSibling.lastElementChild.href = url(id === 1004 ? 934 : 1133);
}

for (const node of nodes.filter(node => node.matches("p") && /사이트맵/.test(node.textContent))) {
  action(node, "전체 화면 목록", () => { location.href = prefix + "screens.html"; }, 4);
}
if (id === 612) action(named("btn/disabled"), "인증 코드 재전송", () => notice("데모에서는 인증 코드를 전송하지 않습니다."));
