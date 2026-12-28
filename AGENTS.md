# AGENTS.md — 업무 말투 변환기 (biztalk_antigravity)

이 문서는 `biztalk_antigravity` 프로젝트에서 **Antigravity 에이전트**가 코드를 계획·작성·수정·검증할 때 반드시 따라야 하는 프로젝트 개요와 작업 규칙을 정의합니다.

---

## 1. 프로젝트 개요

- **서비스명**: 업무 말투 변환기 (`biztalk_antigravity`)
- **목적**: 사용자가 편하게 작성한 원문을 선택된 수신 대상(4종)에 맞는 적절한 비즈니스 말투로 자동 변환해주는 One Day 실습 웹 서비스
- **핵심 흐름**:
  ```
  사용자 화면 (HTML/CSS/JS) → FastAPI 백엔드 → LangChain + Upstage Solar LLM → 변환 결과 출력
  ```
- **수신 대상 코드 (`target_audience`)**:
  - `boss` — 상사 / 임원 (격식 있는 경어체, 공손하고 간결하게)
  - `colleague` — 타팀 동료 (정중하되 협조적인 업무 어조)
  - `client` — 고객 / 외부 (친절하고 신뢰감을 주는 서비스 어조)
  - `team` — 팀 내 동료 (간결하고 실무적인 어조)

---

## 2. 현재 프로젝트 구조 및 파일 역할

현재 저장소는 **STEP 4(배포) 완료 단계**이며, `backend/`·`frontend/` 전체 소스, `.venv/`, `backend/requirements.txt`, `vercel.json`, `README.md`가 구성되어 있습니다.
- **배포 URL**: https://biztalk-antigravity-sable.vercel.app/

```text
biztalk_antigravity/
├── AGENTS.md                        # 본 에이전트 규칙 및 프로젝트 가이드
├── PRD_업무말투변환기.md             # 구현 완료 기준, API 명세, 디렉토리 구조 (1차 기준 문서)
├── 개요서_업무말투변환기.md          # 서비스 배경 및 사용자 관점 개요
├── .env                             # 환경 변수 및 API 키 (절대 열람/출력/커밋 금지)
├── .env.example                     # API 키 템플릿
├── .gitignore                       # Git 제외 규칙 (.env, .venv/, __pycache__/, test_results/ 등 포함)
├── vercel.json                      # Vercel Services 배포 설정 (frontend/ + backend/ 동시 배포, /docs 제외)
├── README.md                        # 프로젝트 안내 문서 (배포 URL, 구조, API, 실행법)
├── .agents/
│   ├── mcp_config.json              # 프로젝트 MCP 설정
│   └── skills/
│       ├── karpathy-guidelines/     # LLM 코딩 실수 방지 가이드라인 (필수 준수)
│       └── frotend-design/          # 프론트엔드 UI 디자인 가이드 (폴더명 오타 주의)
└── .taskmaster/
    ├── config.json                  # TaskMaster 설정
    ├── state.json                   # TaskMaster 상태
    └── tasks/tasks.json             # 생성된 개발 Task (1~8, Task 7 서브태스크 7.1~7.5)
```

### 목표 구현 구조 (`PRD_업무말투변환기.md` §6 기준)

```text
biztalk_antigravity/
├── .venv/                           # Python 가상환경
├── backend/
│   ├── main.py                      # FastAPI 앱, CORS, /health, 정적 파일(index.html) 라우팅
│   ├── routers/convert.py           # POST /api/convert 라우터
│   ├── services/tone_converter.py   # LangChain + Upstage Solar 연동
│   ├── prompts/templates.py         # 수신 대상 4종 시스템 프롬프트
│   ├── models/schemas.py            # Pydantic 요청/응답 스키마
│   └── requirements.txt             # 의존성 명시 (최신 버전 확인 후 작성)
└── frontend/
    ├── index.html
    ├── css/style.css
    └── js/app.js
```

---

## 3. 기술 스택 및 API 명세

