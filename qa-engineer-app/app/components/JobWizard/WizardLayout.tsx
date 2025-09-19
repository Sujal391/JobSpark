"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import BackArrowIcon from "../theme/icons/backArrowIcon";

interface WizardLayoutProps {
  currentStep: number;
  totalSteps: number;
  title: string;
  titleClassName?: string;
  nextStepNumber?: number;
  nextStepTitle?: string;
  nextStepNumber2?: number;
  nextStepTitle2?: string;
  children: React.ReactNode;
  onPrev?: () => void;
  showBackButton?: boolean;
  hideLeftSidebar?: boolean;
}

// Progress step component to reduce repetition
const ProgressStep = ({
  number,
  title,
  isActive,
  isCompleted,
  showArrow = true,
}: {
  number: number;
  title: string;
  isActive: boolean;
  isCompleted: boolean;
  showArrow?: boolean;
}) => (
  <div
    className={`flex items-center py-2 px-4 ${isActive ? "bg-purple-900" : ""}`}
  >
    <div
      className={`flex items-center justify-center w-6 h-6 rounded-full mr-2 ${
        isActive
          ? "bg-purple-600"
          : isCompleted
          ? "bg-purple-600"
          : "bg-gray-700"
      }`}
    >
      {isCompleted ? (
        <svg
          className="w-4 h-4 text-white"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M5 13l4 4L19 7"
          ></path>
        </svg>
      ) : (
        <span className="text-white text-xs font-medium">{number}</span>
      )}
    </div>
    <span
      className={`font-medium text-xs ${
        isActive
          ? "text-white"
          : isCompleted
          ? "text-gray-400"
          : "text-gray-500"
      }`}
    >
      {title}
    </span>

    {showArrow && (
      <svg
        className="w-4 h-4 ml-3 text-gray-600"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M9 5l7 7-7 7"
        ></path>
      </svg>
    )}
  </div>
);

// Step titles for the wizard
const steps = [
  "What kind of project are you looking for?",
  "What is your hourly rate range?",
  "What is your main specialization?",
  "What is your main domain?",
  "How many years of commercial experience do you have?",
  "Choose your main technologies",
  "Add your professional experience highlights",
  "What's your English proficiency level?",
  "Submit your application to QAENGINEER.IO",
];

