// FastAPI가 정적 파일을 직접 서빙할 때는 동일 오리진 사용,
// index.html을 file://로 직접 열었을 때만 로컬 백엔드 주소 사용
const API_BASE =
  window.location.protocol === "file:" ? "http://localhost:8000" : "";

const targetButtons = document.querySelectorAll(".target-btn");
const inputTextEl = document.getElementById("inputText");
const outputTextEl = document.getElementById("outputText");
const convertBtn = document.getElementById("convertBtn");
const convertBtnText = document.getElementById("convertBtnText");
const loadingSpinner = document.getElementById("loadingSpinner");
const copyBtn = document.getElementById("copyBtn");
const statusMessageEl = document.getElementById("statusMessage");
const copyFeedbackEl = document.getElementById("copyFeedback");

let copyTimerId = null;

// 7.1 수신 대상 버튼 active 토글 (한 번에 하나만 선택)
function handleTargetClick(event) {
  const clickedBtn = event.currentTarget;
  targetButtons.forEach((btn) => {
    const isSelected = btn === clickedBtn;
    btn.classList.toggle("active", isSelected);
    btn.setAttribute("aria-pressed", String(isSelected));
  });
}

function getSelectedTarget() {
  return document.querySelector(".target-btn.active")?.dataset.target ?? "";
}

function showError(message) {
  statusMessageEl.textContent = message;
  statusMessageEl.hidden = false;
}

function clearError() {
  statusMessageEl.textContent = "";
  statusMessageEl.hidden = true;
}

// 7.3 로딩 상태 표시 및 버튼 제어
function setLoading(isLoading) {
  convertBtn.disabled = isLoading;
  loadingSpinner.hidden = !isLoading;
  convertBtnText.textContent = isLoading ? "변환 중..." : "변환하기";
}

// 7.2 API 호출 + 7.4 결과 출력 및 오류 처리
async function convertTone() {
  const text = inputTextEl.value.trim();
  const target = getSelectedTarget();

  if (!text) {
    showError("변환할 내용을 입력한 뒤 다시 시도해 주세요.");
    inputTextEl.focus();
    return;
  }

  if (!target) {
    showError("받는 사람을 선택해 주세요.");
    return;
  }

  clearError();
  setLoading(true);
  copyFeedbackEl.hidden = true;

  try {
    const response = await fetch(`${API_BASE}/api/convert`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text,
        target_audience: target,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      const detail =
        typeof data.detail === "string"
          ? data.detail
          : "입력값을 확인한 뒤 다시 시도해 주세요.";
      throw new Error(detail);
    }

    outputTextEl.value = data.converted_text ?? "";
    copyBtn.disabled = !outputTextEl.value;
  } catch (error) {
    showError(
      error instanceof Error && error.message
        ? error.message
        : "변환 요청에 실패했습니다. 잠시 후 다시 시도해 주세요."
    );
  } finally {
    setLoading(false);
  }
}

// 7.5 클립보드 복사 기능 (비보안/권한 제한 환경용 fallback 포함)
async function copyResult() {
  const result = outputTextEl.value;
  if (!result) {
    return;
  }

  let copied = false;

  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(result);
      copied = true;
    } catch {
      copied = false;
    }
  }

  if (!copied) {
    const previousSelectionStart = outputTextEl.selectionStart;
    const previousSelectionEnd = outputTextEl.selectionEnd;
    outputTextEl.focus();
    outputTextEl.select();
    outputTextEl.setSelectionRange(0, result.length);
    try {
      copied = document.execCommand("copy");
    } catch {
      copied = false;
    } finally {
      outputTextEl.setSelectionRange(previousSelectionStart, previousSelectionEnd);
    }
  }

  if (copied) {
    clearError();
    copyFeedbackEl.textContent = "클립보드에 복사되었습니다.";
    copyFeedbackEl.hidden = false;
    copyBtn.textContent = "복사됨";

    if (copyTimerId) {
      clearTimeout(copyTimerId);
    }
    copyTimerId = setTimeout(() => {
      copyFeedbackEl.hidden = true;
      copyBtn.textContent = "복사하기";
    }, 2000);
  } else {
    showError("복사에 실패했습니다. 결과 텍스트를 직접 선택해 복사해 주세요.");
  }
}

// 이벤트 바인딩
targetButtons.forEach((btn) => {
  btn.addEventListener("click", handleTargetClick);
});
convertBtn.addEventListener("click", convertTone);
copyBtn.addEventListener("click", copyResult);
inputTextEl.addEventListener("input", () => {
  if (!statusMessageEl.hidden) {
    clearError();
  }
});