| 영역 | 기술 | 비고 |
|---|---|---|
| 프론트엔드 | HTML5 / CSS3 / Vanilla JS (ES6+) | 프레임워크 사용 금지 |
| 백엔드 | Python 3.11+ / FastAPI / Uvicorn | Swagger UI(`/docs`) 제공 |
| AI 연동 | `langchain==1.7.1` / `langchain-upstage==0.7.7` | Context7/PyPI 최신 버전 설치 완료 |
| AI 모델 | Upstage Solar-Pro4 (`solar-pro4`) | 공식 문서 확인 완료 (`solar-pro3` 지원 종료) |
| 환경 변수 | `python-dotenv==1.2.5` | `.env`의 `UPSTAGE_API_KEY` 사용 |
| 배포 | GitHub + Vercel | 프론트엔드/백엔드 동시 배포 |

### API 엔드포인트
- `GET /health` → `{ "status": "ok" }`
- `POST /api/convert`
  - Request: `{ "text": string (1자 이상), "target_audience": "boss" | "colleague" | "client" | "team" }`
  - Response `200`: `{ "converted_text": string, "target_audience": string, "original_text": string }`
  - Response `422` / `500`: `{ "detail": string }`
- Static Page: `frontend/index.html` 서빙 및 CORS 허용
- API 문서: `http://localhost:8000/docs`

---

## 4. 구현 전 확인 완료 사항 (문서 간 불일치 해소)

1. **Upstage 모델명 (확정)**:
   - Upstage 공식 문서(Context7) 확인 결과, `solar-pro3`는 2026-10-30 지원 종료(deprecated)되었습니다.
   - 최신 공식 모델 alias는 **`solar-pro4`**(소문자)입니다.
2. **가상환경(`.venv`) 위치 (확정)**:
   - 프로젝트 루트 `.venv/`(`Python 3.12.5`)에 생성 및 `backend/requirements.txt` 패키지 설치 완료했습니다.
3. **`.gitignore` 보완 (완료)**:
   - `.env`, `.venv/`, `__pycache__/`, `*.py[cod]`, `*$py.class` 항목이 포함되어 있습니다.

---

## 5. Antigravity 필수 개발 규칙

### 5-1. 바이브 코딩 3원칙 (`PRD_업무말투변환기.md` §1)
1. **완료 기준 먼저 정의**: PRD §2 체크리스트 항목만 구현합니다. 요청받지 않은 기능을 임의로 추가하지 않습니다.
2. **조사 먼저, 구현 나중**: 외부 API(Upstage Solar), 패키지(`langchain`, `langchain-upstage`, `fastapi`)의 최신 버전과 사용법은 **Context7 MCP 또는 공식 문서로 먼저 확인한 뒤** 코드를 작성합니다.
3. **버그는 분석 먼저, 수정 나중**: 에러 발생 시 즉시 코드를 덮어쓰지 않고 **원인을 먼저 설명**한 뒤 합의 후 수정합니다.

### 5-2. 범위 제한 (절대 구현하지 않을 것)
One Day 프로젝트 범위를 유지하기 위해 아래 기능은 **명시적 요청이 없는 한 구현하지 않습니다.**
- 로그인 / 회원가입 / 인증 기능
- 변환 이력 저장 (DB 연동)
- 과도한 디자인 고도화 (핵심 UX·가독성 우선)
- 복잡한 에러 재시도 로직

### 5-3. 코딩 행동 원칙 (`.agents/skills/karpathy-guidelines` 준수)
- **Think Before Coding**: 불확실하거나 해석이 갈리는 사항(모델명, 배포 구조, `.venv` 위치 등)은 조용히 결정하지 말고 사용자에게 질문합니다.
- **Simplicity First**: 문제를 해결하는 최소한의 코드만 작성합니다. 단일 사용 코드에 대한 과도한 추상화를 피합니다.
- **Surgical Changes**: 요청과 직접 관련된 파일·라인만 수정합니다. 기존 스타일을 유지하고, 무관한 파일이나 문서를 임의로 리팩토링하지 않습니다.
- **Goal-Driven Execution**: 각 작업은 검증 가능한 기준(예: `/health` 200 응답, Swagger UI 확인, 브라우저 복사 동작)으로 완료 여부를 점검합니다.

