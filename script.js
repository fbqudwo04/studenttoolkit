
// ==========================================
// Student Toolkit - JavaScript 기능 구현
// ==========================================

"use strict";

// 공통 함수
const $ = (id) => document.getElementById(id);

function showResult(id, text) {
  $(id).textContent = text;
}


// ==========================================
// 01. 글자 수 계산기
// ==========================================

function countCharacters() {

  let text = $("charInput").value;

  // 공백 제외 체크 여부 확인
  if ($("excludeSpace").checked) {
    text = text.replace(/\s/g, "");
  }

  showResult(
    "charResult",
    `총 글자 수: ${text.length}자`
  );
}

// 버튼 클릭 시 계산
$("charBtn").addEventListener(
  "click", countCharacters
);

// 텍스트 입력 시 실시간 계산
$("charInput").addEventListener(
  "input", countCharacters
);

// 공백 제외 선택 시 다시 계산
$("excludeSpace").addEventListener(
  "change", countCharacters
);


// ==========================================
// 02. D-day 계산기
// ==========================================

$("ddayBtn").addEventListener("click", function () {

  const title =
    $("ddayTitle").value.trim() || "목표 일정";

  const date = $("ddayDate").value;

  if (!date) {
    showResult("ddayResult", "목표 날짜를 선택해주세요.");
    return;
  }

  const [year, month, day] = date.split("-").map(Number);
  const now = new Date();

  // 시간 차이를 제외하고 날짜만 비교
  const target = Date.UTC(year, month - 1, day);

  const today = Date.UTC(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  );

  // 밀리초를 일 단위로 변환
  const diff = Math.round(
    (target - today) / 86400000
  );

  let result;

  if (diff > 0) {
    result = `D-${diff}`;
  } else if (diff === 0) {
    result = "D-DAY";
  } else {
    result = `D+${Math.abs(diff)}`;
  }

  showResult("ddayResult", `${title}: ${result}`);

});


// ==========================================
// 랜덤 순서 및 팀 구성에 사용하는 공통 함수
// ==========================================

// 이름을 배열로 변환
function getNames(id) {

  return $(id).value
    .split(/[\n,]/)
    .map(name => name.trim())
    .filter(name => name !== "");

}

// Fisher-Yates 랜덤 셔플 알고리즘
function shuffle(array) {

  const result = [...array];

  for (let i = result.length - 1; i > 0; i--) {

    const j = Math.floor(Math.random() * (i + 1));

    [result[i], result[j]] = [result[j], result[i]];

  }

  return result;

}


// ==========================================
// 03. 랜덤 순서 정하기
// ==========================================

$("randomBtn").addEventListener("click", function () {

  const names = getNames("randomInput");

  if (names.length < 2) {
    showResult(
      "randomResult",
      "이름을 2명 이상 입력해주세요."
    );
    return;
  }

  const result = shuffle(names)
    .map((name, index) => `${index + 1}. ${name}`)
    .join("\n");

  showResult("randomResult", result);

});


// ==========================================
// 04. 팀 구성하기
// ==========================================

$("teamBtn").addEventListener("click", function () {

  const names = getNames("teamInput");
  const value = Number($("teamValue").value);
  const byCount = $("teamByCount").checked;

  // 입력값 검증
  if (names.length === 0) {
    showResult(
      "teamResult", "참여자 이름을 입력해주세요."
    );
    return;
  }

  if (!Number.isInteger(value) || value < 1) {
    showResult(
      "teamResult", "1 이상의 정수를 입력해주세요."
    );
    return;
  }

  if (byCount && value > names.length) {
    showResult(
      "teamResult",
      "팀 개수는 참여자 수보다 많을 수 없습니다."
    );
    return;
  }

  // 참여자 순서 무작위 섞기
  const shuffled = shuffle(names);

  // 팀 개수 결정
  const teamCount = byCount
    ? value
    : Math.ceil(names.length / value);

  // 빈 팀 배열 생성
  const teams = Array.from(
    { length: teamCount }, () => []
  );

  // 각 팀에 인원을 균등하게 배정
  shuffled.forEach((name, index) => {

    teams[index % teamCount].push(name);

  });

  // 팀 구성 결과 출력
  const result = teams.map((team, index) =>
    `${index + 1}팀 (${team.length}명): ${team.join(", ")}`
  ).join("\n");

  showResult("teamResult", result);

});


// ==========================================
// 05. 발표 시간 계산기
// ==========================================

// 발표 속도 변경 시 안내 문구 변경
$("speed").addEventListener("change", function () {

  showResult(
    "selectResult",
    `발표 속도: 분당 ${this.value}자`
  );

});

function calculateSpeechTime() {

  const text = $("speechInput").value.replace(/\s/g, "");
  const speed = Number($("speed").value);

  if (!text.length) {
    showResult(
      "speechResult", "발표 대본을 입력해주세요."
    );
    return;
  }

  if (!Number.isFinite(speed) || speed <= 0) {
    showResult(
      "speechResult", "올바른 발표 속도를 선택해주세요."
    );
    return;
  }

  // 전체 발표 시간을 초 단위로 계산
  const totalSeconds = Math.ceil(
    text.length / speed * 60
  );

  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  showResult(
    "speechResult",
    `예상 발표 시간: ${minutes}분 ${seconds}초`
  );

}

