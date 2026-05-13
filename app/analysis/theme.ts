/**
 * 분석 페이지 디자인 시스템 (Bloomberg × Linear × Stripe)
 * - 컬러: 의미 기반 팔레트
 * - 포맷: 통화/퍼센트/배수 헬퍼
 * - 차트 공통 props
 */

/* ─────────────── COLOR ─────────────── */

export const COLOR = {
  // 주요 데이터
  primary: '#3b50b5',         // 매출/주력 지표
  primarySoft: '#6378d1',
  primaryAlpha: 'rgba(59, 80, 181, 0.08)',

  // 보조 시리즈
  series2: '#0891b2',          // cyan-600 영업이익
  series3: '#7c3aed',          // violet-600 순이익
  series4: '#db2777',          // pink-600 보조

  // 의미
  positive: '#059669',         // emerald-600
  positiveSoft: '#10b981',
  negative: '#dc2626',         // red-600
  negativeSoft: '#ef4444',
  warning: '#d97706',          // amber-600
  caution: '#ca8a04',          // yellow-600

  // 액센트
  accent: '#F97316',
  accentSoft: '#FB923C',

  // 구조
  axis: 'rgb(148 163 184)',    // slate-400
  axisSoft: 'rgba(148, 163, 184, 0.5)',
  grid: 'rgba(148, 163, 184, 0.12)',
  gridSoft: 'rgba(148, 163, 184, 0.06)',
} as const;

/* 탭별 보색 팔레트 — 브랜드 블루 × 오렌지를 베이스로
   각 탭이 독립된 컬러 스토리를 갖되 전체 사이트 톤과 일관성 유지 */
export const TAB_PALETTE = {
  // 실적: 인디고 × 오렌지 × 바이올렛 (브랜드 트라이어드)
  performance: {
    revenue: '#3b50b5',     // 매출 — 브랜드 인디고 (주력)
    operating: '#F97316',   // 영업이익 — 오렌지 (보색)
    net: '#7c3aed',         // 순이익 — 바이올렛 (인디고 분할보색)
  },
  // 수익성: 인디고 × 오렌지 (브랜드 페어 통일)
  profitability: {
    a: '#3b50b5',           // 영업이익률 / ROE
    b: '#F97316',           // 순이익률 / ROA
  },
  // 안정성: 인디고(안정) × 오렌지·적색(부채/리스크)
  stability: {
    equity: '#3b50b5',         // 자본 — 안정의 인디고
    liability: '#ea580c',      // 부채 — 오렌지-레드
    liabilityShort: '#dc2626', // 유동부채 — 적색 (즉시성)
    liabilityLong: '#F97316',  // 비유동부채 — 오렌지 (장기)
  },
  // 현금흐름: 인디고 × 오렌지 × 바이올렛 (실적과 동일 트라이어드)
  cashflow: {
    operating: '#3b50b5',   // 영업활동 — 인디고
    investing: '#F97316',   // 투자활동 — 오렌지
    financing: '#7c3aed',   // 재무활동 — 바이올렛
    capex: '#F97316',       // CAPEX — 오렌지
  },
} as const;

/** 양/음수에 따라 색 자동 선택 */
export function valueColor(v: number | null | undefined, opts?: { neutral?: string }): string {
  if (v === null || v === undefined) return opts?.neutral || COLOR.axis;
  if (v > 0) return COLOR.positive;
  if (v < 0) return COLOR.negative;
  return opts?.neutral || COLOR.axis;
}

/** 임계값 기반 색 (예: 부채비율 > 200 빨강) */
export function thresholdColor(v: number | null, good: number, bad: number, higherIsBetter = true): string {
  if (v === null) return COLOR.axis;
  if (higherIsBetter) {
    if (v >= good) return COLOR.positive;
    if (v < bad) return COLOR.negative;
  } else {
    if (v <= good) return COLOR.positive;
    if (v > bad) return COLOR.negative;
  }
  return 'var(--foreground)';
}

/* ─────────────── FORMAT ─────────────── */

/** 억원 단위 → 사람 읽기 쉽게 (1.2조 / 1,234억) */
export function fmtKRW(v: number | null | undefined): string {
  if (v === null || v === undefined) return '—';
  const abs = Math.abs(v);
  const sign = v < 0 ? '-' : '';
  if (abs >= 10000) return `${sign}${(abs / 10000).toFixed(1)}조`;
  return `${sign}${abs.toLocaleString()}억`;
}

