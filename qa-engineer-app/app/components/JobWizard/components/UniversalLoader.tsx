import React from 'react';

export default function UniversalLoader({ text = 'Loading...' }: { text?: string }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[200px] py-12">
      <div className="animate-spin rounded-full h-20 w-20 border-t-4 border-b-4 border-yellow-400 mb-8"></div>
      <span className="text-2xl font-extrabold text-yellow-400 animate-pulse tracking-wide text-center">{text}</span>
    </div>
  );
} 