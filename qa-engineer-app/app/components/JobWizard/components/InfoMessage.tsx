'use client';

import React from 'react';

interface InfoMessageProps {
  children: React.ReactNode;
}

export default function InfoMessage({ children }: InfoMessageProps) {
  return (
    <div className="flex items-center mt-4 md:mt-8 mb-10 p-3 md:p-8 pt-7 pb-7 bg-gradient-to-r from-purple-800 via-purple-700 to-purple-600 border-l-4 border-purple-500 rounded-lg shadow-md hover:shadow-lg transition-all duration-300">
      <img src="/info.png" alt="info" className="w-6 h-6 mr-4 flex-shrink-0" />
      <p className="text-white text-base font-medium leading-relaxed">
        {children}
      </p>
    </div>
  );
} 