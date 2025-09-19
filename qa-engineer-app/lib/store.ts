import { configureStore } from '@reduxjs/toolkit';
import counterReducer from './features/counterSlice';
import wizardReducer, { WizardState } from './features/wizardSlice';
import Cookies from 'js-cookie';

// Load state from cookie
const loadState = () => {
  if (typeof window === 'undefined') {
    return undefined;
  }
  try {
    const serializedState = Cookies.get('wizardState');
    if (!serializedState) {
      return undefined;
    }
    const state = JSON.parse(serializedState);
    return {
      wizard: state.wizard as WizardState
    };
  } catch (err) {
    console.error('Error loading state from cookie:', err);
    return undefined;
  }
};

// Save state to cookie
const saveState = (state: any) => {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    const serializedState = JSON.stringify({
      wizard: state.wizard
    });
    Cookies.set('wizardState', serializedState);
  } catch (err) {
    console.error('Error saving state to cookie:', err);
  }
};

const persistedState = loadState();

export const store = configureStore({
  reducer: {
    counter: counterReducer,
    wizard: wizardReducer,
  },
  preloadedState: persistedState
});

// Subscribe to store changes and save to localStorage
store.subscribe(() => {
  saveState(store.getState());
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch; 