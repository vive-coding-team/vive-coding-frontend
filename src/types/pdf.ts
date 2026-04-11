export interface ExtractionSupabaseResult {
  error: string | null;
  id: number;
  ok: boolean;
}

export interface ExtractionResult {
  body: string[];
  content_type: string;
  error: string | null;
  filename: string;
  ok: boolean;
  supabase: ExtractionSupabaseResult;
}

export interface ExtractionResponse {
  count: number;
  results: ExtractionResult[];
}

export interface FileItem {
  created_at: string;
  id: number;
  name: string;
  texts: string[];
}

export interface FileListResponse {
  items: FileItem[];
  page: number;
  size: number;
  total: string;
}
