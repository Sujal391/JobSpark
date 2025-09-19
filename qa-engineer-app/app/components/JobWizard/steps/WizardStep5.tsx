'use client';

import React, { useState, useRef, useEffect } from 'react';
import { StepData } from '../../../../lib/features/wizardSlice';
import WizardLayout from '../WizardLayout';
import InfoMessage from '../components/InfoMessage';
import NextButton from '../components/NextButton';

interface WizardStep4Props {
  formData: StepData;
  updateFormData: (data: StepData) => void;
  onNext: () => void;
  onPrev: () => void;
}

export default function WizardStep4({ formData, updateFormData, onNext, onPrev }: WizardStep4Props) {
  const [experienceYear, setExperienceYear] = useState<string>(formData.experienceYear || '');
  const [experienceYears, setExperienceYears] = useState<number>(formData.experienceYears || 0);
  const [showYearGrid, setShowYearGrid] = useState(false);
  const [inputValue, setInputValue] = useState(formData.experienceYear || '');
  const [yearError, setYearError] = useState('');
  const yearGridRef = useRef<HTMLDivElement>(null);
  
  const currentYear = new Date().getFullYear();
  
  // Generate years from current year down to 1981
  const yearsArray = Array.from(
    { length: currentYear - 1980 }, 
    (_, i) => currentYear - i
  );
  
  // Group years into rows of 5
  const yearRows = [];
  for (let i = 0; i < yearsArray.length; i += 4) {
    yearRows.push(yearsArray.slice(i, i + 4));
  }
  
  // Calculate years of experience based on selected year
  useEffect(() => {
    if (experienceYear) {
      const years = currentYear - parseInt(experienceYear);
      setExperienceYears(years);
    }
  }, [experienceYear, currentYear]);
  
  // Close the year grid when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (yearGridRef.current && !yearGridRef.current.contains(event.target as Node)) {
        setShowYearGrid(false);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);
  
  const handleYearSelect = (year: number) => {
    setExperienceYear(year.toString());
    setInputValue(year.toString());
    setYearError('');
    setShowYearGrid(false);
  };
  
  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const years = parseInt(e.target.value);
    setExperienceYears(years);
    
    // Calculate the year based on years of experience
    const calculatedYear = currentYear - years;
    setExperienceYear(calculatedYear.toString());
    setInputValue(calculatedYear.toString());
    setYearError('');
  };
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // Only allow digits
    if (/^\d*$/.test(value)) {
      setInputValue(value);
      if (value === '') {
        setExperienceYear('');
        setExperienceYears(0);
        setYearError('Please select or enter a year');
      } else {
        const year = parseInt(value);
        if (!isNaN(year) && year >= 1981 && year <= currentYear) {
          setExperienceYear(value);
          setExperienceYears(currentYear - year);
          setYearError('');
        } else {
          // If typing an invalid year, just update input value and show error
          setExperienceYear(''); // Clear experience year if invalid
          setExperienceYears(0); // Reset slider
          setYearError(`Year must be between 1981 and ${currentYear}`);
        }
      }
    } else if (value === '') {
      setInputValue('');
      setExperienceYear('');
      setExperienceYears(0);
      setYearError('Please select or enter a year');
    }
  };
  
  const handleInputBlur = () => {
    // Re-validate on blur, especially if the user typed something invalid and clicked away
    if (inputValue) {
      const year = parseInt(inputValue);
      if (isNaN(year) || year < 1981 || year > currentYear) {
        setYearError(`Year must be between 1981 and ${currentYear}`);
        setExperienceYear(''); // Clear year and reset slider if invalid on blur
        setExperienceYears(0);
      } else {
        setExperienceYear(inputValue);
        setExperienceYears(currentYear - year);
        setYearError('');
      }
    } else {
      // If input is empty on blur, ensure states are reset and error is shown
      setExperienceYear('');
      setExperienceYears(0);
      setYearError('Please select or enter a year');
    }
  };
  
  const handleContinue = () => {
    // Re-validate on continue click to catch blur issues or empty fields
    handleInputBlur(); 
    if (experienceYear && !yearError) {
      updateFormData({ 
        experienceYear,
        experienceYears
      });
      onNext();
    }
  };
  
  return (
    <WizardLayout
      currentStep={5}
      totalSteps={8}
      title="How many years of commercial experience do you have?"
      titleClassName="font-bold leading-tight px-10 text-3xl md:text-4xl lg:text-5xl"
      nextStepNumber={6}
      nextStepTitle="Choose your main technologies"
      nextStepNumber2={7}
      nextStepTitle2="Add your professional experience highlights"
      onPrev={onPrev}
    >
      <div className="pb-4">
        <InfoMessage>
          Recall when you received money for your first project, we guess it's when your commercial experience started
        </InfoMessage>
      
        {/* Year input with dropdown */}
        <div className="relative mb-2">
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Experience since
          </label>
          <div className="relative">
            <input
              type="text"
              value={inputValue}
              onChange={handleInputChange}
              onBlur={handleInputBlur}
              onClick={() => setShowYearGrid(true)}
              className="w-full p-4 bg-black border border-gray-600 rounded-md focus:outline-none focus:border-purple-500 text-white"
              placeholder="Select year"
            />
            <div 
              className="absolute inset-y-0 right-0 flex items-center pr-3 cursor-pointer text-gray-400"
              onClick={() => setShowYearGrid(!showYearGrid)}
            >
              <svg 
                className="w-6 h-6"
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" strokeWidth="2"></rect>
                <line x1="16" y1="2" x2="16" y2="6" strokeWidth="2"></line>
                <line x1="8" y1="2" x2="8" y2="6" strokeWidth="2"></line>
                <line x1="3" y1="10" x2="21" y2="10" strokeWidth="2"></line>
              </svg>
            </div>
          </div>
          {yearError && <p className="mt-1 text-sm text-red-400">{yearError}</p>}
          
          {/* Year grid dropdown */}
          {showYearGrid && (
            <div 
              ref={yearGridRef}
              className="absolute z-10 mt-1 w-full bg-gray-800 border border-gray-700 rounded-md shadow-lg max-h-48 overflow-auto"
            >
              <div className="grid grid-cols-5 gap-1 p-2">
                {yearRows.map((row, rowIndex) => (
                  <React.Fragment key={`row-${rowIndex}`}>
                    {row.map((year) => (
                      <button
                        key={year}
                        className={`p-2 text-center rounded hover:bg-gray-700 transition-colors cursor-pointer ${
                          experienceYear === year.toString() 
                            ? 'bg-purple-900 text-white font-medium' 
                            : 'text-gray-300'
                        }`}
                        onClick={() => handleYearSelect(year)}
                      >
                        {year}
                      </button>
                    ))}
                  </React.Fragment>
                ))}
              </div>
            </div>
          )}
        </div>
        
        {/* Experience slider */}
        <div className="mt-0 mb-8">
          {/* Years display - added for better visibility */}
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-gray-400">Experience:</span>
            <span className="text-lg font-medium text-purple-400">
              {experienceYears} {experienceYears === 1 ? 'year' : 'years'}
            </span>
          </div>
          
          <div className="relative pt-6 pb-2 px-3">
            <input
              type="range"
              min="0"
              max="20"
              value={experienceYears > 20 ? 20 : experienceYears}
              onChange={handleSliderChange}
              className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
              style={{
                background: 'linear-gradient(to right, #9333EA, #9333EA)',
                backgroundSize: `${(experienceYears / 20) * 100}% 100%`,
                backgroundRepeat: 'no-repeat',
              }}
            />
            
            {/* Min and max labels */}
            <div className="flex justify-between mt-4 text-gray-400 px-3">
              <span>0</span>
              <span>20+</span>
            </div>
          </div>
        </div>
        
        <div className="flex justify-end mt-8 mb-6">
          <NextButton onClick={handleContinue} disabled={!experienceYear || !!yearError} buttonText="Ok, Next →" />
        </div>
      </div>
    </WizardLayout>
  );
} 