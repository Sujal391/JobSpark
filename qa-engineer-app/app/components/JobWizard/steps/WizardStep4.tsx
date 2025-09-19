import React, { useState, useRef, useEffect } from 'react';
import WizardLayout from '../WizardLayout';
import InfoMessage from '../components/InfoMessage';
import NextButton from '../components/NextButton';

interface DomainOption {
  id: string;
  name: string;
  icon: string;
}

const defaultDomains: DomainOption[] = [
  { id: 'gaming', name: 'Gaming', icon: '🎮' },
  { id: 'ecommerce', name: 'E-commerce', icon: '🛒' },
  { id: 'healthcare', name: 'Healthcare', icon: '🏥' },
];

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

const DomainCard = ({
  option,
  isSelected,
  experience,
  onClick,
  onDropdownToggle,
  showDropdown,
  onExperienceChange,
  setDropdownRef,
  showError,
}: {
  option: DomainOption;
  isSelected: boolean;
  experience: string;
  onClick: () => void;
  onDropdownToggle: (e: React.MouseEvent) => void;
  showDropdown: boolean;
  onExperienceChange: (exp: string) => void;
  setDropdownRef: (el: HTMLDivElement | null) => void;
  showError?: boolean;
}) => (
  <div
    className={`relative p-4 border-2 rounded-lg transition-all duration-200 cursor-pointer w-full flex flex-col bg-gray-900 ${
      showError ? 'border-red-500' : isSelected ? 'border-purple-500 bg-purple-800/60' : 'border-transparent hover:border-gray-700'
    } h-40 md:h-[180px]`}
    onClick={onClick}
  >
    <div className="flex flex-col h-full">
      <div className="flex items-start mb-2">
        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
          showError ? 'border-red-500 bg-red-500' : isSelected ? 'border-purple-500 bg-purple-500' : 'border-gray-600'
        }`}>
          {isSelected && (
            <div className={`w-1.5 h-1.5 rounded-full ${showError ? 'bg-white' : 'bg-white'}`}></div>
          )}
        </div>
      </div>
      <div className="flex flex-col items-center text-center justify-center flex-grow">
        <span className="text-3xl mb-2">{option.icon}</span>
        <span 
          className="font-medium text-sm text-white truncate w-full px-2"
          title={option.name}
        >
          {option.name}
        </span>
      </div>
      {isSelected && (
        <div className="flex flex-col items-center mt-2 min-h-[32px]" ref={setDropdownRef}>
          <button
            className="px-2 py-0.5 bg-gray-800 text-yellow-400 rounded flex items-center text-xs"
            onClick={onDropdownToggle}
            type="button"
          >
            {experience ? experience : 'Select experience'}
            <svg
              className={`ml-1 w-3 h-3 transition-transform ${showDropdown ? 'rotate-180' : ''}`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          {showDropdown && (
            <div className="w-full flex justify-center mt-2">
              <div className="bg-purple-200 border border-purple-400 rounded-md shadow-lg z-10 max-h-60 overflow-auto w-36">
                <div
                  className="px-3 py-1 text-xs text-gray-500 border-b border-purple-200 cursor-default select-none"
                  onClick={e => e.stopPropagation()}
                >
                  Select experience
                </div>
                {experienceOptions.map((exp) => (
                  <button
                    key={exp}
                    className={`block w-full text-left px-3 py-1 text-xs hover:bg-purple-400 ${
                      experience === exp ? 'bg-purple-200 text-purple-900 font-semibold' : 'text-neutral-900'
                    }`}
                    onClick={e => {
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
        </div>
      )}
    </div>
  </div>
);

const OtherDomainModal = ({
  isOpen,
  onClose,
  onCreate,
  customDomains,
}: {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (name: string) => void;
  customDomains: DomainOption[];
}) => {
  const popupRef = useRef<HTMLDivElement>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [error, setError] = useState('');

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
    const exists = customDomains.some(opt => opt.name.toLowerCase() === lowerName) ||
      defaultDomains.some(opt => opt.name.toLowerCase() === lowerName);
    if (exists) {
      setError('This domain has already been created.');
      return;
    }
    onCreate(name);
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
              <h3 className="text-xl font-bold text-white">Choose other domain</h3>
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
              <div className="text-sm font-medium text-purple-400 mb-2">Domain</div>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search or add domain..."
                  value={searchQuery}
                  onChange={e => { setSearchQuery(e.target.value); setError(''); }}
                  className="w-full p-3 bg-gray-900 border-2 border-purple-500 rounded-lg text-white focus:outline-none"
                  onKeyDown={e => {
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
                Can't find your domain? Use the search to create one with a proper name.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default function WizardStep4({ formData, updateFormData, onNext, onPrev }: any) {
  // Use formData as the source of truth
  const selectedDomains = formData.domains || [];
  const customDomains = formData.customDomains || [];
  const [showOtherModal, setShowOtherModal] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const dropdownRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});

  // Handle card selection
  const handleSelectDomain = (domain: DomainOption) => {
    const alreadySelected = selectedDomains.some((d: any) => d.id === domain.id);
    let newSelectedDomains;
    let newCustomDomains = customDomains;
    if (alreadySelected) {
      newSelectedDomains = selectedDomains.filter((d: any) => d.id !== domain.id);
      if (domain.id.startsWith('custom-')) {
        newCustomDomains = customDomains.filter((cd: any) => cd.id !== domain.id);
      }
      if (activeDropdown === domain.id) setActiveDropdown(null);
      } else {
      newSelectedDomains = [...selectedDomains, { id: domain.id, name: domain.name, experience: '' }];
      if (domain.id.startsWith('custom-') && !customDomains.some((cd: any) => cd.id === domain.id)) {
        newCustomDomains = [...customDomains, domain];
      }
    }
    updateFormData({
      ...formData,
      domains: newSelectedDomains,
      customDomains: newCustomDomains,
    });
  };

  // Handle experience dropdown toggle
  const handleDropdownToggle = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveDropdown(activeDropdown === id ? null : id);
  };

  // Set refs for dropdowns
  const setDropdownRef = (id: string) => (el: HTMLDivElement | null) => {
    dropdownRefs.current[id] = el;
  };

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        activeDropdown &&
        dropdownRefs.current[activeDropdown] &&
        !dropdownRefs.current[activeDropdown]?.contains(event.target as Node)
      ) {
        setActiveDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [activeDropdown]);

  // Handle experience change
  const handleExperienceChange = (id: string, value: string) => {
    const newSelectedDomains = selectedDomains.map((d: any) => d.id === id ? { ...d, experience: value } : d);
    updateFormData({
      ...formData,
      domains: newSelectedDomains,
      customDomains,
    });
    setActiveDropdown(null);
  };

  // Handle custom domain creation
  const handleCreateCustomDomain = (name: string) => {
    const id = `custom-${name.trim().toLowerCase().replace(/\s+/g, '-')}`;
    const newDomain: DomainOption = { id, name: name.trim(), icon: '➕' };
    const newSelectedDomains = [...selectedDomains, { id, name: name.trim(), experience: '' }];
    const newCustomDomains = [...customDomains, newDomain];
      updateFormData({ 
      ...formData,
      domains: newSelectedDomains,
      customDomains: newCustomDomains,
      });
    setShowOtherModal(false);
    setActiveDropdown(id);
  };
  
  // Validation: at least one domain selected and all have experience
  const isNextDisabled =
    selectedDomains.length === 0 || selectedDomains.some((d: any) => !d.experience?.trim());

  return (
    <WizardLayout
      currentStep={4}
      totalSteps={9}
      title="What is your main domain?"
      titleClassName="font-bold leading-tight text-3xl md:text-4xl lg:text-5xl text-center"
      nextStepNumber={5}
      nextStepTitle="How many years of commercial experience do you have?"
      onPrev={onPrev}
    >
      <div className="flex w-full h-full">
        <div className="flex flex-col justify-center items-center w-full h-full">
          <div className="overflow-y-auto hide-scrollbar max-w-4xl w-full">
        <InfoMessage>
              Select your primary domain(s) and describe your experience in each.<br />
              If an exact match is unavailable, please choose 'Other' and add your domain.
        </InfoMessage>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-12">
              {defaultDomains.map((option, idx) => (
                <DomainCard
                  key={option.id}
                  option={option}
                  isSelected={selectedDomains.some((d: any) => d.id === option.id)}
                  experience={selectedDomains.find((d: any) => d.id === option.id)?.experience || ''}
                  onClick={() => handleSelectDomain(option)}
                  onDropdownToggle={e => handleDropdownToggle(option.id, e)}
                  showDropdown={activeDropdown === option.id}
                  onExperienceChange={exp => handleExperienceChange(option.id, exp)}
                  setDropdownRef={setDropdownRef(option.id)}
                  showError={selectedDomains.some((d: any) => d.id === option.id && !d.experience)}
                />
              ))}
              {customDomains.filter((option: any) => selectedDomains.some((d: any) => d.id === option.id)).map((option: any) => (
                <DomainCard
                  key={option.id}
                  option={option}
                  isSelected={selectedDomains.some((d: any) => d.id === option.id)}
                  experience={selectedDomains.find((d: any) => d.id === option.id)?.experience || ''}
                  onClick={() => handleSelectDomain(option)}
                  onDropdownToggle={e => handleDropdownToggle(option.id, e)}
                  showDropdown={activeDropdown === option.id}
                  onExperienceChange={exp => handleExperienceChange(option.id, exp)}
                  setDropdownRef={setDropdownRef(option.id)}
                  showError={selectedDomains.some((d: any) => d.id === option.id && !d.experience)}
                />
              ))}
              <DomainCard
                option={{ id: 'other', name: 'Choose Other', icon: '✨' }}
                isSelected={false}
                experience={''}
                onClick={() => setShowOtherModal(true)}
                onDropdownToggle={() => {}}
                showDropdown={false}
                onExperienceChange={() => {}}
                setDropdownRef={() => {}}
              />
            </div>
            <div className="flex justify-end mt-8 mb-6">
              <NextButton
                onClick={onNext}
                disabled={isNextDisabled}
                buttonText="Ok, next →"
              />
            </div>
            <OtherDomainModal
              isOpen={showOtherModal}
              onClose={() => setShowOtherModal(false)}
              onCreate={handleCreateCustomDomain}
              customDomains={customDomains}
            />
          </div>
        </div>
      </div>
    </WizardLayout>
  );
} 
