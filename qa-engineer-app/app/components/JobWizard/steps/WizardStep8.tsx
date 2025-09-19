'use client';

import { useState } from 'react';
import { StepData } from '../../../../lib/features/wizardSlice';
import WizardLayout from '../WizardLayout';
import InfoMessage from '../components/InfoMessage';
import NextButton from '../components/NextButton';

interface WizardStep7Props {
  formData: StepData;
  updateFormData: (data: StepData) => void;
  onNext: () => void;
  onPrev: () => void;
}

export default function WizardStep7({ formData, updateFormData, onNext, onPrev }: WizardStep7Props) {
  const [englishLevel, setEnglishLevel] = useState<string>(formData.englishLevel || '');
  
  const handleContinue = () => {
    if (englishLevel) {
      updateFormData({ englishLevel });
      onNext();
    }
  };
  
  return (
    <WizardLayout
      currentStep={8}
      totalSteps={8}
      title="What's your English proficiency level?"
      titleClassName="font-bold leading-tight px-10 text-3xl md:text-4xl lg:text-5xl"
      nextStepNumber={9}
      nextStepTitle="Submit your application to QAENGINEER.IO"
      onPrev={onPrev}
    >
     <div className="pt=1">
          <InfoMessage>
          Please, be reasonable while estimating your skills - we'll assess your actual English level on the first screening steps
          </InfoMessage>
        </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div
          className={`p-4 border-2 rounded-lg bg-gray-900 text-left transition-all duration-200 relative cursor-pointer ${
            englishLevel === 'written-only' 
              ? 'border-purple-500 bg-purple-800/60' 
              : 'border-transparent hover:border-gray-700'
          }`}
          onClick={() => setEnglishLevel('written-only')}
        >
          <div className="absolute top-4 left-4">
            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
              englishLevel === 'written-only' 
                ? 'border-purple-500 bg-purple-500' 
                : 'border-gray-600'
            }`}>
              {englishLevel === 'written-only' && (
                <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
              )}
            </div>
          </div>
          
          <div className="flex flex-col items-center pt-6">
            <div className="w-16 h-16 bg-purple-700 rounded-full relative">
              <div className="absolute top-0 right-0 w-8 h-8">
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full text-teal-400">
                  <path d="M20 17.607C20 19.428 18.8061 20 17.5 20C15.5 20 15 18.9285 15 17.607C15 16.2855 16.4073 15.4999 17.5 14.9999C18.5927 14.4999 20 15.7855 20 17.607Z" fill="currentColor"/>
                  <path d="M18 8.5C18 9.88071 16.8807 11 15.5 11C14.1193 11 13 9.88071 13 8.5C13 7.11929 14.1193 6 15.5 6C16.8807 6 18 7.11929 18 8.5Z" fill="currentColor"/>
                  <path d="M18.5 13C18.5 13 18 15 15.5 15C13 15 12.5 13 12.5 13L10.5 14L11 10C11 10 11.5 8 14 8C16.5 8 17 10 17 10L17.5 14L18.5 13Z" fill="currentColor"/>
                  <path d="M9 13.5C9 14.8807 7.88071 16 6.5 16C5.11929 16 4 14.8807 4 13.5C4 12.1193 5.11929 11 6.5 11C7.88071 11 9 12.1193 9 13.5Z" fill="currentColor"/>
                  <path d="M9 8L12 10.5L9 13" fill="currentColor"/>
                </svg>
              </div>
          </div>
          
            <h3 className="text-2xl font-bold text-yellow-400 mt-3">Ooph, better not</h3>
            
            <p className="mt-2 text-center text-white text-sm">
              My English is good enough for written communication only
            </p>
          </div>
          </div>
          
        <div
          className={`p-4 border-2 rounded-lg bg-gray-900 text-left transition-all duration-200 relative cursor-pointer ${
            englishLevel === 'fluent' 
              ? 'border-purple-500 bg-purple-800/60' 
              : 'border-transparent hover:border-gray-700'
          }`}
          onClick={() => setEnglishLevel('fluent')}
        >
          <div className="absolute top-4 left-4">
            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
              englishLevel === 'fluent' 
                ? 'border-purple-500 bg-purple-500' 
                : 'border-gray-600'
            }`}>
              {englishLevel === 'fluent' && (
                <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
              )}
            </div>
          </div>

          <div className="flex flex-col items-center pt-6">
            <div className="w-16 h-16">
              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
                <path d="M5 18C6.5 18 8.5 18.5 9 18C9.5 17.5 10 17 10 16.5C10 16 8 14.5 8 14C8 13.5 8.5 13 9 13L11 13C11.5 13 12 13.5 12 14V15C12 15.5 12.5 16 13 16H14C14.5 16 15 15.5 15 15C15 14.5 14.5 14 14 14H13" stroke="#a78bfa" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M8 13C8 11.5 9 10 11 10C13 10 14 12 14 14" stroke="#a78bfa" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M7 7L5 3" stroke="#a78bfa" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M13 7L15 3" stroke="#a78bfa" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M10 6C13 6 16 8 16 11" stroke="#a78bfa" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M10 6C7 6 4 8 4 11" stroke="#a78bfa" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M10 22C5.58172 22 2 18.4183 2 14C2 9.58172 5.58172 6 10 6C14.4183 6 18 9.58172 18 14C18 18.4183 14.4183 22 10 22Z" fill="#a78bfa" stroke="#a78bfa" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
          </div>

            <h3 className="text-2xl font-bold text-yellow-400 mt-3">Sure, no problem at all</h3>
            
            <p className="mt-2 text-center text-white text-sm">
              I can handle both an interview and day-to-day work with English-speaking teammates
            </p>
          </div>
        </div>
        </div>

      <div className="flex justify-end mt-8 mb-6">
      <NextButton onClick={handleContinue} disabled={!englishLevel} buttonText="Ok, Next →" />
      </div>
    </WizardLayout>
  );
} 