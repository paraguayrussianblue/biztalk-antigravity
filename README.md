# 업무 말투 변환기 (biztalk_antigravity)

하고 싶은 말을 편하게 입력하고 받는 사람(4종)을 선택하면, **Upstage Solar-Pro4** 모델이 상황에 맞는 비즈니스 문장으로 자동 변환해 주는 웹 서비스입니다.

- **배포 URL**: [https://biztalk-antigravity-sable.vercel.app/](https://biztalk-antigravity-sable.vercel.app/)
- **아키텍처**:
  ```text
  프론트엔드 (HTML/CSS/JS) → FastAPI 백엔드 → LangChain + Upstage Solar-Pro4 → 변환 결과 출력
  ```

---

## 주요 기능

| 기능 | 설명 |
|---|---|
| 원문 입력 | 변환하고 싶은 메시지를 자유롭게 입력 |
| 수신 대상 선택 (4종) | `상사 / 임원`, `타팀 동료`, `고객 / 외부`, `팀 내 동료` 중 단일 선택 |
| 비즈니스 말투 변환 | 선택한 대상별 시스템 프롬프트 + Upstage `solar-pro4` 호출 |
| 로딩 상태 표시 | API 처리 중 스피너 노출 및 중복 요청 방지(`disabled`) |
| 결과 출력 및 오류 안내 | 변환 결과를 화면에 표시하고 빈 입력·API 오류를 인라인 안내 |
| 결과 복사 | 클립보드 복사 지원 (`navigator.clipboard` 및 폴백 로직 포함) |

### 수신 대상 코드 (`target_audience`)

| 코드 | 대상 | 어조 방향 |
|---|---|---|
| `boss` | 상사 / 임원 | 격식 있는 경어체, 공손하고 간결하게 |
| `colleague` | 타팀 동료 | 정중하되 협조적인 업무 어조 |
| `client` | 고객 / 외부 | 친절하고 신뢰감을 주는 서비스 어조 |
| `team` | 팀 내 동료 | 간결하고 실무적인 어조 |

---

## 기술 스택

| 영역 | 기술 |
|---|---|
| 프론트엔드 | HTML5, CSS3, Vanilla JavaScript (ES6+) |
| 백엔드 | Python 3.12 (3.11+ 호환), FastAPI `0.169.1`, Uvicorn `0.58.0`, Pydantic `2.14.4` |
| AI 연동 | LangChain `1.7.1`, `langchain-upstage` `0.7.7`, Upstage Solar-Pro4 (`solar-pro4`) |
| 환경 변수 | `python-dotenv` `1.2.5` (`.env`의 `UPSTAGE_API_KEY`) |
| 배포 | GitHub + Vercel Services (`frontend/` + `backend/` 동시 배포) |

---

## 프로젝트 구조

```text
biztalk_antigravity/
├── backend/
│   ├── main.py                      # FastAPI 앱, CORS, /health, 정적 파일 서빙
│   ├── requirements.txt             # 백엔드 Python 의존성
│   ├── models/
│   │   └── schemas.py               # Pydantic 요청/응답 스키마
│   ├── prompts/
│   │   └── templates.py             # 수신 대상 4종 시스템 프롬프트
│   ├── routers/
│   │   └── convert.py               # POST /api/convert 라우터
│   └── services/
│       └── tone_converter.py        # LangChain + Upstage Solar-Pro4 연동
├── frontend/
│   ├── index.html                   # 메인 UI 레이아웃
│   ├── css/
│   │   └── style.css                # 반응형 스타일시트
│   └── js/
│       └── app.js                   # 수신 대상 토글, API 호출, 로딩/복사 처리
├── vercel.json                      # Vercel Services 배포 및 라우팅 설정 (/docs 제외)
├── .env.example                     # 환경 변수 템플릿 (서비스 실행 시 UPSTAGE_API_KEY 필요)
├── .gitignore
├── README.md
├── PRD_업무말투변환기.md             # 제품 요구사항 명세 및 체크리스트
├── 개요서_업무말투변환기.md          # 서비스 배경 및 개요
├── AGENTS.md                        # 에이전트 개발 규칙
├── .agents/                         # MCP 설정 및 프로젝트 스킬
└── .taskmaster/                     # TaskMaster 설정 및 작업 목록
```

---

## API 명세

### `GET /health`
서버 상태 확인용 엔드포인트입니다.

```json
{ "status": "ok" }
```

### `POST /api/convert`
입력 텍스트를 선택한 수신 대상에 맞는 말투로 변환합니다.

- **Request**
  ```json
  {
    "text": "내일까지 보고서 제출 어려울 것 같음",
    "target_audience": "boss"
  }
  ```
- **Response `200 OK`**
  ```json
  {
    "converted_text": "금일 중으로 작성 완료 예정이던 보고서를 내일까지 제출드리기가 어려울 것 같아 사전에 말씀드립니다...",
    "target_audience": "boss",
    "original_text": "내일까지 보고서 제출 어려울 것 같음"
  }
  ```
- **Response `422 Unprocessable Entity`**: 빈 문자열·공백 입력 또는 허용되지 않은 `target_audience` 값
- **Response `500 Internal Server Error`**: `{ "detail": "LLM API 호출 중 오류가 발생했습니다." }`

> 로컬 실행 시 `http://localhost:8000/docs`에서 Swagger UI를 사용할 수 있으며, 배포 환경(`vercel.json`)에서는 `/docs` 경로가 제외되어 있습니다.

---

## 로컬 실행 방법

### 1. 저장소 클론 및 가상환경 생성

```powershell
git clone https://github.com/paraguayrussianblue/biztalk-antigravity.git
cd biztalk-antigravity

python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r backend\requirements.txt
```

### 2. 환경 변수 설정

프로젝트 루트에 `.env` 파일을 생성하고 발급받은 [Upstage Console](https://console.upstage.ai/) API 키를 입력합니다.

```env
UPSTAGE_API_KEY=your_upstage_api_key_here
```

> `.env` 파일은 `.gitignore`에 등록되어 있어 Git 저장소에 업로드되지 않습니다.

### 3. 서버 실행

```powershell
cd backend
uvicorn main:app --reload --port 8000
```

- **웹 화면**: `http://localhost:8000/`
- **Health Check**: `http://localhost:8000/health`
- **Swagger UI**: `http://localhost:8000/docs`

---

## Vercel 배포 구성

루트의 [vercel.json](vercel.json)에서 **Vercel Services**를 사용해 `frontend/`와 `backend/`를 단일 프로젝트로 함께 배포합니다.

- `/api/(.*)`, `/health`, `/openapi.json` → `backend` (`backend/main.py`의 `app`)
- `/(.*)` → `frontend` (`frontend/index.html` 등 정적 자산)
- `/docs` → 배포 환경에서 비활성화(`404`)
- Vercel 환경 변수에 `UPSTAGE_API_KEY` 등록 필요

---

## 관련 문서

- [PRD_업무말투변환기.md](PRD_업무말투변환기.md)
- [개요서_업무말투변환기.md](개요서_업무말투변환기.md)
- [AGENTS.md](AGENTS.md)
