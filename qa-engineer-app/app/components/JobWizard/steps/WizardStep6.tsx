'use client';

import React, { useState, useRef, useEffect } from 'react';
import { StepData } from '../../../../lib/features/wizardSlice';
import WizardLayout from '../WizardLayout';
import InfoMessage from '../components/InfoMessage';
import NextButton from '../components/NextButton';

interface TechExperience {
  id: string;
  years: string;
  level: string;
  customName?: string;
}

interface TechnologyOption {
  id: string;
  name: string;
  icon: string;
  showIn: string;
}

// Merged technology options (single source of truth)
export const allTechOptions = [
  { id: 'cypress', name: 'Cypress', icon: '🔄', showIn: 'core' },
  { id: 'jenkins', name: 'Jenkins', icon: '⚙️', showIn: 'core' },
  { id: 'postman', name: 'Postman', icon: '📮', showIn: 'core' },
  { id: 'selenium', name: 'Selenium', icon: '🧪', showIn: 'core' },
  { id: 'playwright', name: 'Playwright', icon: '🎭', showIn: 'core' },
  { id: 'test-case-writing', name: 'Test Case Writing', icon: '📝', showIn: 'core' },
  { id: 'functional-testing', name: 'Functional Testing', icon: '✅', showIn: 'core' },
  { id: 'cross-browser-testing', name: 'Cross Browser Testing', icon: '🌐', showIn: 'core' },
  { id: 'accessibility-testing', name: 'Accessibility Testing', icon: '♿', showIn: 'popup' },
  { id: 'java', name: 'Java', icon: '☕', showIn: 'popup' },
  { id: 'pytest', name: 'Pytest', icon: '🐍', showIn: 'popup' },
  { id: 'appium', name: 'Appium', icon: '📱', showIn: 'popup' },
  { id: 'jmeter', name: 'JMeter', icon: '⚡', showIn: 'popup' },
  { id: 'jest', name: 'Jest', icon: '🃏', showIn: 'popup' },
];

