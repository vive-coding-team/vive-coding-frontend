export type Risk = 'high' | 'medium';
export type ReviewAction = 'applied' | 'ignored';

export interface Suggestion {
  updated_text: string;
  source: string;
  year: string;
  url?: string;
}

export interface Issue {
  type: string;
  original_text: string;
  reason: string;
  risk: Risk;
  suggestion: Suggestion;
}

export interface Slide {
  page: number;
  preview: string;
  issues: Issue[];
}

export interface Report {
  total_slides: number;
  slides: Slide[];
  download_url: string;
}
