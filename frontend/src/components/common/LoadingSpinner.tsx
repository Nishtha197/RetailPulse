import React from 'react';

interface LoadingSpinnerProps {
  label?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  label = 'Loading analytics...',
  size = 'md'
}) => {
  const sizeClasses = {
    sm: 'w-5 h-5 border-2',
    md: 'w-8 h-8 border-3',
    lg: 'w-12 h-12 border-4',
  };

  return (
    <div className="flex flex-col items-center justify-center p-12 space-y-3">
      <div
        className={`${sizeClasses[size]} rounded-full border-t-[#10B981] border-r-transparent border-b-[#10B981]/30 border-l-transparent animate-spin`}
      />
      {label && <p className="text-sm text-[#929B95] font-medium animate-pulse">{label}</p>}
    </div>
  );
};
