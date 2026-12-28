from pathlib import Path

from dotenv import load_dotenv
from langchain_core.messages import HumanMessage, SystemMessage
from langchain_upstage import ChatUpstage

from prompts.templates import PROMPTS

# backend/ 기준으로 프로젝트 루트의 .env 파일을 로드
ENV_PATH = Path(__file__).resolve().parents[2] / ".env"
load_dotenv(dotenv_path=ENV_PATH)

MODEL_NAME = "solar-pro4"


def convert_tone(text: str, target_audience: str) -> str:
    """선택된 수신 대상에 맞는 시스템 프롬프트로 텍스트 말투를 변환합니다."""
    system_prompt = PROMPTS.get(target_audience)
    if not system_prompt:
        raise ValueError(f"지원하지 않는 수신 대상입니다: {target_audience}")

    llm = ChatUpstage(model=MODEL_NAME)
    messages = [
        SystemMessage(content=system_prompt),
        HumanMessage(content=text),
    ]
    response = llm.invoke(messages)
    return str(response.content).strip()
