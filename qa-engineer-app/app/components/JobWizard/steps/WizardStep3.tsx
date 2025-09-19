'use client';

import React, { useState, useRef, useEffect } from 'react';
import { StepData } from '../../../../lib/features/wizardSlice';
import WizardLayout from '../WizardLayout';
import InfoMessage from '../components/InfoMessage';
import NextButton from '../components/NextButton';

interface SpecializationOption {
  id: string;
  name: string;
  icon: string;
}

// Specialization options (shared)
export const specializationOptions = [
  { id: 'manual-qa', name: 'Manual QA Engineer', icon: '🔍' },
  { id: 'test-analyst', name: 'Test Analyst', icon: '📊' },
  { id: 'test-automation', name: 'Test Automation Engineer', icon: '🤖' },
  { id: 'sdet', name: 'Software Development Engineer in Test', icon: '💻' },
  { id: 'test-architect', name: 'Test Architect', icon: '🏗️' },
  { id: 'test-manager', name: 'Test Manager', icon: '👨‍💼' },
  { id: 'other', name: 'Choose other', icon: '✨' },
];

export const otherOptions = [
  { id: 'performance-qa', name: 'Performance Test Engineer', icon: '⚡' },
  { id: 'security-qa', name: 'Security Test Engineer', icon: '🔒' },
  { id: 'mobile-qa', name: 'Mobile QA Engineer', icon: '📱' },
  { id: 'devops-qa', name: 'DevOps QA Engineer', icon: '🔄' },
  { id: 'api-qa', name: 'API Test Engineer', icon: '🌐' },
];

export const seniorityLevels = [
  'Junior',
  'Junior-to-middle',
  'Middle',
  'Middle-to-senior',
  'Senior'
];

