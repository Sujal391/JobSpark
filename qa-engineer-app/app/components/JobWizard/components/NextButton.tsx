'use client';

import React, { useEffect, useState } from 'react';

interface NextButtonProps {
  onClick: () => void;
  disabled?: boolean;
  buttonText?: string;
}

export default function NextButton({ onClick, disabled = false, buttonText = "Ok, Next →" }: NextButtonProps) {
  // Use client-side only rendering to prevent hydration mismatch
  const [isMounted, setIsMounted] = useState(false);
  
  useEffect(() => {
    setIsMounted(true);
  }, []);
  
  if (!isMounted) {
    // Return empty div with same dimensions during SSR to prevent layout shift
    return <div className="h-10"></div>;
  }
  
  return (
    <button
      className={`px-4 py-2 rounded-lg font-medium text-sm transition-all duration-300 ${
        !disabled
          ? 'bg-yellow-400 text-black hover:bg-yellow-300 active:scale-95 cursor-pointer' 
          : 'bg-gray-700 text-gray-500 cursor-not-allowed'
      }`}
      onClick={onClick}
      disabled={disabled}
    >
      {buttonText}
    </button>
  );
} 