/** 축용 짧은 KRW (12조 / 1.2조 / 800억) */
export function fmtKRWAxis(v: number): string {
  const abs = Math.abs(v);
  const sign = v < 0 ? '-' : '';
  if (abs >= 10000) return `${sign}${(abs / 10000).toFixed(0)}조`;
  if (abs >= 1000) return `${sign}${(abs / 1000).toFixed(1)}천억`;
  return `${sign}${abs}억`;
}

/* ─────────────── USD (백만 USD 단위 입력 가정) ─────────────── */

/** 백만 USD 입력 → 사람 읽기 쉽게 ($60.9B / $500M / $250K) */
export function fmtUSD(v: number | null | undefined): string {
  if (v === null || v === undefined) return '—';
  const abs = Math.abs(v);
  const sign = v < 0 ? '-' : '';
  if (abs >= 1_000_000) return `${sign}$${(abs / 1_000_000).toFixed(2)}T`;
  if (abs >= 1000) return `${sign}$${(abs / 1000).toFixed(1)}B`;
  if (abs >= 1) return `${sign}$${abs.toLocaleString(undefined, { maximumFractionDigits: 0 })}M`;
  return `${sign}$${(abs * 1000).toFixed(0)}K`;
}

/** 축용 짧은 USD (60B / 500M) */
export function fmtUSDAxis(v: number): string {
  const abs = Math.abs(v);
  const sign = v < 0 ? '-' : '';
  if (abs >= 1_000_000) return `${sign}${(abs / 1_000_000).toFixed(1)}T`;
  if (abs >= 1000) return `${sign}${(abs / 1000).toFixed(0)}B`;
  return `${sign}${Math.round(abs)}M`;
}

/** USD 가격 ($1,234.56) */
export function fmtUSDPrice(v: number): string {
  return `$${v.toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
}

/** 통화 종류 */
export type Currency = 'KRW' | 'USD';

/** 통화별 포맷터 묶음 반환 */
export function getCurrencyFmt(currency: Currency = 'KRW') {
  if (currency === 'USD') {
    return {
      main: fmtUSD,
      axis: fmtUSDAxis,
      unitLabel: '백만 USD',
      currency: 'USD' as const,
    };
  }
  return {
    main: fmtKRW,
    axis: fmtKRWAxis,
    unitLabel: '억원',
    currency: 'KRW' as const,
  };
}

/** 퍼센트 (옵션: 부호 표시) */
export function fmtPct(v: number | null | undefined, opts?: { sign?: boolean; digits?: number }): string {
  if (v === null || v === undefined) return '—';
  const d = opts?.digits ?? 1;
  const sign = opts?.sign && v > 0 ? '+' : '';
  return `${sign}${v.toFixed(d)}%`;
}

/** 배수 (1.2x) */
export function fmtX(v: number | null | undefined, digits = 2): string {
  if (v === null || v === undefined) return '—';
  return `${v.toFixed(digits)}x`;
}

/** 가격 (1,234,567원) */
export function fmtPrice(v: number): string {
  return `${v.toLocaleString()}원`;
}

/** 큰 숫자 (1.2M, 3.4K) */
export function fmtCompact(v: number): string {
  if (v >= 1e9) return `${(v / 1e9).toFixed(1)}B`;
  if (v >= 1e6) return `${(v / 1e6).toFixed(1)}M`;
  if (v >= 1e3) return `${(v / 1e3).toFixed(1)}K`;
  return v.toString();
}

/* ─────────────── CHART PRESETS ─────────────── */

export const AXIS_TICK = {
  fontSize: 11,
  fontWeight: 600,
  fill: COLOR.axis,
} as const;

export const GRID_PROPS = {
  strokeDasharray: '3 3',
  stroke: COLOR.grid,
  vertical: false,
} as const;

export const LEGEND_STYLE = {
  fontSize: 11,
  fontWeight: 700,
  paddingTop: 8,
  paddingBottom: 0,
} as const;

/* ─────────────── DOMAIN ─────────────── */

/** 배지 톤 (positive/negative/neutral) */
export type Tone = 'positive' | 'negative' | 'neutral' | 'warning';

export function toneColor(tone: Tone) {
  switch (tone) {
    case 'positive': return { bg: 'rgba(5, 150, 105, 0.1)', text: COLOR.positive, border: COLOR.positive };
    case 'negative': return { bg: 'rgba(220, 38, 38, 0.1)', text: COLOR.negative, border: COLOR.negative };
    case 'warning':  return { bg: 'rgba(217, 119, 6, 0.1)', text: COLOR.warning, border: COLOR.warning };
    default:         return { bg: 'rgba(148, 163, 184, 0.12)', text: 'var(--foreground)', border: COLOR.axisSoft };
  }
}
