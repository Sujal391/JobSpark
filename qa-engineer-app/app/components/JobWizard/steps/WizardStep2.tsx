'use client';

import { useState } from 'react';
import { StepData } from '../../../../lib/features/wizardSlice';
import WizardLayout from '../WizardLayout';
import InfoMessage from '../components/InfoMessage';
import NextButton from '../components/NextButton';

interface WizardStep2Props {
  formData: StepData;
  updateFormData: (data: StepData) => void;
  onNext: () => void;
  onPrev: () => void;
}

export default function WizardStep2({ formData, updateFormData, onNext, onPrev }: WizardStep2Props) {
  const [minRate, setMinRate] = useState<string>(formData.minRate || '');
  const [desiredRate, setDesiredRate] = useState<string>(formData.desiredRate || '');
  const [minRateError, setMinRateError] = useState<string>('');
  const [desiredRateError, setDesiredRateError] = useState<string>('');
  
  const validateRates = (): boolean => {
    let isValid = true;
    
    // Clear previous errors
    setMinRateError('');
    setDesiredRateError('');
    
    // Validate minimum rate
    if (!minRate || minRate === '0') {
      setMinRateError('Please enter a positive number');
      isValid = false;
    }
    
    // Validate desired rate
    if (!desiredRate) {
      setDesiredRateError('Please enter your desired hourly rate');
      isValid = false;
    } else if (desiredRate === '0') {
      setDesiredRateError('Please enter a positive number');
      isValid = false;
    } else if (minRate && parseInt(desiredRate) < parseInt(minRate)) {
      setDesiredRateError('Desired rate should be greater than or equal to minimum rate');
      isValid = false;
    }
    
    return isValid;
  };
  
  const handleContinue = () => {
    if (validateRates()) {
      updateFormData({ minRate, desiredRate });
      onNext();
    }
  };
  
  return (
    <WizardLayout
      currentStep={2}
      totalSteps={8}
      title="What is your hourly rate range?"
      titleClassName="font-bold leading-tight px-10 text-3xl md:text-4xl lg:text-5xl"
      nextStepNumber={3}
      nextStepTitle="What is your main specialization?"
      nextStepNumber2={4}
      nextStepTitle2="How many years of commercial experience do you have?"
      onPrev={onPrev}
    >
      <InfoMessage>
      Set a realistic minimum and desired rate to stay competitive—no commission, you will receive the full amount.
      </InfoMessage>
      
      <div className="space-y-6">
        <div className="flex flex-col">
          <div className="flex flex-row mb-2 md:mb-10">
            <div className="w-1/2 pr-4 md:pr-6">
              <div className="text-gray-300 text-sm mb-2">Minimum rate ($/hour)</div>
              <div className="relative">
                <input
                  type="text"
                  id="minRate"
                  value={minRate}
                  onChange={(e) => {
                    // Only allow numbers
                    if (/^\d*$/.test(e.target.value)) {
                      setMinRate(e.target.value);
                      setMinRateError(''); // Clear error on type
                    }
                  }}
                  className={`w-full py-4 px-8 bg-[#111827] border ${minRateError ? 'border-red-500' : 'border-gray-800'} rounded-lg focus:outline-none focus:border-purple-500 text-white text-xl`}
                  placeholder="22"
                />
                <div className="absolute inset-y-0 left-3 flex items-center">
                  <span className="text-white font-medium text-lg">$</span>
                </div>
              </div>
              {minRateError && (
                <p className="mt-1 text-sm text-red-400">{minRateError}</p>
              )}
            </div>
            <span className="text-gray-500 text-lg font-medium text-center my-auto pt-5">-</span>
            
            <div className="w-1/2 pl-4 md:pl-6">
              <div className="text-gray-300 text-sm mb-2">Desired rate ($/hour)</div>
              <div className="relative">
                <input
                  type="text"
                  id="desiredRate"
                  value={desiredRate}
                  onChange={(e) => {
                    // Only allow numbers
                    if (/^\d*$/.test(e.target.value)) {
                      setDesiredRate(e.target.value);
                      setDesiredRateError(''); // Clear error on type
                    }
                  }}
                  className={`w-full py-4 px-8 bg-[#111827] border ${desiredRateError ? 'border-red-500' : 'border-gray-800'} rounded-lg focus:outline-none focus:border-purple-500 text-white text-xl`}
                  placeholder="25"
                />
                <div className="absolute inset-y-0 left-3 flex items-center">
                  <span className="text-white font-medium text-lg">$</span>
                </div>
              </div>
              {desiredRateError && (
                <p className="mt-1 text-sm text-red-400">{desiredRateError}</p>
              )}
            </div>
          </div>
   
        </div>
      </div>
      
      <div className="flex justify-end my-6">
        <NextButton onClick={handleContinue} disabled={!minRate || !desiredRate} buttonText="Ok, Next →" />
      </div>
    </WizardLayout>
  );
} 