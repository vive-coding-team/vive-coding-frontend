import { useState } from 'react';
import type { Report, Risk, ReviewAction } from '@/types/report';

function RiskBadge({ risk, small = false }: { risk: Risk; small?: boolean }) {
  const base = small ? 'text-xs px-1.5 py-0.5' : 'text-xs px-2 py-0.5';
  if (risk === 'high')
    return <span className={`${base} rounded-full bg-red-100 text-red-700 font-semibold`}>위험</span>;
  return <span className={`${base} rounded-full bg-yellow-100 text-yellow-700 font-semibold`}>주의</span>;
}


interface ResultScreenProps {
  report: Report;
  onReset?: () => void;
}

export function ResultScreen({ report, onReset }: ResultScreenProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [reviewState, setReviewState] = useState<Record<string, ReviewAction>>({});

  const slides = report.slides;
  const selectedSlide = slides[selectedIdx] ?? null;
  const issueSlideCount = slides.length;
  const reviewedCount = Object.keys(reviewState).length;
  const okSlideCount = report.total_slides - issueSlideCount;

  const getIssueStatus = (slideIdx: number, issueIdx: number): ReviewAction | null =>
    reviewState[`${slideIdx}-${issueIdx}`] ?? null;

  const handleReview = (slideIdx: number, issueIdx: number, action: ReviewAction) => {
    setReviewState((prev) => ({ ...prev, [`${slideIdx}-${issueIdx}`]: action }));
  };

  const handleApplyAll = (slideIdx: number) => {
    const updates: Record<string, ReviewAction> = {};
    slides[slideIdx].issues.forEach((_, issueIdx) => {
      updates[`${slideIdx}-${issueIdx}`] = 'applied';
    });
    setReviewState((prev) => ({ ...prev, ...updates }));
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* 상단 요약바 */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-white">
        <div className="flex items-center gap-3">
          {onReset && (
            <button type="button" onClick={onReset} className="text-sm text-gray-400 hover:text-gray-600">
              ← 처음으로
            </button>
          )}
          <span className="text-base font-bold text-gray-800 tracking-tight">
            강의자료 업데이트 솔루션
          </span>
        </div>

        <div className="flex items-center gap-6">
          {[
            { label: '전체 슬라이드', value: report.total_slides, color: 'text-gray-800' },
            { label: '업데이트 필요', value: issueSlideCount, color: 'text-red-500' },
            { label: '검토 완료', value: reviewedCount, color: 'text-yellow-500' },
            { label: '이상 없음', value: okSlideCount, color: 'text-green-500' },
          ].map((item, i, arr) => (
            <div key={item.label} className="flex items-center gap-6">
              <div className="flex flex-col items-center">
                <span className={`text-xl font-bold ${item.color}`}>{item.value}</span>
                <span className="text-xs text-gray-500 mt-0.5">{item.label}</span>
              </div>
              {i < arr.length - 1 && <div className="w-px h-8 bg-gray-200" />}
            </div>
          ))}
        </div>

        <a
          href={report.download_url}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white bg-blue-700 hover:opacity-90 transition-opacity"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5 5-5M12 15V3" />
          </svg>
          수정본 다운로드
        </a>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* 좌측 사이드바 */}
        <aside className="flex-shrink-0 overflow-y-auto border-r border-gray-200 py-4 bg-white" style={{ width: '220px' }}>
          <p className="px-4 mb-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">이슈 슬라이드</p>

          {slides.map((slide, idx) => {
            const isSelected = idx === selectedIdx;
            const hasHigh = slide.issues.some((i) => i.risk === 'high');
            return (
              <button
                key={slide.page}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                className="w-full text-left px-4 py-3 mb-1 transition-colors hover:bg-gray-50 focus:outline-none"
                style={isSelected
                  ? { borderLeft: '3px solid #3B82F6', backgroundColor: '#EFF6FF' }
                  : { borderLeft: '3px solid transparent' }}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-gray-500">Slide {slide.page}</span>
                  <RiskBadge risk={hasHigh ? 'high' : 'medium'} small />
                </div>
                <p className="text-xs text-gray-700 leading-snug line-clamp-2">{slide.preview}</p>
                <p className="text-xs text-gray-400 mt-1">이슈 {slide.issues.length}건</p>
              </button>
            );
          })}
        </aside>

        {/* 우측 메인 */}
        <main className="flex-1 overflow-y-auto p-6">
          {!selectedSlide ? (
            <div className="flex h-full items-center justify-center">
              <p className="text-sm text-gray-400">이슈가 없습니다.</p>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-3 mb-5">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-gray-400 uppercase">
                      Slide {selectedSlide.page}
                    </span>
                    <span className="text-xs text-gray-400">·</span>
                    <span className="text-xs text-gray-400">이슈 {selectedSlide.issues.length}건</span>
                  </div>
                  <h2 className="text-lg font-bold text-gray-800 mt-0.5">{selectedSlide.preview}</h2>
                </div>
              </div>

              <div className="flex flex-col gap-4">
                {selectedSlide.issues.map((issue, issueIdx) => {
                  const status = getIssueStatus(selectedIdx, issueIdx);
                  const isReviewed = status !== null;
                  return (
                    <div
                      key={issueIdx}
                      className="rounded-xl overflow-hidden transition-opacity bg-white"
                      style={{
                        border: '1px solid #E5E7EB',
                        borderLeft: issue.risk === 'high' ? '3px solid #EF4444' : '3px solid #EAB308',
                        opacity: isReviewed ? 0.5 : 1,
                      }}
                    >
                      <div
                        className="flex items-center justify-between px-5 py-3"
                        style={{ backgroundColor: issue.risk === 'high' ? '#FEF2F2' : '#FEFCE8' }}
                      >
                        <span className="text-sm font-bold"
                          style={{ color: issue.risk === 'high' ? '#991B1B' : '#92400E' }}>
                          {issue.type}
                        </span>
                        <RiskBadge risk={issue.risk} />
                      </div>

                      <div className="px-5 py-4">
                        <div className="grid grid-cols-2 gap-3 mb-4">
                          <div className="rounded-lg p-3 bg-red-50">
                            <p className="text-xs font-bold mb-1.5 text-red-800">기존</p>
                            <p className="text-sm text-gray-800 leading-relaxed">{issue.original_text}</p>
                          </div>
                          <div className="rounded-lg p-3 bg-green-50">
                            <p className="text-xs font-bold mb-1.5 text-green-800">최신</p>
                            <p className="text-sm text-gray-800 leading-relaxed">{issue.suggestion.updated_text}</p>
                          </div>
                        </div>

                        <p className="text-xs text-gray-500 mb-1">
                          <span className="font-semibold text-gray-600">변경 이유: </span>
                          {issue.reason}
                        </p>
                        <p className="text-xs text-gray-400 mb-4">
                          <span className="font-semibold">출처: </span>
                          {issue.suggestion.source}
                        </p>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={isReviewed}
                            onClick={() => handleReview(selectedIdx, issueIdx, 'applied')}
                            className="px-4 py-1.5 rounded-lg text-sm font-semibold bg-blue-100 text-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {status === 'applied' ? '✓ 반영됨' : '반영하기'}
                          </button>
                          <button
                            type="button"
                            disabled={isReviewed}
                            onClick={() => handleReview(selectedIdx, issueIdx, 'ignored')}
                            className="px-4 py-1.5 rounded-lg text-sm font-semibold border border-gray-300 text-gray-700 bg-white disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {status === 'ignored' ? '무시됨' : '무시'}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-5 flex justify-end">
                <button
                  type="button"
                  onClick={() => handleApplyAll(selectedIdx)}
                  className="px-5 py-2.5 rounded-lg text-sm font-semibold text-white bg-blue-700 hover:opacity-90 transition-opacity"
                >
                  이 슬라이드 전체 반영
                </button>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
