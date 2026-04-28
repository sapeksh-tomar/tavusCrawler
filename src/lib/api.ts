import axios from 'axios';
import { CrawlRequest, CrawlResponse, DocumentResult, SegmentsResponse } from '../types/tavus';

export const startCrawl = async (data: CrawlRequest, apiKey?: string): Promise<CrawlResponse> => {
  const headers: Record<string, string> = {};
  if (apiKey) {
    headers['x-tavus-api-key'] = apiKey;
  }
  const response = await axios.post('/api/crawl', data, { headers });
  return response.data;
};

export const getCrawlStatus = async (id: string, apiKey?: string): Promise<DocumentResult> => {
  const headers: Record<string, string> = {};
  if (apiKey) {
    headers['x-tavus-api-key'] = apiKey;
  }
  const response = await axios.get(`/api/status/${id}`, { headers });
  return response.data;
};

export const getSegments = async (id: string, apiKey?: string): Promise<SegmentsResponse> => {
  const headers: Record<string, string> = {};
  if (apiKey) {
    headers['x-tavus-api-key'] = apiKey;
  }
  const response = await axios.get(`/api/segments/${id}`, { headers });
  return response.data;
};

export const recrawlDocument = async (id: string, apiKey?: string): Promise<CrawlResponse> => {
  const headers: Record<string, string> = {};
  if (apiKey) {
    headers['x-tavus-api-key'] = apiKey;
  }
  const response = await axios.post(`/api/recrawl/${id}`, {}, { headers });
  return response.data;
};