function AnimatedStepTitles({
  steps,
  currentStep,
  direction,
}: {
  steps: string[];
  currentStep: number;
  direction: "next" | "prev";
}) {
  // Ensure currentStep is within bounds
  const safeCurrentStep = Math.max(1, Math.min(currentStep, steps.length));
  // Only show the next two valid steps
  const nextSteps = steps.slice(safeCurrentStep, safeCurrentStep + 2);
  return (
    <div className="mb-3 text-left">
      <AnimatePresence mode="wait">
        <motion.div
          key={safeCurrentStep}
          initial={{
            y: direction === "next" ? 60 : -60,
            opacity: 0,
          }}
          animate={{
            y: 0,
            opacity: 1,
          }}
          exit={{
            y: direction === "next" ? -60 : 60,
            opacity: 0,
          }}
          transition={{
            type: "spring",
            stiffness: 300,
            damping: 30,
            duration: 0.8,
          }}
        >
          {/* Step indicator above main title */}
          <div className="text-sm font-bold text-gray-300 mb-2 tracking-widest">
            {safeCurrentStep} / {steps.length}
          </div>
          {/* Main title */}
          <h1
            className="text-3xl md:text-5xl lg:text-3xl xl:text-5xl font-extrabold text-white mb-8"
            style={{
              lineHeight: 1.15,
              letterSpacing: "-0.01em",
            }}
          >
            {steps[safeCurrentStep - 1]}
          </h1>
          {/* Next steps */}
          <div className="flex flex-col gap-y-6">
            {nextSteps.map((text: string, index: number) => (
              <div key={index}>
                <div className="text-xs font-semibold text-gray-500 mb-1">
                  {safeCurrentStep + index + 1} / {steps.length}
                </div>
                <div className="text-xl font-semibold text-gray-500">
                  {text}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export default function WizardLayout({
  currentStep,
  totalSteps,
  title,
  titleClassName = "font-bold leading-tight",
  nextStepNumber,
  nextStepTitle,
  nextStepNumber2,
  nextStepTitle2,
  children,
  onPrev,
  showBackButton = true,
  hideLeftSidebar = false,
}: WizardLayoutProps) {
  const [isMounted, setIsMounted] = useState(false);
  const [direction, setDirection] = useState<"next" | "prev">("next");

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const getActiveSection = () => {
    if (currentStep <= 2) return 1;
    if (currentStep >= 3 && currentStep <= 5) return 2;
    if (currentStep >= 6 && currentStep <= 7) return 3;
    return 4;
  };

  const activeSection = getActiveSection();

  // Determine if the current step should have a scrollable right side
  const hasScrollableContent =
    currentStep === 3 ||
    currentStep === 5 ||
    currentStep === 6 ||
    currentStep === 8;

  // Special cases for specific steps
  const isStep1 = currentStep === 1;
  const isStep8 = currentStep === 8;

  // Handle back button click
  const handleBackClick = () => {
    if (onPrev) {
      setDirection("prev");
      onPrev();
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-black text-white">
      {/* Progress steps - updated to be scrollable on mobile */}
      <div className="overflow-x-auto hide-scrollbar border-b border-gray-800 flex-shrink-0 text-xs h-10">
        <div className="md:container mx-auto flex justify-center min-w-max h-full">
          {isMounted ? (
            <>
              <ProgressStep
                number={1}
                title="PROJECT PREFERENCES"
                isActive={activeSection === 1}
                isCompleted={activeSection > 1}
              />

              <ProgressStep
                number={2}
                title="SPECIALIZATION AND STACK"
                isActive={activeSection === 2}
                isCompleted={activeSection > 2}
              />

              <ProgressStep
                number={3}
                title="ADDITIONAL INFO"
                isActive={activeSection === 3}
                isCompleted={activeSection > 3}
              />

              <ProgressStep
                number={4}
                title="REGISTRATION"
                isActive={activeSection === 4}
                isCompleted={false}
                showArrow={false}
              />
            </>
          ) : (
            <div className="w-full h-full bg-black animate-pulse"></div>
          )}
        </div>
      </div>

      <div className="flex flex-col flex-grow w-full overflow-hidden">
        {/* Main content area - responsive layout */}
        <div className="flex flex-col lg:flex-row md:h-[calc(100vh-75px)] overflow-auto lg:overflow-hidden max-md:grow max-md:justify-center">
          {/* Left sidebar with controls - full width on mobile, 50% on desktop */}
          {!hideLeftSidebar && isMounted ? (
            <div className="w-full lg:w-1/2 py-4 bg-white/10 flex-shrink-0 flex justify-center lg:min-h-screen">
              <div className="md:container lg:ml-auto lg:max-w-[700px] px-10 flex flex-col">
                <div>
                  <div className="flex mb-6 w-full mt-2">
                    <Link
                      href="/"
                      className="text-2xl font-bold text-yellow-400 focus:outline-none"
                    >
                      QAENGINEER.IO
                    </Link>
                  </div>
                  {showBackButton && onPrev && (
                    <div
                      className="mb-6 flex items-center gap-2 text-yellow-400 hover:text-yellow-300 cursor-pointer w-fit"
                      onClick={handleBackClick}
                    >
                      <BackArrowIcon className="h-5 w-5" />
                      <p>Back</p>
                    </div>
                  )}
                </div>
                {/* Animated Step Titles */}
                <div className="mb-10 min-md:grow flex flex-col justify-center items-center">
                  <AnimatedStepTitles
                    steps={steps}
                    currentStep={currentStep}
                    direction={direction}
                  />
                </div>
              </div>
            </div>
          ) : !hideLeftSidebar ? (
            <div className="w-full lg:w-1/2 p-6 bg-white/10 flex-shrink-0">
              <div className="animate-pulse">
                <div className="h-6 w-1/4 bg-gray-700 rounded mb-6"></div>
                <div className="h-8 w-3/4 bg-gray-700 rounded mb-8"></div>
                <div className="h-10 w-full bg-gray-700 rounded"></div>
              </div>
            </div>
          ) : null}

          {/* Right content area - full width when sidebar is hidden, else 50% */}
          {isMounted ? (
            <div
              className={`w-full lg:max-w-full lg:overflow-auto ${
                !hideLeftSidebar ? "lg:w-1/2" : ""
              } flex flex-col h-auto`}
            >
              <div className={`${!hideLeftSidebar && "max-w-[700px]"} mx-auto lg:mx-0 my-auto w-full`}>
                <div className="w-full p-4 md:p-5 overflow-auto">
                  {children}
                </div>
              </div>
            </div>
          ) : (
            <div className="w-full p-5 flex justify-center flex-col">
              <div className="animate-pulse bg-gray-900/50 h-[80vh] rounded-lg"></div>
            </div>
          )}
        </div>

        {/* Footer - always at the bottom */}
        <div className="py-2 border-t border-gray-800 text-gray-500 text-[10px] px-6">
          <div className="md:container mx-auto flex flex-col md:flex-row">
            <div className="mb-1 md:mb-0">
              Copyright © 2025 QAENGINEER.IO. All Rights Reserved.
            </div>
            <div className="flex gap-3 md:ml-auto">
              <span className="text-purple-500">Terms of use</span>
              <span className="text-purple-500">Privacy policy</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
