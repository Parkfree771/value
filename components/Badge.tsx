import React, { memo } from 'react';

interface BadgeProps {
  variant?: 'buy' | 'sell' | 'hold' | 'default' | 'success' | 'warning' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
  className?: string;
}

const variantStyles = {
  buy: 'bg-red-500/10 text-red-500 border-2 border-red-400 rounded-md',
  sell: 'bg-blue-500/10 text-blue-500 border-2 border-blue-400 rounded-md',
  hold: 'bg-gray-500/10 text-gray-500 border-2 border-gray-400 rounded-md',
  default: 'bg-gray-500/10 text-gray-500 border-2 border-gray-400 rounded-md',
  success: 'bg-green-500/10 text-green-500 border-2 border-green-400 rounded-md',
  warning: 'bg-yellow-500/10 text-yellow-500 border-2 border-yellow-400 rounded-md',
  danger: 'bg-red-500/10 text-red-500 border-2 border-red-400 rounded-md',
} as const;

const sizeStyles = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-2 py-1 text-xs',
  lg: 'px-3 py-1.5 text-sm',
} as const;

const Badge = memo(function Badge({
  variant = 'default',
  size = 'md',
  children,
  className = '',
}: BadgeProps) {
  return (
    <span className={`inline-flex items-center justify-center font-bold uppercase tracking-wide transition-colors ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}>
      {children}
    </span>
  );
});

export default Badge;

// 투자 의견 전용 헬퍼 함수
const opinionLabels = { buy: '매수', sell: '매도', hold: '보유' } as const;

export const OpinionBadge = memo(function OpinionBadge({ opinion }: { opinion: 'buy' | 'sell' | 'hold' }) {
  return <Badge variant={opinion}>{opinionLabels[opinion]}</Badge>;
});
