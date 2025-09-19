'use client';

import { useDispatch, useSelector } from 'react-redux';
import Cookies from 'js-cookie';
import { 
  nextStep, 
  prevStep, 
  selectCurrentStep, 
  selectTotalSteps,
  selectFormData,
  updateFormData,
  goToStep
} from '../../../lib/features/wizardSlice';
import { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import WizardStep1 from './steps/WizardStep1';
import WizardStep2 from './steps/WizardStep2';
import WizardStep3 from './steps/WizardStep3';
import WizardStep4 from './steps/WizardStep4'; // Domain step
import WizardStep5 from './steps/WizardStep5';
import WizardStep6 from './steps/WizardStep6';
import WizardStep7 from './steps/WizardStep7';
import WizardStep8 from './steps/WizardStep8';
import WizardStep9 from './steps/WizardStep9';

export default function JobWizard({ role = "FREELANCER" }: { role?: string }) {
  const dispatch = useDispatch();
  const currentStep = useSelector(selectCurrentStep);
  const totalSteps = useSelector(selectTotalSteps);
  const formData = useSelector(selectFormData);
  const searchParams = useSearchParams();
  const router = useRouter();
  
  // Load step from URL query parameter
  useEffect(() => {
    const stepParam = searchParams.get('step');
    if (stepParam) {
      const step = parseInt(stepParam);
      if (!isNaN(step) && step >= 1 && step <= totalSteps && step !== currentStep) {
        dispatch(goToStep(step));
      }
    } else if (currentStep !== 1) {
      // If no step parameter in URL but we're not on step 1, update URL
      updateQueryParams(currentStep);
    }
  }, [searchParams]);

  // Function to update query parameters
  const updateQueryParams = (step: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('step', step.toString());
    const newPath = `${window.location.pathname}?${params.toString()}`;
    window.history.pushState(null, '', newPath);
  };
  
  // Load form data from Cookies on component mount
  useEffect(() => {
    // This is a backup in case Redux persistence fails
    const savedStep = Cookies.get('wizardCurrentStep');
    const savedFormData = Cookies.get('wizardFormData');
    
    if (savedStep && parseInt(savedStep) !== currentStep) {
      dispatch(goToStep(parseInt(savedStep)));
    }
    
    if (savedFormData && Object.keys(formData).length === 0) {
      try {
        const parsedData = JSON.parse(savedFormData);
        dispatch(updateFormData(parsedData));
      } catch (error) {
        console.error('Error parsing saved form data:', error);
      }
    }
  }, []);
  
  // Save current step and form data to Cookies when they change
  useEffect(() => {
    Cookies.set('wizardCurrentStep', currentStep.toString());
    Cookies.set('wizardFormData', JSON.stringify(formData));
    updateQueryParams(currentStep);
  }, [currentStep, formData]);
  
  const handleNext = () => {
    dispatch(nextStep());
  };
  
  const handlePrev = () => {
    dispatch(prevStep());
  };
  
  const handleUpdateFormData = (data: any) => {
    dispatch(updateFormData(data));
  };
  
  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return <WizardStep1 formData={formData} updateFormData={handleUpdateFormData} onNext={handleNext} />;
      case 2:
        return <WizardStep2 formData={formData} updateFormData={handleUpdateFormData} onNext={handleNext} onPrev={handlePrev} />;
      case 3:
        return <WizardStep3 formData={formData} updateFormData={handleUpdateFormData} onNext={handleNext} onPrev={handlePrev} />;
      case 4:
        return <WizardStep4 formData={formData} updateFormData={handleUpdateFormData} onNext={handleNext} onPrev={handlePrev} />;
      case 5:
        return <WizardStep5 formData={formData} updateFormData={handleUpdateFormData} onNext={handleNext} onPrev={handlePrev} />;
      case 6:
        return <WizardStep6 formData={formData} updateFormData={handleUpdateFormData} onNext={handleNext} onPrev={handlePrev} />;
      case 7:
        return <WizardStep7 formData={formData} updateFormData={handleUpdateFormData} onNext={handleNext} onPrev={handlePrev} />;
      case 8:
        return <WizardStep8 formData={formData} updateFormData={handleUpdateFormData} onNext={handleNext} onPrev={handlePrev} />;
      case 9:
        return <WizardStep9 formData={formData} updateFormData={handleUpdateFormData} onPrev={handlePrev} role={role} />;
      default:
        return <WizardStep1 formData={formData} updateFormData={handleUpdateFormData} onNext={handleNext} />;
    }
  };

  return (
    <div>
      {renderStep()}
    </div>
  );
} 