// Other technologies popup component
const OtherTechnologiesPopup = ({
  isOpen,
  onClose,
  onSelect,
  options,
  onCreateCustomTechnology,
  customTechnologies
}: {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (id: string, name: string) => void;
  options: TechnologyOption[];
  onCreateCustomTechnology: (name: string) => void;
  customTechnologies: TechnologyOption[];
}) => {
  const popupRef = useRef<HTMLDivElement>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [error, setError] = useState('');
  
  const filteredOptions = searchQuery 
    ? options.filter(opt => 
        opt.name.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : options;
  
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
    const exists = customTechnologies.some((opt: TechnologyOption) => opt.name.toLowerCase() === lowerName) ||
      options.some((opt: TechnologyOption) => opt.name.toLowerCase() === lowerName);
    if (exists) {
      setError('This technology has already been created.');
      return;
    }
    onCreateCustomTechnology(name);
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
              <h3 className="text-xl font-bold text-white">Choose other technology</h3>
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
              <div className="text-sm font-medium text-purple-400 mb-2">Technology</div>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search technology..."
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
                Can't find your technology? Use the search to create one with a proper name.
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

// Technology card component to reduce duplication
const TechnologyCard = ({ 
  tech, 
  isSelected,
  years,
  activeDropdown,
  experienceOptions,
  onSelect,
  onDropdownToggle,
  onExperienceChange,
  setDropdownRef,
  level,
  onLevelChange,
  showError
}: { 
  tech: TechnologyOption;
  isSelected: boolean;
  years: string;
  activeDropdown: string | null;
  experienceOptions: string[];
  onSelect: () => void;
  onDropdownToggle: (e: React.MouseEvent) => void;
  onExperienceChange: (years: string) => void;
  setDropdownRef: (el: HTMLDivElement | null) => void;
  level: string;
  onLevelChange: (level: string) => void;
  showError?: boolean;
}) => (
  <div
    className={`relative p-4 border-2 rounded-lg transition-all duration-200 cursor-pointer h-[180px] w-full flex flex-col bg-gray-900 ${
      isSelected
        ? showError
          ? 'border-red-500 bg-gray-900' // red border if error
          : 'border-purple-500 bg-purple-800/60'
        : 'border-transparent hover:border-gray-700'
    }`}
    onClick={onSelect}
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
        <span className="text-3xl mb-2">{tech.icon}</span>
        <span 
          className="font-medium text-sm text-white truncate w-full px-2"
          title={tech.name}
        >
          {tech.name}
        </span>
      </div>
      <div className="flex flex-col items-center mt-2 min-h-[32px]" ref={setDropdownRef}>
        {isSelected && (
          <>
            <button
              className="px-2 py-0.5 bg-gray-800 text-yellow-400 rounded flex items-center text-xs"
              onClick={onDropdownToggle}
            >
              {years ? years : "Select experience"}
              <svg 
                className={`ml-1 w-3 h-3 transition-transform ${activeDropdown ? 'rotate-180' : ''}`} 
                fill="none" 
                viewBox="0 0 24 24" 
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            {activeDropdown === tech.id && (
              <div className="w-full flex justify-center mt-2">
                <div className="bg-purple-200 border border-purple-400 rounded-md shadow-lg z-10 max-h-60 overflow-auto w-36">
                  {/* Unselectable header */}
                  <div
                    className="px-3 py-1 text-xs text-gray-500 border-b border-purple-200 cursor-default select-none"
                    onClick={(e) => e.stopPropagation()}
                  >
                    Select experience
                  </div>
                  {experienceOptions.map((exp) => (
                    <button
                      key={exp}
                      className={`block w-full text-left px-3 py-1 text-xs hover:bg-purple-400 ${
                        years === exp ? 'bg-purple-200 text-purple-900 font-semibold' : 'text-neutral-900'
                      }`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onExperienceChange(exp);
                      }}
                    >
                      {exp}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {showError && (
              <div className="text-xs text-red-500 mt-2">Please select experience</div>
            )}
          </>
        )}
      </div>
    </div>
  </div>
);

interface WizardStep5Props {
  formData: StepData;
  updateFormData: (data: StepData) => void;
  onNext: () => void;
  onPrev: () => void;
}

// Export experienceOptions for reuse
export const experienceOptions = [
  '1 year',
  '1.5 years',
  '2 years',
  '2.5 years',
  '3 years',
  '3.5 years',
  '4 years',
  '4.5 years',
  '5+ years',
];

export default function WizardStep5({ formData, updateFormData, onNext, onPrev }: WizardStep5Props) {
  const [selectedTechnologies, setSelectedTechnologies] = useState<TechExperience[]>(
    formData.techExperiences || []
  );
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [showOtherOptions, setShowOtherOptions] = useState(false);
  const [customTechnology, setCustomTechnology] = useState<string>('');
  const dropdownRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});
  const [customTechnologies, setCustomTechnologies] = useState<TechnologyOption[]>([]);
  
  const levelOptions = [
    'level-1',
    'level-2',
    'level-3'
  ];

  const getLevelDisplayName = (level: string) => {
    switch (level) {
      case 'level-1': return 'Level 1';
      case 'level-2': return 'Level 2';
      case 'level-3': return 'Level 3';
      default: return 'Level 1';
    }
  };
  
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
  
  const isTechSelected = (techId: string) => {
    return selectedTechnologies.some(tech => tech.id === techId);
  };
  
  const toggleTechnology = (techId: string) => {
    if (isTechSelected(techId)) {
      setSelectedTechnologies(selectedTechnologies.filter(tech => tech.id !== techId));
      if (activeDropdown === techId) {
        setActiveDropdown(null);
      }
    } else {
        setSelectedTechnologies([...selectedTechnologies, { 
          id: techId, 
          years: '',
          level: 'level-1'
        }]);
    }
  };
  
  const updateExperience = (techId: string, years: string) => {
    setSelectedTechnologies(
      selectedTechnologies.map(tech => 
        tech.id === techId ? { ...tech, years } : tech
      )
    );
    setActiveDropdown(null);
  };
  
  const updateLevel = (techId: string, level: string) => {
    setSelectedTechnologies(
      selectedTechnologies.map(tech => 
        tech.id === techId ? { ...tech, level } : tech
      )
    );
  };
  
  const getTechExperience = (techId: string) => {
    const tech = selectedTechnologies.find(t => t.id === techId);
    return tech ? tech.years : '';
  };
  
  const getTechLevel = (techId: string) => {
    const tech = selectedTechnologies.find(t => t.id === techId);
    return tech ? tech.level : 'level-1';
  };
  
  const handleContinue = () => {
    if (selectedTechnologies.length > 0) {
      updateFormData({ techExperiences: selectedTechnologies });
      onNext();
    }
  };

  const handleOtherSelection = (id: string, name: string) => {
    if (isTechSelected(id)) {
      setShowOtherOptions(false);
      return;
    }
    setSelectedTechnologies([
      ...selectedTechnologies,
      {
        id,
        years: '',
        level: 'level-1',
        customName: name !== undefined ? name : undefined
      }
    ]);
    setShowOtherOptions(false);
  };
  
  // Get the display name for the technology
  const getTechDisplayName = (tech: TechnologyOption) => {
    if (tech.id === 'other') {
      const otherTech = selectedTechnologies.find(t => t.id === 'other');
      return otherTech?.customName || tech.name;
    }
    return tech.name;
  };
  
  // Set refs for dropdowns
  const setDropdownRef = (techId: string) => (el: HTMLDivElement | null) => {
    dropdownRefs.current[techId] = el;
  };
  
  const maxCoreTechs = 4;
  const selectedCoreCount = selectedTechnologies.filter(tech => allTechOptions.some(opt => opt.id === tech.id && opt.showIn === 'core')).length;
  
  // Compute selected popup techs and add other slot
  const selectedPopupTechs = selectedTechnologies.filter(
    tech => !allTechOptions.some(opt => opt.id === tech.id && opt.showIn === 'core')
  );

  // Hide already selected popup techs from the popup
  const selectedPopupIds = selectedPopupTechs.map(tech => tech.id);
  const availablePopupTechOptions = allTechOptions.filter(opt => opt.showIn === 'popup' && !selectedPopupIds.includes(opt.id));

  // Only show one Add Other card, always visible but disabled if max selected or no options
  const addOtherCardDisabled = selectedTechnologies.length >= 4 || availablePopupTechOptions.length === 0;
  
  // Remove old arrays and use filtered arrays from allTechOptions
  const coreTechOptions = allTechOptions.filter(opt => opt.showIn === 'core');
  const popupTechOptions = allTechOptions.filter(opt => opt.showIn === 'popup');
  
  const handleCreateCustomTechnology = (name: string) => {
    if (!name.trim()) return;
    const id = `custom-${name.trim().toLowerCase().replace(/\s+/g, '-')}`;
    const newTech: TechnologyOption = {
      id,
      name: name.trim(),
      icon: '➕',
      showIn: 'popup',
    };
    setCustomTechnologies((prev) => [...prev, newTech]);
    setSelectedTechnologies((prev) => [
      ...prev,
      { id: name.trim(), years: '', level: 'level-1', customName: name.trim() }
    ]);
    setShowOtherOptions(false);
  };
  
  return (
    <WizardLayout
      currentStep={6}
      totalSteps={8}
      title="Choose your main technologies"
      titleClassName="font-bold leading-tight px-10 text-3xl md:text-4xl lg:text-5xl mt-8 mb-8"
      nextStepNumber={7}
      nextStepTitle="Add your professional experience highlights"
      nextStepNumber2={8}
      nextStepTitle2="What's your English proficiency level?"
      onPrev={onPrev}
    >
      <div className="">
        <InfoMessage>
          Select up to 4 technologies, specifying the amount of recent practical experience with each of them.
        </InfoMessage>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8 mb-12 mt-8">
        {/* Render 5 core techs */}
        {coreTechOptions.map((tech) => {
          const isSelected = isTechSelected(tech.id);
          const showError = isSelected && !getTechExperience(tech.id);
          return (
            <div key={tech.id} className="flex">
              <TechnologyCard
                tech={tech}
                isSelected={isSelected}
                years={getTechExperience(tech.id)}
                activeDropdown={activeDropdown === tech.id ? tech.id : null}
                experienceOptions={experienceOptions}
                onSelect={() => {
                  toggleTechnology(tech.id);
                }}
                onDropdownToggle={(e) => {
                  e.stopPropagation();
                  if (!getTechExperience(tech.id)) {
                    if (activeDropdown !== tech.id) setActiveDropdown(tech.id);
                  } else {
                    setActiveDropdown(activeDropdown === tech.id ? null : tech.id);
                  }
                }}
                onExperienceChange={(years) => updateExperience(tech.id, years)}
                setDropdownRef={setDropdownRef(tech.id)}
                level={getTechLevel(tech.id)}
                onLevelChange={(level) => updateLevel(tech.id, level)}
                showError={showError}
              />
            </div>
          );
        })}
        {/* Render selected popup techs (with correct icon and name) */}
        {selectedPopupTechs.map((tech) => {
          const isSelected = isTechSelected(tech.id);
          const showError = isSelected && !getTechExperience(tech.id);
          const customTech = customTechnologies.find(opt => opt.name === tech.id);
          const popupOption = allTechOptions.find(opt => opt.id === tech.id && opt.showIn === 'popup');
          return (
            <div key={tech.id} className="flex">
              <TechnologyCard
                tech={{
                  id: tech.id,
                  name: tech.customName || customTech?.name || popupOption?.name || tech.id,
                  icon: customTech?.icon || popupOption?.icon || '➕',
                  showIn: 'popup'
                }}
                isSelected={isSelected}
                years={getTechExperience(tech.id)}
                activeDropdown={activeDropdown === tech.id ? tech.id : null}
                experienceOptions={experienceOptions}
                onSelect={() => {
                  toggleTechnology(tech.id);
                }}
                onDropdownToggle={(e) => {
                  e.stopPropagation();
                  if (!getTechExperience(tech.id)) {
                    if (activeDropdown !== tech.id) setActiveDropdown(tech.id);
                  } else {
                    setActiveDropdown(activeDropdown === tech.id ? null : tech.id);
                  }
                }}
                onExperienceChange={(years) => updateExperience(tech.id, years)}
                setDropdownRef={setDropdownRef(tech.id)}
                level={getTechLevel(tech.id)}
                onLevelChange={(level) => updateLevel(tech.id, level)}
                showError={showError}
              />
            </div>
          );
        })}
        {/* Render only one Add Other card, always visible but disabled if max selected or no options */}
        <div className="flex">
          <TechnologyCard
            tech={{ id: `other`, name: 'Add Other', icon: '➕', showIn: 'popup' }}
            isSelected={false}
            years={''}
            activeDropdown={null}
            experienceOptions={[]}
            onSelect={() => {
              setShowOtherOptions(true);
            }}
            onDropdownToggle={() => {}}
            onExperienceChange={(years) => {}}
            setDropdownRef={() => {}}
            level={''}
            onLevelChange={() => {}}
          />
        </div>
      </div>
      
      <div className="flex justify-end mt-12 mb-10">
        <NextButton 
          onClick={handleContinue} 
          disabled={
            selectedTechnologies.length === 0 ||
            selectedTechnologies.some(tech => !tech.years)
          } 
          buttonText="Ok, Next →" 
        />
      </div>
      
      {/* Popup for selecting other technology */}
      <OtherTechnologiesPopup
        isOpen={showOtherOptions}
        onClose={() => setShowOtherOptions(false)}
        onSelect={handleOtherSelection}
        options={availablePopupTechOptions.filter(opt => !customTechnologies.some(ct => ct.id === opt.id))}
        onCreateCustomTechnology={handleCreateCustomTechnology}
        customTechnologies={customTechnologies}
      />
    </WizardLayout>
  );
} 