// Other specialization options component
const OtherSpecializationsPopup = ({
  isOpen,
  onClose,
  onSelect,
  customSpecializations,
  onCreateCustomSpecialization
}: {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (id: string, name: string) => void;
  customSpecializations: SpecializationOption[];
  onCreateCustomSpecialization: (name: string) => void;
}) => {
  const popupRef = useRef<HTMLDivElement>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [error, setError] = useState('');
  
  // Use shared otherOptions
  const filteredOptions = searchQuery 
    ? otherOptions.filter(opt => 
        opt.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !customSpecializations.some((sel: SpecializationOption) => sel.id === opt.id)
      )
    : otherOptions.filter(opt => !customSpecializations.some((sel: SpecializationOption) => sel.id === opt.id));
  
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (popupRef.current && !popupRef.current.contains(event.target as Node)) {
        onClose();
      }
    };
    
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);
  
  // Clear search input when popup closes
  useEffect(() => {
    if (!isOpen) {
      setSearchQuery('');
      setError('');
    }
  }, [isOpen]);
  
  const handleCreate = () => {
    const name = searchQuery.trim();
    if (!name) return;
    const lowerName = name.toLowerCase();
    const exists = customSpecializations.some(opt => opt.name.toLowerCase() === lowerName) ||
      otherOptions.some(opt => opt.name.toLowerCase() === lowerName);
    if (exists) {
      setError('This specialization has already been created.');
      return;
    }
    onCreateCustomSpecialization(name);
    setError('');
  };
  
  if (!isOpen) return null;
  
  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
      <div 
        ref={popupRef}
        className="bg-[#111827] rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-hidden"
      >
        <div className="p-4 flex justify-between items-center">
          <div className="w-full">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-white">Choose other</h3>
              <button 
                onClick={onClose}
                className="text-gray-400 hover:text-white transition-colors cursor-pointer"
              >
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="relative mb-6">
              <div className="text-sm font-medium text-purple-400 mb-2">Main specialization</div>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search specialization..."
                  value={searchQuery}
                  onChange={(e) => { setSearchQuery(e.target.value); setError(''); }}
                  className="w-full p-3 bg-gray-900 border-2 border-purple-500 rounded-lg text-white focus:outline-none"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && searchQuery.trim()) {
                      handleCreate();
                    }
                  }}
                />
                <svg className="absolute right-3 top-3.5 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              {error && (
                <div className="text-red-500 text-xs mt-2">{error}</div>
              )}
              <div className="mt-2 text-xs text-gray-400">
                Can't find your specialization? Use the search to create one with a proper name.
              </div>
            </div>
          </div>
        </div>
        
        <div className="px-4 pb-6 pt-0">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {filteredOptions.map((option) => (
              <div 
                key={option.id}
                className="p-4 border-2 border-purple-700 hover:border-purple-500 rounded-lg bg-gray-900 cursor-pointer transition-all hover:bg-gray-800"
                onClick={() => onSelect(option.id, option.name)}
              >
                <div className="flex items-center justify-center h-14">
                  <div className="text-center">
                    <span className="text-xl block mb-1">{option.icon}</span>
                    <span className="text-white text-sm">{option.name}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// Specialization option component to reduce duplication
const SpecializationCard = ({ 
  option, 
  isSelected, 
  onClick,
  seniority = "",
  onSeniorityClick,
  showDropdown,
  dropdownContent,
  showError
}: { 
  option: SpecializationOption; 
  isSelected: boolean; 
  onClick: () => void;
  seniority?: string;
  onSeniorityClick?: (e: React.MouseEvent) => void;
  showDropdown?: boolean;
  dropdownContent?: React.ReactNode;
  showError?: boolean;
}) => (
  <div
    className={`relative p-4 border-2 rounded-lg transition-all duration-200 cursor-pointer w-full flex flex-col bg-gray-900 ${
      isSelected
        ? showError
          ? 'border-red-500 bg-gray-900' // red border if error
          : 'border-purple-500 bg-purple-800/60'
        : 'border-transparent hover:border-gray-700'
    } h-40 md:h-[180px]`}
    onClick={onClick}
  >
    <div className="flex flex-col h-full">
      <div className="flex items-start mb-2">
        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
          isSelected
            ? showError
              ? 'border-red-500 bg-red-500'
              : 'border-purple-500 bg-purple-500'
            : 'border-gray-600'
        }`}>
          {(isSelected && (showError || !showError)) && (
            <div className={`w-1.5 h-1.5 rounded-full ${showError ? 'bg-white' : 'bg-white'}`}></div>
          )}
        </div>
      </div>
      <div className="flex flex-col items-center text-center justify-center flex-grow">
        <span className="text-3xl mb-2">{option.icon}</span>
        <span 
          className="font-medium text-sm text-white truncate w-full px-2"
          title={option.id === 'sdet' ? 'Software Development Engineer in Test' : option.name}
        >
          {option.id === 'sdet' ? (
            <div className="text-sm leading-tight">
              Software Development Engineer in Test
            </div>
          ) : (
            option.name
          )}
        </span>
      </div>
      <div className="flex flex-col items-center mt-2 min-h-[32px]">
        {isSelected && (
          <>
            <button
              className="px-2 py-0.5 bg-gray-800 text-yellow-400 rounded flex items-center text-xs"
              onClick={onSeniorityClick}
            >
              {seniority ? seniority : "Seniority level"}
              <svg 
                className="ml-1 w-3 h-3 transition-transform" 
                fill="none" 
                viewBox="0 0 24 24" 
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            {showDropdown && dropdownContent && (
              <div className="w-full flex justify-center mt-2">
                {dropdownContent}
              </div>
            )}
            {showError && (
              <div className="text-xs text-red-500 mt-2">Please select seniority level</div>
            )}
          </>
        )}
      </div>
    </div>
  </div>
);

// Add this reusable dropdown component near the top (after imports)
interface SeniorityDropdownProps {
  isOpen: boolean;
  refCallback: (el: HTMLDivElement | null) => void;
  selectedLevel: string;
  levels: string[];
  onSelect: (level: string) => void;
}

const SeniorityDropdown: React.FC<SeniorityDropdownProps> = ({
  isOpen,
  refCallback,
  selectedLevel,
  levels,
  onSelect,
}) => {
  if (!isOpen) return null;
  return (
    <div className="w-full flex justify-center mt-2" ref={refCallback}>
      <div className="bg-purple-200 border border-purple-400 rounded-md shadow-lg z-10 max-h-60 overflow-auto w-36">
        {!selectedLevel && (
          <div className="px-3 py-1 text-xs text-gray-500 border-b border-purple-200">Please select a level</div>
        )}
        {selectedLevel && (
          <div className="px-3 py-1 text-xs text-gray-500 border-b border-purple-200">Selected: {selectedLevel}</div>
        )}
        {levels.map((level: string) => (
          <button
            key={level}
            className={`block w-full text-left px-3 py-1 text-sm hover:bg-purple-400 ${
              selectedLevel === level ? 'bg-purple-200 text-purple-900 font-semibold' : 'text-neutral-900'
            }`}
            onClick={(e) => {
              e.stopPropagation();
              onSelect(level);
            }}
          >
            {level}
          </button>
        ))}
      </div>
    </div>
  );
};

interface WizardStep3Props {
  formData: StepData;
  updateFormData: (data: StepData) => void;
  onNext: () => void;
  onPrev: () => void;
}

export default function WizardStep3({ formData, updateFormData, onNext, onPrev }: WizardStep3Props) {
  // Use formData directly for controlled state
  const specializations = Array.isArray(formData.specializations)
    ? formData.specializations.filter(id => id && id !== 'custom-other')
    : [];
  const seniorityMap = formData.seniorityMap || {};
  const customSpecializations = formData.customSpecializations || [];
  const [showOtherOptions, setShowOtherOptions] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const dropdownRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});
  const [customCard, setCustomCard] = useState<SpecializationOption | null>(null);
  
  const seniorityLevels = [
    'Junior',
    'Junior-to-middle',
    'Middle',
    'Middle-to-senior',
    'Senior'
  ];

  useEffect(() => {
    setIsMounted(true);
  }, []);
  
  // Add this function to handle dropdown toggling
  const handleDropdownToggle = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveDropdown(activeDropdown === id ? null : id);
  };
  
  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (activeDropdown && 
          dropdownRefs.current[activeDropdown] && 
          !dropdownRefs.current[activeDropdown]?.contains(event.target as Node)) {
        setActiveDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [activeDropdown]);
  
  // Set refs for dropdowns
  const setDropdownRef = (techId: string) => (el: HTMLDivElement | null) => {
    dropdownRefs.current[techId] = el;
  };
  
  // Controlled toggle for specialization
  const toggleSpecialization = (value: string) => {
    let updatedSpecializations;
    let updatedCustomSpecializations = [...customSpecializations];
    if (specializations.includes(value)) {
      updatedSpecializations = specializations.filter((sid) => sid !== value);
      updatedCustomSpecializations = updatedCustomSpecializations.filter(opt => opt.name !== value);
      } else {
      updatedSpecializations = [...specializations, value];
    }
    updateFormData({
      ...formData,
      specializations: updatedSpecializations,
      customSpecializations: updatedCustomSpecializations,
    });
  };

  // Controlled set for seniority
  const setSeniorityFor = (id: string, level: string) => {
    updateFormData({
      ...formData,
      seniorityMap: { ...seniorityMap, [id]: level },
    });
  };

  // Only count valid, non-empty specialization names/ids
  const validSpecializations = specializations.filter(val => typeof val === 'string' && val.trim() !== '');

  // Handler for creating a custom specialization
  const handleCreateCustomSpecialization = (name: string) => {
    if (!name.trim()) return;
    const id = `custom-${name.trim().toLowerCase().replace(/\s+/g, '-')}`;
    const newSpecialization: SpecializationOption = {
      id,
      name: name.trim(),
      icon: '➕',
    };
    updateFormData({
      ...formData,
      customSpecializations: [...customSpecializations, newSpecialization],
      specializations: [...specializations, name.trim()],
    });
    setShowOtherOptions(false);
  };
  
  const handleOtherSelection = (id: string, name: string) => {
    const selected = otherOptions.find((opt: SpecializationOption) => opt.id === id);
    if (selected && !customSpecializations.some((opt: SpecializationOption) => opt.id === id)) {
      updateFormData({
        ...formData,
        customSpecializations: [...customSpecializations, selected],
        specializations: [...specializations, name],
      });
    }
    setShowOtherOptions(false);
  };
  
  if (!isMounted) {
    return null;
  }
  
  return (
    <WizardLayout
      currentStep={3}
      totalSteps={8}
      title="What is your main specialization?"
      titleClassName="font-bold leading-tight text-3xl md:text-4xl lg:text-5xl text-center"
      nextStepNumber={4}
      nextStepTitle="How many years of commercial experience do you have?"
      nextStepNumber2={5}
      nextStepTitle2="Choose your main technologies"
      onPrev={onPrev}
    >
      <div className="flex w-full h-full">
        <div className="flex flex-col justify-center items-center w-full h-full">
          <div className="overflow-y-auto hide-scrollbar max-w-4xl w-full">
      <InfoMessage>
      Kindly select your primary specialization and seniority level.<br />
      If an exact match is unavailable, please choose the closest option or select 'Other'.
      </InfoMessage>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-12">
          {specializationOptions
            .filter(option => option.id !== 'other')
            .map(option => {
              const isSelected = specializations.includes(option.id);
              const showError = isSelected && !(seniorityMap[option.id] && seniorityMap[option.id].trim() !== '');
              return (
                <div key={option.id} className="relative">
                  <SpecializationCard 
                    option={option}
                    isSelected={isSelected}
                    onClick={() => {
                      toggleSpecialization(option.id);
                      setCustomCard(null);
                    }}
                    seniority={seniorityMap[option.id] || ''}
                    onSeniorityClick={(e) => handleDropdownToggle(option.id, e)}
                    showDropdown={isSelected && activeDropdown === option.id}
                    dropdownContent={
                      <SeniorityDropdown
                        isOpen={true}
                        refCallback={setDropdownRef(option.id)}
                        selectedLevel={seniorityMap[option.id] || ''}
                        levels={seniorityLevels}
                        onSelect={(level: string) => { setSeniorityFor(option.id, level); setActiveDropdown(null); }}
                      />
                    }
                    showError={showError}
                  />
                </div>
              );
            })}
              {customSpecializations.map((customOpt: SpecializationOption) => {
                const isSelected = specializations.includes(customOpt.name);
                const showError = isSelected && !(seniorityMap[customOpt.name] && seniorityMap[customOpt.name].trim() !== '');
                return (
                  <div key={customOpt.id} className="relative">
                    <SpecializationCard
                      option={customOpt}
                      isSelected={isSelected}
                      onClick={() => toggleSpecialization(customOpt.name)}
                      seniority={seniorityMap[customOpt.name] || ''}
                      onSeniorityClick={(e) => handleDropdownToggle(customOpt.name, e)}
                      showDropdown={isSelected && activeDropdown === customOpt.name}
                      dropdownContent={
                        <SeniorityDropdown
                          isOpen={true}
                          refCallback={setDropdownRef(customOpt.name)}
                          selectedLevel={seniorityMap[customOpt.name] || ''}
                          levels={seniorityLevels}
                          onSelect={(level: string) => { setSeniorityFor(customOpt.name, level); setActiveDropdown(null); }}
                        />
                      }
                      showError={showError}
                    />
                  </div>
                );
              })}
          <div key="other" className="relative">
            <SpecializationCard
              option={specializationOptions.find(opt => opt.id === 'other')!}
                  isSelected={false}
              onClick={() => setShowOtherOptions(true)}
                  seniority={''}
              onSeniorityClick={(e) => handleDropdownToggle('other', e)}
              showDropdown={specializations.includes('other') && activeDropdown === 'other'}
              dropdownContent={
                <SeniorityDropdown
                  isOpen={true}
                  refCallback={setDropdownRef('other')}
                  selectedLevel={seniorityMap['other'] || ''}
                  levels={seniorityLevels}
                  onSelect={(level: string) => { setSeniorityFor('other', level); setActiveDropdown(null); }}
                />
              }
            />
          </div>
        </div>
        
        <div className="flex justify-end mt-8 mb-6">
          <NextButton 
            onClick={onNext} 
            disabled={
                  validSpecializations.length === 0 ||
                  !validSpecializations.every((id) => seniorityMap[id] && seniorityMap[id].trim() !== '')
            }
            buttonText="Ok, next →" 
          />
        </div>
        
        <OtherSpecializationsPopup 
          isOpen={showOtherOptions}
          onClose={() => setShowOtherOptions(false)}
          onSelect={handleOtherSelection}
              customSpecializations={customSpecializations}
              onCreateCustomSpecialization={handleCreateCustomSpecialization}
        />
          </div>
        </div>
      </div>
    </WizardLayout>
  );
} 