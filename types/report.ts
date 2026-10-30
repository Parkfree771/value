export type Opinion = 'buy' | 'sell' | 'hold';
export type EditorMode = 'text' | 'html';
export type MarketCategory = 'KOSPI' | 'KOSDAQ' | 'NASDAQ' | 'NYSE' | 'NIKKEI' | 'HANGSENG' | 'CRYPTO' | 'OTHER';

/**
 * 리포트 리스트용 요약 타입 (홈페이지, 검색 결과 등)
 */
export interface ReportSummary {
  id: string;
  title: string;
  author: string;
  authorId?: string;
  equippedBadgeId?: string | null;
  levelPoints?: number;
  stockName: string;
  ticker: string;
  category?: string;
  exchange?: string;
  opinion: Opinion;
  returnRate: number;
  prevReturnRate?: number;
  returnRate1D?: number | null;
  returnRate1W?: number | null;
  returnRate1M?: number | null;
  initialPrice: number;
  currentPrice: number;
  createdAt: string;
  views: number;
  likes: number;
  commentCount?: number;
  authorIsVirtual?: boolean;
  positionType?: 'long' | 'short';
  stockData?: {
    currency?: string;
    [key: string]: any;
  };
  themes?: string[];
  excerpt?: string;
  thumbnail?: string | null;
}

export interface Report {
  id: string;
  title: string;
  author: string;
  authorId: string;
  equippedBadgeId?: string | null;
  levelPoints?: number;
  stockName: string;
  ticker: string;
  category?: MarketCategory;
  exchange?: string;
  opinion: Opinion;
  targetPrice?: number;
  content: string;
  cssContent?: string;
  mode: EditorMode;
  createdAt: string;
  updatedAt?: string[];
  initialPrice: number;
  currentPrice: number;
  returnRate: number;
  views: number;
  likes: number;
  images?: string[];
  files?: { name: string; url: string }[] | string[];
  positionType?: 'long' | 'short';
  stockData?: {
    currency?: string;
    marketCap?: number;
    per?: number;
    pbr?: number;
    [key: string]: any;
  };
  themes?: string[];
}

export interface UserProfile {
  id: string;
  username: string;
  displayName: string;
  avatar?: string;
  bio?: string;
  createdAt: string;
}
