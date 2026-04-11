import { API_BASE_URL, API_ENDPOINTS } from '@/constants/api';
import type { ExtractionResponse, FileItem, FileListResponse } from '@/types/pdf';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchWithRetry(input: RequestInfo, init?: RequestInit, retries = 4): Promise<Response> {
  for (let i = 0; i < retries; i++) {
    const res = await fetch(input, init);
    if (res.status === 503) {
      if (i < retries - 1) {
        // Railway 백엔드 wake-up 대기 (점점 길게)
        await sleep(3000 * (i + 1));
        continue;
      }
    }
    return res;
  }
  throw new Error('서버가 응답하지 않습니다. 잠시 후 다시 시도해주세요.');
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const message = await res.text().catch(() => res.statusText);
    throw new Error(message || `HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export const pdfService = {
  extract: async (file: File): Promise<ExtractionResponse> => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetchWithRetry(`${API_BASE_URL}${API_ENDPOINTS.extraction}`, {
      method: 'POST',
      body: formData,
    });
    return handleResponse<ExtractionResponse>(res);
  },

  getFiles: async (page = 0, size = 20): Promise<FileListResponse> => {
    const res = await fetchWithRetry(
      `${API_BASE_URL}${API_ENDPOINTS.files}?page=${page}&size=${size}`,
    );
    return handleResponse<FileListResponse>(res);
  },

  getFileById: async (id: number): Promise<FileItem> => {
    const res = await fetchWithRetry(`${API_BASE_URL}${API_ENDPOINTS.fileById(id)}`);
    return handleResponse<FileItem>(res);
  },
};