$("speechBtn").addEventListener(
  "click", calculateSpeechTime
);


// ==========================================
// 06. 스톱워치
// ==========================================

let timer = null;
let elapsed = 0;
let startTime = 0;

// 시간 화면 출력
function renderStopwatch() {

  const milliseconds = elapsed + (
    timer !== null
      ? performance.now() - startTime
      : 0
  );

  const totalSeconds = Math.floor(milliseconds / 1000);

  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor(totalSeconds / 60) % 60;
  const seconds = totalSeconds % 60;

  // 시간을 00:00:00 형태로 변환
  const formatted = [hours, minutes, seconds]
    .map(number => String(number).padStart(2, "0"))
    .join(":");

  showResult("stopwatchResult", formatted);

}

// 시작 버튼
$("startBtn").addEventListener("click", function () {

  // 중복 실행 방지
  if (timer !== null) return;

  startTime = performance.now();

  timer = setInterval(renderStopwatch, 100);

  renderStopwatch();

  showResult("stopwatchStatus", "측정 중");

});

// 정지 버튼
$("stopBtn").addEventListener("click", function () {

  if (timer === null) return;

  elapsed += performance.now() - startTime;

  clearInterval(timer);
  timer = null;

  renderStopwatch();

  showResult("stopwatchStatus", "일시 정지");

});

// 초기화 버튼
$("resetBtn").addEventListener("click", function () {

  clearInterval(timer);

  timer = null;
  elapsed = 0;
  startTime = 0;

  renderStopwatch();

  showResult("stopwatchStatus", "측정 대기 중");

});


// ==========================================
// 07. BMI 계산기
// ==========================================

$("bmiBtn").addEventListener("click", function () {

  const height = Number($("heightInput").value);
  const weight = Number($("weightInput").value);

  // 잘못된 입력값 확인
  if (
    !Number.isFinite(height) ||
    !Number.isFinite(weight) ||
    height <= 0 ||
    weight <= 0
  ) {
    showResult(
      "bmiResult", "신장과 체중을 올바르게 입력해주세요."
    );
    return;
  }

  // cm를 m로 변환
  const heightM = height / 100;

  // BMI 공식 적용
  const bmi = weight / (heightM ** 2);

  if (!Number.isFinite(bmi)) {
    showResult("bmiResult", "입력값의 범위를 확인해주세요.");
    return;
  }

  showResult("bmiResult", `나의 BMI: ${bmi.toFixed(1)}`);

});


// ==========================================
// 08. 준비물 체크리스트
// ==========================================

// 기본 항목 3개 이후부터 고유 ID 부여
let checklistId = 4;

// 체크리스트 완료율 계산
function updateChecklist() {

  const items = $("checklistItems")
    .querySelectorAll('input[type="checkbox"]');

  const checked = $("checklistItems")
    .querySelectorAll('input[type="checkbox"]:checked');

  const percent = items.length
    ? Math.round(checked.length / items.length * 100)
    : 0;

  // 진행률 바 변경
  $("checklistProgressBar").style.width = `${percent}%`;

  $("checklistProgress").setAttribute(
    "aria-valuenow", String(percent)
  );

  showResult(
    "checklistResult",
    `완료: ${checked.length} / ${items.length}개 (${percent}%)`
  );

}

// 준비물 추가 함수
function addChecklistItem() {

  const input = $("checklistInput");
  const name = input.value.trim();

  if (!name) {
    input.focus();
    return;
  }

  // 새로운 HTML 요소 생성
  const li = document.createElement("li");
  const label = document.createElement("label");
  const checkbox = document.createElement("input");

  checkbox.type = "checkbox";
  checkbox.id = `checkItem${checklistId++}`;

  label.className = "check-label";
  label.htmlFor = checkbox.id;

  // 생성한 요소를 체크리스트에 추가
  label.append(checkbox, document.createTextNode(name));
  li.append(label);

  $("checklistItems").append(li);

  input.value = "";
  input.focus();

  updateChecklist();

}

// 추가 버튼
$("checklistAddBtn").addEventListener(
  "click", addChecklistItem
);

// Enter 키로 준비물 추가
$("checklistInput").addEventListener("keydown", function (event) {

  if (event.key === "Enter" && !event.isComposing) {

    event.preventDefault();
    addChecklistItem();

  }

});

// 체크박스 선택 상태 변경 감지
$("checklistItems").addEventListener(
  "change", updateChecklist
);

// 체크리스트 초기화
$("checklistResetBtn").addEventListener("click", function () {

  $("checklistItems")
    .querySelectorAll('input[type="checkbox"]')
    .forEach(item => {

      item.checked = false;

    });

  updateChecklist();

});

// 초기 화면 상태 반영
updateChecklist();
