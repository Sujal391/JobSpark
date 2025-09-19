'use client';

import JobWizard from '../components/JobWizard/JobWizard';
import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';

function JobWizardContent() {
  const [isMounted, setIsMounted] = useState(false);
  const searchParams = useSearchParams();
  const role = searchParams.get("role") || "FREELANCER";
  useEffect(() => {
    setIsMounted(true);
  }, []);
  return (
    <div className={isMounted ? "bg-gradient-to-b from-indigo-50 to-white" : "bg-black"}>
      <JobWizard role={role} />
    </div>
  );
}

export default function JobWizardPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-black">Loading...</div>}>
      <JobWizardContent />
    </Suspense>
  );
} 