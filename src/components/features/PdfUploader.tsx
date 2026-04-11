import { useRef } from 'react';
import { usePdfExtract } from '@/hooks/usePdfExtract';
import { useExtractionStore } from '@/store/extractionStore';
import { Button } from '@/components/ui/Button';

export function PdfUploader() {
  const { state, extract, reset } = usePdfExtract();
  const result = useExtractionStore((s) => s.result);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) extract(file);
    e.target.value = '';
  };

  const isLoading = state.status === 'uploading' || state.status === 'analyzing';

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <h2 className="mb-3 text-base font-semibold text-gray-900">PDF 텍스트 추출</h2>

      <div className="flex items-center gap-3">
        <Button
          type="button"
          variant="secondary"
          isLoading={isLoading}
          onClick={() => inputRef.current?.click()}
        >
          {isLoading ? '처리 중...' : 'PDF 업로드'}
        </Button>
        {state.status !== 'idle' && (
          <Button type="button" variant="danger" onClick={reset} className="text-xs">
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

      {state.status === 'analyzing' && (
        <p className="mt-3 text-sm text-gray-500">
          분석 중... ({state.current}/{state.total})
        </p>
      )}

      {state.status === 'failed' && (
        <p className="mt-3 text-sm text-red-500">{state.error}</p>
      )}

      {state.status === 'done' && result && (
        <div className="mt-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-sm font-medium text-gray-700">
              추출 결과 ({result.body.length}페이지)
            </span>
          </div>
          <pre className="max-h-96 overflow-auto whitespace-pre-wrap rounded-lg bg-gray-50 p-3 text-xs text-gray-800">
            {result.body.join('\n\n')}
          </pre>
        </div>
      )}
    </div>
  );
}
