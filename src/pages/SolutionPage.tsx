import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useExtractionStore } from '@/store/extractionStore';
import type { Issue } from '@/types/report';

type SlideStatus = 'ok' | 'danger' | 'warning';

function StatusBadge({ status }: { status: SlideStatus }) {
  const map = {
    ok: { wrap: 'border-[#a6d09e] bg-[#d5f2c4]', text: 'text-[#12942c]', label: '이상 없음' },
    danger: { wrap: 'border-[#eb9797] bg-[#ffcfcf]', text: 'text-[#db1212]', label: '위험' },
    warning: { wrap: 'border-[#f9c373] bg-[#ffe3ba]', text: 'text-[#cf7209]', label: '주의' },
  };
  const s = map[status];
  return (
    <span
      className={`inline-flex min-w-[77px] items-center justify-center rounded-[30px] border px-2 py-1 font-['Pretendard',system-ui,sans-serif] text-[20px] font-normal leading-6 ${s.wrap} ${s.text}`}
    >
      {s.label}
    </span>
  );
}

function ChangePanel({ issue, variant }: { issue: Issue; variant: 'update' | 'review' }) {
  const isUpdate = variant === 'update';
  const borderColor = isUpdate ? 'border-l-[#ef3d3d]' : 'border-l-[#f8aa34]';
  const ribbonBg = isUpdate ? 'bg-[#ef3d3d]' : 'bg-[#f8aa34]';
  const title = isUpdate ? '업데이트 필요' : '확인 필요';

  return (
    <section
      className={`relative overflow-hidden rounded-[15px] border border-[#dddddd] bg-white shadow-sm border-l-[6px] ${borderColor}`}
    >
      <div className={`${ribbonBg} px-6 py-3`}>
        <h3 className="font-['Pretendard',system-ui,sans-serif] text-[25px] font-bold leading-[29.8px] text-white">
          {title}
        </h3>
      </div>
      <div className="space-y-4 p-6 pt-4">
        <div className="rounded-[15px] border border-[#dddddd] p-4">
          <p className="mb-2 font-['Pretendard',system-ui,sans-serif] text-[25px] font-normal leading-[29.8px] text-[#b11111]">
            기존
          </p>
          <p className="font-['Pretendard',system-ui,sans-serif] text-[30px] font-bold leading-[35.8px] text-black">
            {issue.original_text}
          </p>
        </div>
        <div className="rounded-[15px] border border-[#dddddd] p-4">
          <p className="mb-2 font-['Pretendard',system-ui,sans-serif] text-[25px] font-normal leading-[29.8px] text-[#12942c]">
            최신({issue.suggestion.year})
          </p>
          <p className="font-['Pretendard',system-ui,sans-serif] text-[30px] font-bold leading-[35.8px] text-black">
            {issue.suggestion.updated_text}
          </p>
        </div>
        <p className="font-['Pretendard',system-ui,sans-serif] text-[20px] font-normal leading-6 text-black">
          출처 확인: {issue.suggestion.source}
          {issue.suggestion.url && (
            <a
              href={issue.suggestion.url}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-2 text-[#4468ed] underline"
            >
              {issue.suggestion.url}
            </a>
          )}
        </p>
        <p className="font-['Pretendard',system-ui,sans-serif] text-[25px] font-normal leading-[29.8px] text-black">
          💡 {issue.reason}
        </p>
        <div className="flex justify-end gap-3">
          <button
            type="button"
            className="rounded-[15px] border border-[#dddddd] bg-white px-6 py-3 font-['Inter',system-ui,sans-serif] text-[20px] font-normal leading-6 text-black hover:bg-gray-50"
          >
            적용하기
          </button>
          <button
            type="button"
            className="rounded-[15px] border border-[#dddddd] bg-white px-6 py-3 font-['Inter',system-ui,sans-serif] text-[20px] font-normal leading-6 text-black hover:bg-gray-50"
          >
            무시하기
          </button>
        </div>
      </div>
    </section>
  );
}

function StatCard({ label, value, valueClass }: { label: string; value: string; valueClass: string }) {
  return (
    <div className="flex min-h-[100px] min-w-[200px] flex-col justify-center rounded-[15px] bg-white px-5 py-4 sm:min-w-[270px]">
      <p className="text-[18px] font-normal leading-[21.5px] text-[#696969]">{label}</p>
      <p className={`mt-1 text-[40px] font-normal leading-[47.7px] ${valueClass}`}>{value}</p>
    </div>
  );
}

function SolutionPage() {
  const navigate = useNavigate();
  const result = useExtractionStore((s) => s.result);
  const report = useExtractionStore((s) => s.report);
  const clear = useExtractionStore((s) => s.clear);

  const totalSlides = result?.body.length ?? 0;

  const slides = Array.from({ length: totalSlides }, (_, i) => {
    const page = i + 1;
    const slideReport = report?.slides.find((s) => s.page === page);
    const hasHigh = slideReport?.issues.some((iss) => iss.risk === 'high') ?? false;
    const hasMedium = slideReport?.issues.some((iss) => iss.risk === 'medium') ?? false;
    const status: SlideStatus = hasHigh ? 'danger' : hasMedium ? 'warning' : 'ok';
    return { id: String(page), label: page === 1 ? '1 - 제목' : String(page), status, preview: slideReport?.preview ?? '' };
  });

  const dangerCount = slides.filter((s) => s.status === 'danger').length;
  const warningCount = slides.filter((s) => s.status === 'warning').length;
  const okCount = slides.filter((s) => s.status === 'ok').length;

  const [activeSlideId, setActiveSlideId] = useState('1');

  const activeReport = report?.slides.find((s) => s.page === Number(activeSlideId));

  const handleChangeFile = () => {
    clear();
    navigate('/');
  };

  return (
    <div className="flex min-h-screen w-full flex-col bg-[#f0f2f5] font-['Pretendard',system-ui,sans-serif]">
      {/* 상단 상태창 */}
      <header className="flex flex-wrap items-start gap-4 px-4 pb-2 pt-6 md:px-8">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex min-h-[100px] min-w-[280px] max-w-[679px] flex-col justify-center rounded-[15px] bg-white px-6 py-4 sm:min-w-[320px] md:flex-1">
            <p className="text-[23px] font-bold leading-[27.4px] text-black">
              {result?.filename ?? '-'}
            </p>
            <p className="mt-1 text-[18px] font-normal leading-[21.5px] text-[#4468ed]">
              {totalSlides} 슬라이드
            </p>
          </div>
          <button
            type="button"
            onClick={handleChangeFile}
            className="h-[55px] min-w-[155px] rounded-[15px] border border-[#dddddd] bg-white px-4 text-[20px] font-normal leading-6 text-black hover:bg-gray-50"
          >
            📄 파일 변경
          </button>
        </div>
        <div className="flex flex-wrap gap-3">
          <StatCard label="전체 슬라이드" value={String(totalSlides)} valueClass="text-black" />
          <StatCard label="업데이트 필요" value={String(dangerCount)} valueClass="text-[#db1212]" />
          <StatCard label="확인 필요" value={String(warningCount)} valueClass="text-[#f8aa34]" />
          <StatCard label="이상 없음" value={String(okCount)} valueClass="text-[#4da715]" />
        </div>
      </header>

      <div className="flex-1 px-4 pb-8 md:flex md:gap-4 md:px-8">
        {/* 좌측: 슬라이드 목록 */}
        <aside className="mb-6 w-full shrink-0 md:mb-0 md:w-[514px]">
          <h2 className="mb-4 text-[50px] font-bold leading-[59.7px] text-black">슬라이드 목록</h2>
          <div className="max-h-[643px] space-y-2 overflow-y-auto pr-1">
            {slides.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setActiveSlideId(s.id)}
                className={`flex w-full items-center justify-between rounded-[15px] px-5 py-4 text-left transition ${
                  activeSlideId === s.id ? 'bg-[#4468ed] text-white' : 'bg-white text-black hover:bg-gray-50'
                }`}
              >
                <span className={`text-[30px] font-normal leading-[35.8px] ${activeSlideId === s.id ? 'font-bold' : ''}`}>
                  {s.label}
                </span>
                <StatusBadge status={s.status} />
              </button>
            ))}
          </div>
        </aside>

        {/* 우측: 변경 패널 */}
        <main className="min-w-0 flex-1">
          <div className="overflow-hidden rounded-[15px] border border-[#dddddd] bg-white">
            <div className="border-b border-[#a7a7a7] px-6 py-6">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <h1 className="text-[40px] font-bold leading-[47.7px] text-black">
                  {activeSlideId}페이지
                  {activeReport?.preview ? ` - ${activeReport.preview}` : ''}
                </h1>
                <div className="flex flex-wrap gap-6 text-[23px] font-bold leading-[27.4px] text-[#696969]">
                  <span>업데이트 필요</span>
                  <span>확인 필요</span>
                  <span>이상 없음</span>
                </div>
              </div>
            </div>

            <div className="max-h-[calc(100vh-280px)] space-y-8 overflow-y-auto p-6">
              {activeReport && activeReport.issues.length > 0 ? (
                activeReport.issues.map((issue, i) => (
                  <ChangePanel
                    key={i}
                    issue={issue}
                    variant={issue.risk === 'high' ? 'update' : 'review'}
                  />
                ))
              ) : (
                <div className="flex items-center justify-center py-16 text-[25px] text-[#696969]">
                  이 슬라이드는 이상 없음
                </div>
              )}
            </div>
          </div>
        </main>
      </div>

      {/* 하단 버튼 */}
      <footer className="mt-auto flex flex-wrap gap-4 px-4 pb-10 md:px-8">
        <button
          type="button"
          className="flex h-[79px] min-w-[200px] items-center justify-center rounded-[15px] bg-[#4468ed] px-8 text-[25px] font-bold leading-[29.8px] text-white hover:bg-[#3a5ad4]"
        >
          📄 다운로드
        </button>
        <button
          type="button"
          className="flex h-[79px] min-w-[200px] items-center justify-center rounded-[15px] border border-[#dddddd] bg-white px-8 text-[25px] font-bold leading-[29.8px] text-black hover:bg-gray-50"
        >
          모든 제안 적용
        </button>
      </footer>
    </div>
  );
}

export default SolutionPage;