### 5-4. 프론트엔드 작업 시 주의
- UI 작성·개편 시 `.agents/skills/frotend-design/SKILL.md`의 가독성·명확한 카피·접근성 원칙을 참고합니다.
- 단, 프레임워크 도입 없이 **HTML5 / CSS3 / Vanilla JS**로 단순하고 명확하게 구현합니다.

---

## 6. TaskMaster 작업 흐름

개발 작업은 [tasks.json](file:///D:/임기현/inspirecamp8/vibe_coding/biztalk_antigravity/.taskmaster/tasks/tasks.json)의 순서와 의존성을 따릅니다.

1. **Task 1**: 프로젝트 초기화 및 환경 설정 (`.gitignore` 보완 포함)
2. **Task 2**: 백엔드 의존성 설치 및 가상환경 구성 (`requirements.txt` 최신 버전 확인)
3. **Task 3**: 데이터 모델(`schemas.py`) 및 프롬프트 템플릿(`templates.py`) 정의
4. **Task 4**: Upstage Solar 연동 로직(`tone_converter.py`) 구현
5. **Task 5**: FastAPI 라우터(`/api/convert`, `/health`), CORS, 정적 파일 서빙 구축
6. **Task 6**: 프론트엔드 UI 레이아웃 및 스타일 구현
7. **Task 7**: 프론트엔드 JS 기능 구현 (**7.1 ~ 7.5 서브태스크 순서대로 진행**)
8. **Task 8**: Vercel 배포 및 최종 검증

- 작업 시작/완료 시 TaskMaster MCP(`set_task_status`, `update_subtask`, `next_task`)로 상태를 최신으로 유지합니다.

---

## 7. 보안 · 환경 · Git 규칙

- **민감 정보 보호**: `.env` 파일은 **절대 열람, 출력, 수정, 커밋하지 않습니다.** 필요한 환경 변수 키 안내 시 `.env.example`을 기준으로 설명합니다.
- **의존성 설치 확인**: `pip install`, `npm install` 등 패키지 설치는 사전에 대상과 목적을 안내하고 확인을 받습니다.
- **Git 안전 규칙**:
  - 사용자 확인 없이 자동 `git commit`, `git push`를 수행하지 않습니다.
  - `git push --force`, `git reset --hard`, `git clean -fd` 등 파괴적 명령은 실행하지 않습니다.
- **실행 환경 참고**: 현재 OS는 Windows이며 기본 셸은 PowerShell 5.1입니다 (`&&` 대신 `;` 사용).
  ```powershell
  # 백엔드 로컬 실행 예시 (backend/ 기준)
  uvicorn main:app --reload --port 8000
  ```
- **언어 및 소통**: 모든 응답·설명·주석은 명확하고 간결한 **한국어**로 작성하며, 필요한 IT 전문 용어만 영문을 병기합니다.

## 8. @PRD_업무말투변환기.md 문서와 AGENTS.md 문서 항상 최신화 하기
* 모든 변경사항이 발생하면 (예를 들어 기능이나 요구사항이 변경 되거나, 화면명세가 변경되거나, Source Code가 변경 되거나 라이브러리 버전이 변경되면) 관련된 markdown 문서들도 반드시 업데이트 합니다. 
* 구현이 완료된 사항들은 `@PRD_업무말투변환기.md\2. 완료 체크리스트`에 모두 체크표시를 해서 완료 되었음을 반드시 표시하세요.
* `@PRD_업무말투변환기.md\8. 단계별 구현 순서` 에서도 단계별로 구현이 완료되면 체크표시를 해서 완료 되었음을 반드시 표시하세요.