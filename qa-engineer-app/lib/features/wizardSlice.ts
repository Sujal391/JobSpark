import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { RootState } from '../store';

export type StepData = {
  [key: string]: any;
};

export interface WizardState {
  currentStep: number;
  totalSteps: number;
  formData: StepData;
  isCompleted: boolean;
}

const initialState: WizardState = {
  currentStep: 1,
  totalSteps: 9,
  formData: {},
  isCompleted: false,
};

export const wizardSlice = createSlice({
  name: 'wizard',
  initialState,
  reducers: {
    nextStep: (state) => {
      if (state.currentStep < state.totalSteps) {
        state.currentStep += 1;
      }
    },
    prevStep: (state) => {
      if (state.currentStep > 1) {
        state.currentStep -= 1;
      }
    },
    goToStep: (state, action: PayloadAction<number>) => {
      const step = action.payload;
      if (step >= 1 && step <= state.totalSteps) {
        state.currentStep = step;
      }
    },
    updateFormData: (state, action: PayloadAction<StepData>) => {
      state.formData = { ...state.formData, ...action.payload };
    },
    completeWizard: (state) => {
      state.isCompleted = true;
    },
    resetWizard: (state) => {
      state.currentStep = 1;
      state.formData = {};
      state.isCompleted = false;
    },
  },
});

export const { 
  nextStep, 
  prevStep, 
  goToStep, 
  updateFormData, 
  completeWizard, 
  resetWizard 
} = wizardSlice.actions;

export const selectCurrentStep = (state: RootState) => state.wizard.currentStep;
export const selectTotalSteps = (state: RootState) => state.wizard.totalSteps;
export const selectFormData = (state: RootState) => state.wizard.formData;
export const selectIsCompleted = (state: RootState) => state.wizard.isCompleted;

export default wizardSlice.reducer; 