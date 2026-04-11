import { create } from 'zustand';
import type { ExtractionResult } from '@/types/pdf';
import type { Report } from '@/types/report';

interface ExtractionStore {
  result: ExtractionResult | null;
  report: Report | null;
  setResult: (result: ExtractionResult) => void;
  setReport: (report: Report) => void;
  clear: () => void;
}

export const useExtractionStore = create<ExtractionStore>((set) => ({
  result: null,
  report: null,
  setResult: (result) => set({ result }),
  setReport: (report) => set({ report }),
  clear: () => set({ result: null, report: null }),
}));
