'use client';

import { useState, useMemo, useRef, useEffect, memo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import type { ReportSummary } from '@/types/report';
import UserLevelInline from './UserLevelInline';
import { shortStockName, heldDaysLabel, usableThumbnail } from '@/utils/reportDisplay';

type Period = 'all' | '1d' | '1w' | '1m';

const PERIOD_LABELS: Record<Period, string> = {
  all: '전체',
  '1d': '1일',
  '1w': '7일',
  '1m': '한달',
};
const PERIOD_KEYS: Period[] = ['all', '1d', '1w', '1m'];

const PERIOD_HINT: Record<Period, string> = {
  all: '작성일부터 지금까지 수익률',
  '1d': '직전 거래일 대비 수익률 · 종목당 1개',
  '1w': '최근 7일 수익률 · 종목당 1개',
  '1m': '최근 30일 수익률 · 종목당 1개',
};

// 1~3위 카드 강조색
const PODIUM: Record<number, { label: string; border: string; shadow: string }> = {
  1: { label: 'text-[var(--theme-accent)]', border: 'border-[var(--theme-accent)]', shadow: '4px 4px 0 var(--theme-accent)' },
  2: { label: 'text-[#d97706] dark:text-[#fbbf24]', border: 'border-[#d97706] dark:border-[#b45309]', shadow: '4px 4px 0 #d97706' },
  3: { label: 'text-[#64748b] dark:text-[#94a3b8]', border: 'border-[#94a3b8] dark:border-[#64748b]', shadow: '4px 4px 0 #94a3b8' },
};

interface TopReturnSliderProps {
  reports?: ReportSummary[];
}

// 직전 가격 업데이트 대비 랭킹 변동 (양수: 상승, 음수: 하락, 0: 변동 없음)
function RankChangeIndicator({ change, className = '' }: { change: number; className?: string }) {
  if (change === 0) return null;
  const isUp = change > 0;
  const colorClass = isUp
    ? 'text-red-600 dark:text-red-400'
    : 'text-blue-600 dark:text-blue-400';
  return (
    <span className={`inline-flex items-center gap-0.5 text-[10px] sm:text-xs font-bold font-mono ${colorClass} ${className}`}>
      <svg
        width="10"
        height="10"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {isUp ? (
          <>
            <path d="M12 19V5" />
            <path d="m5 12 7-7 7 7" />
          </>
        ) : (
          <>
            <path d="M12 5v14" />
            <path d="m19 12-7 7-7-7" />
          </>
        )}
      </svg>
      {Math.abs(change)}
    </span>
  );
}

const returnColorClass = (rate: number) =>
  rate > 0 ? 'return-positive' : rate < 0 ? 'return-negative' : 'return-neutral';

const formatRate = (rate: number) => `${rate >= 0 ? '+' : ''}${rate.toFixed(2)}%`;

const TopReturnSlider = memo(function TopReturnSlider({ reports = [] }: TopReturnSliderProps) {
  const [period, setPeriod] = useState<Period>('all');

  // 선택 기간 기준 수익률 상위 10개 (직전 업데이트 대비 ▲▼는 전체 탭에서만)
  const topReturns = useMemo(() => {
    if (reports.length === 0) return [];

    const pickRate = (r: ReportSummary): number | null => {
      if (period === 'all') return r.returnRate;
      if (period === '1d') return r.returnRate1D ?? null;
      if (period === '1w') return r.returnRate1W ?? null;
      return r.returnRate1M ?? null;
    };

    const enriched = reports
      .map((r) => ({ ...r, displayRate: pickRate(r), sameStockCount: 1 }))
      .filter((r): r is typeof r & { displayRate: number } => r.displayRate !== null && Number.isFinite(r.displayRate));

    // 기간 탭의 수익률은 "그 기간 종목 등락"이라 같은 종목 리포트는 숫자가 같다 → 종목·방향당 1개만 (가장 높은 글)
    // 누적(전체) 탭은 작성가가 글마다 달라 그대로 둔다. 서버 app/page.tsx periodTopIds 와 같은 규칙.
    let candidates = enriched;
    if (period !== 'all') {
      const best = new Map<string, (typeof enriched)[number]>();
      const counts = new Map<string, number>();
      for (const r of enriched) {
        const key = `${r.ticker.toUpperCase()}:${r.positionType ?? 'long'}`;
        counts.set(key, (counts.get(key) ?? 0) + 1);
        const cur = best.get(key);
        if (!cur || r.displayRate > cur.displayRate || (r.displayRate === cur.displayRate && r.createdAt > cur.createdAt)) {
          best.set(key, r);
        }
      }
      candidates = [...best.entries()].map(([key, r]) => ({ ...r, sameStockCount: counts.get(key) ?? 1 }));
    }

    const top10 = candidates
      .sort((a, b) => b.displayRate - a.displayRate)
      .slice(0, 10);

    // 전체 탭에서만 직전 대비 순위 변동 계산 (기간 탭엔 prev 데이터 없음)
    if (period !== 'all') {
      return top10.map((report, index) => ({
        ...report,
        rank: index + 1,
        rankChange: 0,
      }));
    }

    const prevRankMap = new Map<string, number>();
    [...top10]
      .sort((a, b) => (b.prevReturnRate ?? b.returnRate) - (a.prevReturnRate ?? a.returnRate))
      .forEach((r, i) => prevRankMap.set(r.id, i + 1));

    return top10.map((report, index) => {
      const currentRank = index + 1;
      const prevRank = prevRankMap.get(report.id) ?? currentRank;
      return {
        ...report,
        rank: currentRank,
        rankChange: prevRank - currentRank,
      };
    });
  }, [reports, period]);

  const scrollRef = useRef<HTMLOListElement>(null);
  // 기간을 바꾸면 1위부터 다시 보이게
  useEffect(() => {
    scrollRef.current?.scrollTo({ left: 0, behavior: 'auto' });
  }, [period]);
  const scrollByCards = (dir: 1 | -1) => {
    const el = scrollRef.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: 'smooth' });
  };

  if (reports.length === 0) return null;

  const periodButtonClass = (active: boolean) =>
    `flex-shrink-0 font-heading tracking-tight sm:tracking-wide text-xs sm:text-sm px-1.5 py-0.5 sm:px-3 sm:py-1.5 transition-all ${
      active
        ? 'font-black text-[var(--theme-accent)] underline decoration-2 decoration-[var(--theme-accent)] underline-offset-4'
        : 'font-bold text-gray-700 dark:text-gray-300 hover:text-[var(--theme-accent)]'
    }`;

  return (
    <section id="top-returns" className="mb-5 sm:mb-8 scroll-mt-20">
      <div className="mb-3 sm:mb-4 flex items-end justify-between gap-2">
        <div className="min-w-0">
          <h2 className="text-lg sm:text-xl text-heading leading-tight">
            수익률 TOP 10
            <Link href="/ranking" className="ml-2 text-xs sm:text-sm font-bold text-[var(--theme-accent)] hover:underline">전체 랭킹 →</Link>
          </h2>
          <p className="text-xs sm:text-sm text-muted truncate">{PERIOD_HINT[period]}</p>
        </div>
        <div className="flex gap-0.5 sm:gap-1 flex-nowrap items-center flex-shrink-0">
          {PERIOD_KEYS.map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={periodButtonClass(period === p)}
              aria-pressed={period === p}
            >
              {PERIOD_LABELS[p]}
            </button>
          ))}
        </div>
      </div>

      {topReturns.length === 0 ? (
        <div className="card-base py-6 text-center">
          <p className="text-sm text-muted">해당 기간 수익률 데이터가 충분하지 않습니다.</p>
        </div>
      ) : (
        <div className="relative">
          {/* 1~10위 가로 스와이프 — 다음 카드가 살짝 보여 밀어볼 수 있다는 걸 알려준다 */}
          <ol
            ref={scrollRef}
            className="-mx-4 px-4 sm:mx-0 sm:px-0 flex gap-3 sm:gap-4 overflow-x-auto scrollbar-hide snap-x snap-mandatory scroll-px-4 sm:scroll-px-0 pt-1 pb-3"
          >
            {topReturns.map((item) => {
              const style = PODIUM[item.rank];
              const thumb = usableThumbnail(item.thumbnail);
              const held = heldDaysLabel(item.createdAt);
              return (
                <li key={item.id} className="flex-shrink-0 snap-start w-[74vw] max-w-[280px] sm:w-[260px]">
                  <Link
                    href={`/reports/${item.id}`}
                    className={`h-full flex flex-col rounded-xl border-2 bg-[var(--theme-bg-card)] p-3 sm:p-3.5 transition-transform hover:-translate-y-0.5 ${
                      style ? style.border : 'border-[var(--theme-border-muted)] hover:border-[var(--theme-accent)]'
                    }`}
                    style={{ boxShadow: style ? style.shadow : 'var(--shadow-md)' }}
                  >
                    {/* 1줄: 순위 · D+보유일 | 수익률(오른쪽 위) */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-baseline gap-1.5 min-w-0">
                        <span className={`text-base sm:text-lg font-black leading-none ${style ? style.label : 'text-gray-500 dark:text-gray-400'}`}>
                          {item.rank}위
                        </span>
                        {held && (
                          <span suppressHydrationWarning className="font-mono text-[11px] font-bold text-gray-500 dark:text-gray-400">
                            {held}
                          </span>
                        )}
                        <RankChangeIndicator change={item.rankChange} />
                      </div>
                      <p className={`flex-shrink-0 font-mono font-black tracking-tight leading-none text-xl sm:text-2xl ${returnColorClass(item.displayRate)}`}>
                        {formatRate(item.displayRate)}
                      </p>
                    </div>
                    {/* 2줄: 종목 약칭 — 말줄임 없이 */}
                    <p className="mt-1.5 text-xs font-bold text-gray-700 dark:text-gray-300 break-keep">
                      {item.sameStockCount > 1 && (
                        <span className="float-right ml-1 font-normal text-[10px] text-gray-400">같은 종목 리포트 {item.sameStockCount}개</span>
                      )}
                      {shortStockName(item.stockName, item.ticker)}
                      {shortStockName(item.stockName, item.ticker).toUpperCase() !== item.ticker.toUpperCase() && (
                        <span className="ml-1 font-mono font-normal text-[11px] text-gray-400">{item.ticker}</span>
                      )}
                    </p>

                    {/* 이미지가 있으면 이미지, 없으면 같은 자리에 본문 앞부분 */}
                    <div className="relative mt-2 aspect-[16/9] overflow-hidden rounded-lg border border-[var(--theme-border-muted)] bg-gray-50 dark:bg-gray-800/70">
                      {thumb ? (
                        <Image src={thumb} alt="" fill sizes="280px" className="object-cover" />
                      ) : (
                        <>
                          <p className="h-full p-2.5 text-[12px] leading-relaxed text-gray-600 dark:text-gray-300">
                            {item.excerpt || item.title}
                          </p>
                          <span className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-gray-50 dark:from-gray-800" />
                        </>
                      )}
                    </div>

                    <h3 className="mt-2.5 text-sm font-bold leading-snug text-gray-900 dark:text-white line-clamp-2 break-keep">
                      {item.title}
                    </h3>
                    {/* 작성자 — 종목과 줄을 나눠 서로 가리지 않게 */}
                    <div className="mt-auto pt-2 flex items-center gap-1 text-xs">
                      <span className="font-semibold text-gray-700 dark:text-gray-300 break-all">{item.author}</span>
                      <UserLevelInline points={item.levelPoints} />
                    </div>
                  </Link>
                </li>
              );
            })}
            <li className="flex-shrink-0 snap-start w-28 sm:w-32">
              <Link
                href="/ranking"
                className="h-full flex flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-[var(--theme-border-muted)] text-sm font-bold text-[var(--theme-accent)] hover:border-[var(--theme-accent)] transition-colors"
              >
                전체 랭킹
                <span aria-hidden="true">→</span>
              </Link>
            </li>
          </ol>

          {/* 데스크탑 좌우 버튼 */}
          <button
            onClick={() => scrollByCards(-1)}
            aria-label="이전 순위"
            className="hidden sm:flex absolute -left-4 top-1/2 -translate-y-1/2 w-9 h-9 items-center justify-center rounded-full border-2 border-[var(--theme-border-muted)] bg-[var(--theme-bg-card)] text-gray-600 dark:text-gray-300 shadow-md hover:border-[var(--theme-accent)]"
          >
            ‹
          </button>
          <button
            onClick={() => scrollByCards(1)}
            aria-label="다음 순위"
            className="hidden sm:flex absolute -right-4 top-1/2 -translate-y-1/2 w-9 h-9 items-center justify-center rounded-full border-2 border-[var(--theme-border-muted)] bg-[var(--theme-bg-card)] text-gray-600 dark:text-gray-300 shadow-md hover:border-[var(--theme-accent)]"
          >
            ›
          </button>
        </div>
      )}
    </section>
  );
});

export default TopReturnSlider;
