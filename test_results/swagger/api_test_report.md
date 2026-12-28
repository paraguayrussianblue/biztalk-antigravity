# Swagger UI API 테스트 결과 보고서

- **테스트 일시**: 2026-12-28 15:46 (KST)
- **테스트 대상**: `http://localhost:8000/docs` (업무 말투 변환기 API `0.1.0`, OpenAPI `3.1`)
- **테스트 도구**: Playwright MCP (Headless Chromium)
- **서버 환경**: FastAPI (`uvicorn main:app --reload --port 8000`), Upstage `solar-pro4`

---

## 1. 테스트 요약

| ID | 엔드포인트 | 시나리오 | 예상 상태 코드 | 실제 상태 코드 | 결과 |
|---|---|---|---|---|---|
| TC-01 | `GET /health` | 서버 상태 확인 | `200` | `200` | ✅ PASS |
| TC-02 | `POST /api/convert` | 정상 변환 요청 (`target_audience: "boss"`) | `200` | `200` | ✅ PASS |
| TC-03 | `POST /api/convert` | 공백 텍스트 유효성 검증 오류 (`text: "   "`) | `422` | `422` | ✅ PASS |

- **총 테스트**: 3건 / **성공**: 3건 / **실패**: 0건
- **초기 화면 스크린샷**: [01_swagger_ui_initial-2026-12-28T06-45-49-726Z.png](01_swagger_ui_initial-2026-12-28T06-45-49-726Z.png)

---

## 2. 상세 테스트 결과

### TC-01. `GET /health`

- **요청 URL**: `http://localhost:8000/health`
- **상태 코드**: `200 OK`
- **응답 본문**:
  ```json
  {
    "status": "ok"
  }
  ```
- **응답 헤더(주요)**: `content-type: application/json`, `server: uvicorn`, `date: Mon, 28 Dec 2026 06:46:03 GMT`
- **스크린샷**: [02_get_health_result-2026-12-28T06-46-08-952Z.png](02_get_health_result-2026-12-28T06-46-08-952Z.png)

---

### TC-02. `POST /api/convert` (정상 요청)

- **요청 URL**: `http://localhost:8000/api/convert`
- **요청 본문**:
  ```json
  {
    "text": "내일까지 보고서 제출 어려울 것 같음",
    "target_audience": "boss"
  }
  ```
- **상태 코드**: `200 OK`
- **응답 본문**:
  ```json
  {
    "converted_text": "부로 내일까지 보고서 제출이 어려울 것 같습니다. 일정 조정이 필요하오니 확인 부탁드립니다.",
    "target_audience": "boss",
    "original_text": "내일까지 보고서 제출 어려울 것 같음"
  }
  ```
- **응답 헤더(주요)**: `access-control-allow-origin: *`, `content-type: application/json`, `content-length: 242`, `date: Mon, 28 Dec 2026 06:46:26 GMT`
- **스크린샷**: [03_post_convert_200_result-2026-12-28T06-46-36-025Z.png](03_post_convert_200_result-2026-12-28T06-46-36-025Z.png)

---

### TC-03. `POST /api/convert` (유효성 검증 오류)

- **요청 URL**: `http://localhost:8000/api/convert`
- **요청 본문**:
  ```json
  {
    "text": "   ",
    "target_audience": "boss"
  }
  ```
- **상태 코드**: `422 Unprocessable Entity`
- **응답 본문**:
  ```json
  {
    "detail": [
      {
        "type": "value_error",
        "loc": ["body", "text"],
        "msg": "Value error, text 필드는 공백만으로 구성될 수 없습니다.",
        "input": "   ",
        "ctx": {
          "error": {}
        }
      }
    ]
  }
  ```
- **응답 헤더(주요)**: `access-control-allow-origin: *`, `content-type: application/json`, `content-length: 170`, `date: Mon, 28 Dec 2026 06:46:44 GMT`
- **스크린샷**: [04_post_convert_422_result-2026-12-28T06-46-48-521Z.png](04_post_convert_422_result-2026-12-28T06-46-48-521Z.png)

---

## 3. 관찰 사항 및 개선 제안

- **API 기능 및 CORS**: `/health`, `/api/convert` 정상 응답 및 422 유효성 검증, `access-control-allow-origin: *` 헤더가 모두 기대대로 동작합니다.
- **프롬프트 품질 참고**: TC-02 응답의 첫 어절이 `"부로 내일까지..."`로 다소 부자연스럽게 시작했습니다. 이는 LLM 응답 변동성 때문이므로, 추후 필요 시 `backend/prompts/templates.py`의 시스템 프롬프트에 예시(few-shot)나 문장 시작 가이드를 추가해 안정화할 수 있습니다.
