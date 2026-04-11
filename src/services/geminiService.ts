import type { Report, Slide } from '@/types/report';
import { searchTavily } from '@/services/tavilyService';

const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY as string;
const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
const MODEL = 'llama-3.3-70b-versatile';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const buildPrompt = (pages: string[]) => {
  const text = pages
    .map((content, i) => `[슬라이드 ${i + 1}]\n${content}`)
    .join('\n\n');

  return `당신은 강의 자료 검토 전문가입니다.
아래 강의 자료 텍스트에서 오래된 정보(통계, 법령, 시장 데이터, 기업 사례 등)를 찾아 JSON으로 반환하세요.

조건:
- 3년 이상 지난 통계/수치는 반드시 포함
- risk: "high" = 법령 변경 또는 수치가 크게 바뀐 경우, "medium" = 수치 변동 가능성 있는 경우
- suggestion의 updated_text는 실제로 존재할 법한 최신 수치로 작성 (추정 가능한 경우)
- 이슈가 없는 슬라이드도 반드시 포함하되 issues는 빈 배열로
- 전체 슬라이드 수: ${pages.length}

반드시 아래 JSON 형식만 반환하고 다른 텍스트는 절대 포함하지 마세요:
{
  "slides": [
    {
      "page": 슬라이드번호,
      "preview": "슬라이드 주제 한 줄 요약",
      "issues": [
        {
          "type": "통계 수치 | 법령 | 시장 규모 | 기업 사례 | 기타",
          "original_text": "원본에서 발췌한 텍스트",
          "reason": "변경이 필요한 구체적인 이유",
          "risk": "high 또는 medium",
          "suggestion": {
            "updated_text": "업데이트된 내용 제안",
            "source": "출처명",
            "year": "연도"
          }
        }
      ]
    }
  ]
}

강의 자료 텍스트:
${text}`;
};

export async function analyzeWithGemini(
  pages: string[],
  onProgress?: (current: number, total: number) => void,
): Promise<Report> {
  onProgress?.(0, 1);

  for (let attempt = 0; attempt < 5; attempt++) {
    const res = await fetch(GROQ_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [{ role: 'user', content: buildPrompt(pages) }],
        temperature: 0.2,
      }),
    });

    if (res.status === 429) {
      await sleep(10000);
      continue;
    }

    if (!res.ok) {
      const err = await res.json() as { error?: { message?: string } };
      throw new Error(err.error?.message ?? `Groq 오류 (${res.status})`);
    }

    const data = await res.json() as { choices: { message: { content: string } }[] };
    const raw = data.choices[0].message.content;
    const cleaned = raw.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const parsed = JSON.parse(cleaned) as { slides: Slide[] };

    // Tavily로 각 이슈의 출처 URL/연도 보강
    await Promise.all(
      parsed.slides.flatMap((slide) =>
        slide.issues.map(async (issue) => {
          const query = `${issue.suggestion.source} ${issue.type} 최신 ${issue.suggestion.year}`;
          const result = await searchTavily(query);
          if (result) {
            issue.suggestion.url = result.url;
            if (result.published_date) {
              issue.suggestion.year = result.published_date.slice(0, 4);
            }
          }
        }),
      ),
    );

    onProgress?.(1, 1);

    return {
      total_slides: pages.length,
      slides: parsed.slides,
      download_url: '#',
    };
  }

  throw new Error('분석에 실패했습니다. 잠시 후 다시 시도해주세요.');
}
