import { useCallback, useState } from 'react';
import { pdfService } from '@/services/pdfService';
import { analyzeWithGemini } from '@/services/geminiService';
import { useExtractionStore } from '@/store/extractionStore';

type State =
  | { status: 'idle' }
  | { status: 'uploading' }
  | { status: 'analyzing'; current: number; total: number }
  | { status: 'done' }
  | { status: 'failed'; error: string };

export function usePdfExtract() {
  const [state, setState] = useState<State>({ status: 'idle' });
  const setResult = useExtractionStore((s) => s.setResult);
  const setReport = useExtractionStore((s) => s.setReport);

  const extract = useCallback(
    async (file: File) => {
      setState({ status: 'uploading' });
      try {
        const response = await pdfService.extract(file);
        const result = response.results[0];
        if (!result?.ok) {
          setState({ status: 'failed', error: result?.error ?? '추출 실패' });
          return;
        }
        setResult(result);

        const keyCount = 4;
        const total = Math.min(keyCount, Math.ceil(result.body.length / Math.ceil(result.body.length / keyCount)));
        setState({ status: 'analyzing', current: 0, total });

        const report = await analyzeWithGemini(result.body, (current, total) => {
          setState({ status: 'analyzing', current, total });
        });

        setReport(report);
        setState({ status: 'done' });
      } catch (e) {
        setState({
          status: 'failed',
          error: e instanceof Error ? e.message : '처리 실패',
        });
      }
    },
    [setResult, setReport],
  );

  const reset = useCallback(() => {
    setState({ status: 'idle' });
  }, []);

  return { state, extract, reset };
}
