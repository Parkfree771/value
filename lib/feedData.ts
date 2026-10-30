import { cache } from 'react';
import type { FeedData, FeedPost } from '@/types/feed';
import { sql } from '@/lib/db';
import { getLatestPrices } from '@/lib/priceCache';
import { getLookbackPrices, calcReportPeriodReturns } from '@/lib/priceLookback';
import { calculateReturn } from '@/utils/calculateReturn';

// 피드 데이터를 Postgres에서 조립한다. app/page.tsx의 getInitialFeed와 동일 패턴.
// ranking 페이지·RelatedReports·관련 SSR 컴포넌트가 공통 사용.
export const getFeedData = cache(async (): Promise<FeedData | null> => {
  try {
    // ranking / related SSR 용 — 최신 500건. posts 조회를 먼저 끝낸 뒤 ticker 만
    // 골라 lookback 필터로 넘긴다 (무필터 조회 회피).
    let rows: Record<string, any>[];
    try {
      rows = await sql`
        select p.id, p.title, p.ticker, p.exchange, p.opinion, p.position_type, p.initial_price,
               p.current_price, p.target_price, p.return_rate, p.themes, p.stock_name, p.stock_data,
               p.views, p.likes, p.comment_count, p.category, p.created_at, p.author_id,
               json_build_object('nickname', u.nickname, 'equipped_badge_id', u.equipped_badge_id, 'level_points', u.level_points,
                                 'is_virtual', u.is_virtual) as author
        from posts p
        left join users u on u.id = p.author_id
        order by p.created_at desc
        limit 500
      `;
    } catch (error) {
      console.error('[feedData] posts query error:', error);
      return null;
    }

    const tickers = Array.from(
      new Set(rows.map((r) => (r.ticker || '').toUpperCase()).filter(Boolean)),
    );
    const [prices, lookback] = await Promise.all([
      getLatestPrices(),
      getLookbackPrices(tickers),
    ]);

    const posts: FeedPost[] = rows.map((r) => {
      const author = (r as { author?: { nickname?: string; equipped_badge_id?: string | null; level_points?: number; is_virtual?: boolean } | null }).author;
      const ticker = (r.ticker || '').toUpperCase();
      const initialPrice = Number(r.initial_price ?? 0);
      // 글 row의 current_price 우선. cache는 row가 0/null인 비정상 케이스의 backup.
      const currentPrice = Number(r.current_price) || prices[ticker]?.currentPrice || 0;
      const positionType: 'long' | 'short' = (r.position_type as 'long' | 'short') ?? 'long';
      const returnRate =
        initialPrice && currentPrice
          ? parseFloat(calculateReturn(initialPrice, currentPrice, positionType).toFixed(2))
          : Number(r.return_rate ?? 0);

      const lb = lookback[ticker];
      const { returnRate1D, returnRate1W, returnRate1M } = calcReportPeriodReturns(
        { currentPrice, initialPrice, createdAt: typeof r.created_at === 'string' ? r.created_at : '', positionType },
        lb,
      );

      return {
        id: r.id,
        title: r.title ?? '',
        author: author?.nickname ?? '익명',
        authorId: r.author_id,
        authorIsVirtual: author?.is_virtual ?? false,
        equippedBadgeId: author?.equipped_badge_id ?? null,
        levelPoints: author?.level_points ?? 0,
        stockName: r.stock_name ?? '',
        ticker: r.ticker ?? '',
        exchange: r.exchange ?? '',
        opinion: (r.opinion ?? 'hold') as 'buy' | 'sell' | 'hold',
        positionType,
        initialPrice,
        currentPrice,
        returnRate,
        returnRate1D,
        returnRate1W,
        returnRate1M,
        targetPrice: Number(r.target_price ?? 0),
        createdAt:
          typeof r.created_at === 'string' ? r.created_at.split('T')[0] : '',
        views: r.views ?? 0,
        likes: r.likes ?? 0,
        commentCount: (r as { comment_count?: number }).comment_count ?? 0,
        category: r.category ?? '',
        themes: r.themes ?? undefined,
      } as FeedPost;
    });

    const nowIso = new Date().toISOString();
    const pricesOut: Record<string, { currentPrice: number; exchange: string; lastUpdated: string }> = {};
    for (const [t, v] of Object.entries(prices)) {
      pricesOut[t] = {
        currentPrice: v.currentPrice,
        exchange: v.exchange,
        lastUpdated: nowIso,
      };
    }

    return {
      lastUpdated: new Date().toISOString(),
      totalPosts: posts.length,
      posts,
      prices: pricesOut,
    };
  } catch (error) {
    console.error('[feedData] fetch failed:', error);
    return null;
  }
});

export interface RelatedSets {
  sameTicker: FeedPost[];
  sameAuthor: FeedPost[];
  sameTheme: FeedPost[];
  popular: FeedPost[];
}

export async function getRelatedReports(
  currentId: string,
  ticker: string,
  author: string,
  themes: string[] | undefined,
  limit = 5,
): Promise<RelatedSets> {
  const data = await getFeedData();
  if (!data) {
    return { sameTicker: [], sameAuthor: [], sameTheme: [], popular: [] };
  }

  const others = data.posts.filter((p) => p.id !== currentId);
  const tickerUpper = (ticker || '').toUpperCase();

  const sameTicker = tickerUpper
    ? others.filter((p) => (p.ticker || '').toUpperCase() === tickerUpper).slice(0, limit)
    : [];

  const sameAuthor = author
    ? others
        .filter((p) => p.author === author && (p.ticker || '').toUpperCase() !== tickerUpper)
        .slice(0, limit)
    : [];

  const themeSet = new Set(themes || []);
  const sameTheme = themeSet.size > 0
    ? others
        .filter(
          (p) =>
            (p.ticker || '').toUpperCase() !== tickerUpper &&
            p.author !== author &&
            (p.themes || []).some((t) => themeSet.has(t)),
        )
        .slice(0, limit)
    : [];

  const excludeIds = new Set<string>([
    ...sameTicker.map((p) => p.id),
    ...sameAuthor.map((p) => p.id),
    ...sameTheme.map((p) => p.id),
  ]);

  const popular = [...others]
    .filter((p) => !excludeIds.has(p.id))
    .sort((a, b) => (b.views || 0) - (a.views || 0))
    .slice(0, limit);

  return { sameTicker, sameAuthor, sameTheme, popular };
}
