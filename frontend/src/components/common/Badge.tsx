import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'emerald' | 'amber' | 'sage' | 'neutral' | 'danger';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'emerald',
  className = '',
}) => {
  const variantStyles = {
    emerald: 'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30',
    amber: 'bg-[#E5A84B]/15 text-[#E5A84B] border-[#E5A84B]/30',
    sage: 'bg-[#A3B18A]/15 text-[#A3B18A] border-[#A3B18A]/30',
    neutral: 'bg-white/5 text-[#929B95] border-white/10',
    danger: 'bg-red-500/15 text-red-400 border-red-500/30',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${variantStyles[variant]} ${className}`}
    >
      {children}
    </span>
  );
};
