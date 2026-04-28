export interface CrawlRequest {
  document_url: string;
  crawl?: {
    depth?: number;
    max_pages?: number;
  };
}

export interface CrawlResponse {
  document_id: string;
  status: 'processing' | 'ready' | 'error';
  created_at: string;
  updated_at: string;
}

export interface DocumentResult {
  document_id: string;
  status: 'processing' | 'ready' | 'error';
  results?: {
    pages: Array<{
      title: string;
      url: string;
      content: string;
      snippet?: string;
    }>;
    total_pages_crawled: number;
    root_domain: string;
  };
  segments?: Segment[]; // Added this to store fetched segments
  created_at: string;
  updated_at: string;
}

export interface Segment {
  segment_id: string;
  document_id: string;
  content: string;
  created_at: string;
  updated_at: string;
}

export interface SegmentsResponse {
  data: Segment[];
}
