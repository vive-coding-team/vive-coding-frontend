import { useEffect, useRef, useState } from 'react';
import { Layout } from '@/components/Layout';
import { ResultScreen } from '@/components/features/ResultScreen';
import { Button } from '@/components/ui/Button';
import { usePdfExtract } from '@/hooks/usePdfExtract';
import { analyzeWithGemini } from '@/services/geminiService';
import { SAMPLE_TEXT, SAMPLE_PAGE_COUNT } from '@/constants/sampleData';
import type { Report } from '@/types/report';

type AnalysisState =
  | { status: 'idle' }
  | { status: 'analyzing' }
  | { status: 'done'; report: Report }
  | { status: 'failed'; error: string };

function PdfPage() {
  const { state: pdfState, extract, reset: resetPdf } = usePdfExtract();
  const [analysisState, setAnalysisState] = useState<AnalysisState>({ status: 'idle' });
  const inputRef = useRef<HTMLInputElement>(null);
  const analyzingRef = useRef(false);

  useEffect(() => {
    if (pdfState.status !== 'done') return;
    if (analyzingRef.current) return;
    analyzingRef.current = true;
    setAnalysisState({ status: 'analyzing' });
    analyzeWithGemini(pdfState.result.text ?? '', pdfState.result.pageCount ?? 0)
      .then((report) => setAnalysisState({ status: 'done', report }))
      .catch((e: unknown) =>
        setAnalysisState({ status: 'failed', error: e instanceof Error ? e.message : '분석 실패' }),
      );
  }, [pdfState]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    analyzingRef.current = false;
    setAnalysisState({ status: 'idle' });
    extract(file);
  };

  const handleReset = () => {
    analyzingRef.current = false;
    resetPdf();
    setAnalysisState({ status: 'idle' });
  };

  const handleSampleTest = () => {
    analyzingRef.current = true;
    setAnalysisState({ status: 'analyzing' });
    analyzeWithGemini(SAMPLE_TEXT, SAMPLE_PAGE_COUNT)
      .then((report) => setAnalysisState({ status: 'done', report }))
      .catch((e: unknown) =>
        setAnalysisState({ status: 'failed', error: e instanceof Error ? e.message : '분석 실패' }),
      );
  };

  if (analysisState.status === 'done') {
    return <ResultScreen report={analysisState.report} onReset={handleReset} />;
  }

  const isLoading =
    pdfState.status === 'uploading' ||
    pdfState.status === 'processing' ||
    analysisState.status === 'analyzing';

  const statusText = (() => {
    if (pdfState.status === 'uploading') return 'PDF 업로드 중...';
    if (pdfState.status === 'processing') return '텍스트 추출 중...';
    if (analysisState.status === 'analyzing') return 'AI 분석 중...';
    return null;
  })();

  const errorText =
    pdfState.status === 'failed'
      ? pdfState.error
      : analysisState.status === 'failed'
        ? analysisState.error
        : null;

  const hasStarted = pdfState.status !== 'idle';

  return (
    <Layout>
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="mb-1 text-base font-semibold text-gray-900">강의자료 업데이트 분석</h2>
        <p className="mb-5 text-sm text-gray-500">
          PDF를 업로드하면 AI가 오래된 통계·법령·시장 데이터를 자동으로 찾아드립니다.
        </p>

        <div className="flex items-center gap-3">
          <Button
            type="button"
            isLoading={isLoading}
            onClick={() => inputRef.current?.click()}
            disabled={isLoading}
          >
            {isLoading ? '처리 중...' : 'PDF 업로드'}
          </Button>
          <Button
            type="button"
            variant="secondary"
            onClick={handleSampleTest}
            disabled={isLoading}
          >
            샘플 테스트
          </Button>
          {hasStarted && (
            <Button type="button" variant="danger" onClick={handleReset} className="text-xs">
              초기화
            </Button>
          )}
          <input
            ref={inputRef}
            type="file"
            accept="application/pdf"
            className="hidden"
            onChange={handleFileChange}
          />
        </div>

        {statusText && (
          <div className="mt-5 flex items-center gap-3">
            <svg className="h-5 w-5 animate-spin text-blue-500" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
            </svg>
            <span className="text-sm text-gray-600">{statusText}</span>
          </div>
        )}

        {errorText && (
          <div className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
            {errorText}
          </div>
        )}
      </div>
    </Layout>
  );
}

export default PdfPage;
