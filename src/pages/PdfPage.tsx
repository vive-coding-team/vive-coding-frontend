import { useRef, useState } from 'react';
import { Layout } from '@/components/Layout';
import { ResultScreen } from '@/components/features/ResultScreen';
import { Button } from '@/components/ui/Button';
import { usePdfExtract } from '@/hooks/usePdfExtract';
import { analyzeWithGemini } from '@/services/geminiService';
import { useExtractionStore } from '@/store/extractionStore';
import { SAMPLE_TEXT } from '@/constants/sampleData';
import type { Report } from '@/types/report';

type SampleState =
  | { status: 'idle' }
  | { status: 'analyzing' }
  | { status: 'done'; report: Report }
  | { status: 'failed'; error: string };

function PdfPage() {
  const { state: pdfState, extract, reset: resetPdf } = usePdfExtract();
  const storeReport = useExtractionStore((s) => s.report);
  const clearStore = useExtractionStore((s) => s.clear);
  const [sampleState, setSampleState] = useState<SampleState>({ status: 'idle' });
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    setSampleState({ status: 'idle' });
    extract(file);
  };

  const handleReset = () => {
    resetPdf();
    clearStore();
    setSampleState({ status: 'idle' });
  };

  const handleSampleTest = () => {
    setSampleState({ status: 'analyzing' });
    analyzeWithGemini([SAMPLE_TEXT])
      .then((report) => setSampleState({ status: 'done', report }))
      .catch((e: unknown) =>
        setSampleState({ status: 'failed', error: e instanceof Error ? e.message : '분석 실패' }),
      );
  };

  if (pdfState.status === 'done' && storeReport) {
    return <ResultScreen report={storeReport} onReset={handleReset} />;
  }

  if (sampleState.status === 'done') {
    return <ResultScreen report={sampleState.report} onReset={handleReset} />;
  }

  const isLoading =
    pdfState.status === 'uploading' ||
    pdfState.status === 'analyzing' ||
    sampleState.status === 'analyzing';

  const statusText = (() => {
    if (pdfState.status === 'uploading') return 'PDF 업로드 중...';
    if (pdfState.status === 'analyzing') {
      const { current, total } = pdfState;
      return total > 0 ? `AI 분석 중... (${current}/${total})` : 'AI 분석 중...';
    }
    if (sampleState.status === 'analyzing') return 'AI 분석 중...';
    return null;
  })();

  const errorText =
    pdfState.status === 'failed'
      ? pdfState.error
      : sampleState.status === 'failed'
        ? sampleState.error
        : null;

  const hasStarted = pdfState.status !== 'idle' || sampleState.status !== 'idle';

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
//good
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
