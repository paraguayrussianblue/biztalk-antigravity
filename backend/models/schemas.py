from typing import Literal

from pydantic import BaseModel, Field, field_validator

TargetAudience = Literal["boss", "colleague", "client", "team"]


class ConvertRequest(BaseModel):
    text: str = Field(..., min_length=1, description="변환할 원문 텍스트 (1자 이상)")
    target_audience: TargetAudience = Field(
        ..., description="수신 대상 코드 (boss / colleague / client / team)"
    )

    @field_validator("text")
    @classmethod
    def validate_non_empty_text(cls, value: str) -> str:
        if not value.strip():
            raise ValueError("text 필드는 공백만으로 구성될 수 없습니다.")
        return value


class ConvertResponse(BaseModel):
    converted_text: str
    target_audience: str
    original_text: str
