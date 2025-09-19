'use client';

interface StepIndicatorProps {
  currentStep: number;
  totalSteps: number;
}

export default function StepIndicator({ currentStep, totalSteps }: StepIndicatorProps) {
  const steps = Array.from({ length: 9 }, (_, i) => i + 1);
  
  return (
    <div className="flex items-center justify-between">
      {steps.map((step) => (
        <div key={step} className="flex flex-col items-center">
          <div 
            className={`w-10 h-10 rounded-full flex items-center justify-center font-medium transition-colors duration-300 ${
              step < currentStep 
                ? 'bg-indigo-600 text-white' 
                : step === currentStep 
                ? 'bg-indigo-100 text-indigo-600 border-2 border-indigo-600' 
                : 'bg-gray-100 text-gray-500'
            }`}
          >
            {step < currentStep ? (
              <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            ) : (
              step
            )}
          </div>
          
          {/* Only show connection lines between steps (not at the ends) */}
          {step < totalSteps && (
            <div className="hidden sm:block w-full bg-gray-200 h-0.5 mt-5">
              <div 
                className="bg-indigo-600 h-0.5 transition-all duration-500"
                style={{ width: step < currentStep ? '100%' : '0%' }}
              />
            </div>
          )}
        </div>
      ))}
    </div>
  );
} 