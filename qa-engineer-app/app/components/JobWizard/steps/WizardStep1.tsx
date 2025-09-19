"use client";

import { useState } from "react";
import { StepData } from "../../../../lib/features/wizardSlice";
import WizardLayout from "../WizardLayout";
import NextButton from "../components/NextButton";

interface WizardStep1Props {
  formData: StepData;
  updateFormData: (data: StepData) => void;
  onNext: () => void;
}

export default function WizardStep1({
  formData,
  updateFormData,
  onNext,
}: WizardStep1Props) {
  const [projectType, setProjectType] = useState<string>(
    formData.projectType || ""
  );

  const projectTypes = [
    {
      id: "fulltime",
      name: "Full-time",
      description: "40 hours/week",
      icon: (
        <svg
          width="28"
          height="28"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="mx-auto"
        >
          <path
            d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z"
            stroke="white"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M12 6V12L16 14"
            stroke="white"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ),
    },
    {
      id: "parttime",
      name: "Part-time",
      description: "20-35 hours/week",
      icon: (
        <svg
          width="28"
          height="28"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="mx-auto"
        >
          <path
            d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z"
            stroke="white"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M12 6V12"
            stroke="white"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ),
    },
    {
      id: "none",
      name: "None",
      description: "just checking around",
      icon: (
        <svg
          width="28"
          height="28"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="mx-auto"
        >
          <path
            d="M22 11C22 13 21 15 20.25 16C19.7172 16.6343 19 18 19 18C19 18 17.5 17.5 16.5 17C15.5 16.5 14.3 16 13 16C10.5 16 8.5 16.5 7 17.5C5.5 18.5 4.27399 19.031 3.25 19.5C2.75 19.7266 2 20 2 20C2 20 2.5 18 3.5 16C4.5 14 5.5 12.5 5.5 11C5.5 6.5 9 3 13.5 3C18 3 22 6.5 22 11Z"
            stroke="white"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M13 11C13 14 10 17 6 17C4.8811 17 4 16.541 3 16C2 15.459 1 15 1 15C1 15 2 13.75 3 13C4 12.25 4.85 12 6 12C9 12 13 8 13 11Z"
            stroke="white"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ),
    },
  ];

  const handleContinue = () => {
    if (projectType) {
      updateFormData({ projectType });
      onNext();
    }
  };

  return (
    <WizardLayout
      currentStep={1}
      totalSteps={8}
      title="What kind of project are you looking for?"
      titleClassName="font-bold leading-tight px-10 text-3xl md:text-4xl lg:text-5xl"
      nextStepNumber={2}
      nextStepTitle="What is your hourly rate range?"
      nextStepNumber2={3}
      nextStepTitle2="What is your main specialization?"
      showBackButton={false}
    >
      <div className="flex flex-col gap-4 px-4 md:px-8 mt-8">
        {projectTypes.map((type) => (
          <div
            key={type.id}
            className={`relative h-[100px] p-5 rounded-lg transition-all duration-200 cursor-pointer ${
              projectType === type.id
                ? "bg-purple-800/60 border-2 border-purple-500"
                : "bg-gray-900 hover:bg-gray-800"
            }`}
            onClick={() => setProjectType(type.id)}
          >
            <div className="absolute left-5 top-5">
              <div
                className={`w-4 h-4 rounded-full border ${
                  projectType === type.id
                    ? "border-purple-500 flex items-center justify-center"
                    : "border-gray-600"
                }`}
              >
                {projectType === type.id && (
                  <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                )}
              </div>
            </div>

            <div className="flex flex-col items-center justify-center h-full">
              <div className="w-12 h-12 mb-1 flex items-center justify-center">
                {type.icon}
              </div>
              <div className="text-lg font-medium text-white">{type.name}</div>
              <div className="text-xs text-gray-400">{type.description}</div>
            </div>
          </div>
        ))}
        <div className="flex justify-end mt-6">
          <NextButton
            onClick={handleContinue}
            disabled={!projectType}
            buttonText="Ok, Next →"
          />
        </div>
      </div>
    </WizardLayout>
  );
}
