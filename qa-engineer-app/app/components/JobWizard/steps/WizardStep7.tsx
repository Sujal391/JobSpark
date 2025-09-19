'use client';

import React, { useState, useRef } from 'react';
import { StepData } from '../../../../lib/features/wizardSlice';
import WizardLayout from '../WizardLayout';
import InfoMessage from '../components/InfoMessage';
import NextButton from '../components/NextButton';
import { uploadApi, UploadFileResponseData } from '../../../../lib/api';

interface WizardStep6Props {
  formData: StepData;
  updateFormData: (data: StepData) => void;
  onNext: () => void;
  onPrev: () => void;
}

export default function WizardStep6({ formData, updateFormData, onNext, onPrev }: WizardStep6Props) {
  const [linkedinUrl, setLinkedinUrl] = useState<string>(formData.linkedinUrl || '');
  const [cvUrl, setCvUrl] = useState<string>(formData.cvUrl || '');
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [cvFileName, setCvFileName] = useState<string>(formData.uploadedCvFileName || '');
  const [uploadedCvUrl, setUploadedCvUrl] = useState<string>(formData.uploadedCvUrl || '');
  const [error, setError] = useState<string>('');
  const [cvLinkError, setCvLinkError] = useState<string>('');
  const [uploadError, setUploadError] = useState<string>('');
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const MAX_FILE_SIZE_MB = 5; // Updated to 5MB as requested
  const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024; // Convert to bytes
  const urlRegex = /^(https?:\/\/(?:www\.|(?!www))[a-zA-Z0-9][a-zA-Z0-9-]+[a-zA-Z0-9]\.[^\s]{2,}|www\.[a-zA-Z0-9][a-zA-Z0-9-]+[a-zA-Z0-9]\.[^\s]{2,}|https?:\/\/(?:www\.|(?!www))[a-zA-Z0-9]+\.[^\s]{2,}|www\.[a-zA-Z0-9]+\.[^\s]{2,})$/i;
  
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      
      // Check file type
      const allowedTypes = ['.pdf', '.doc', '.docx'];
      const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
      if (!allowedTypes.includes(fileExtension)) {
        setUploadError('Please upload a PDF or Word document (.pdf, .doc, .docx)');
        setCvFile(null);
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
        return;
      }

      // Check file size
      if (file.size > MAX_FILE_SIZE_BYTES) {
        setUploadError(`File size exceeds ${MAX_FILE_SIZE_MB}MB. Please upload a smaller file.`);
        setCvFile(null);
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
        return;
      }

      setCvFile(file);
      setCvFileName(file.name);
      setUploadError(''); // Clear upload error on successful file selection
      setError(''); // Clear any previous general errors
    }
  };
  
  const triggerFileInput = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };
  
  const validateCvLink = (url: string) => {
    if (!url) {
      setCvLinkError('');
      return false;
    }
    if (!urlRegex.test(url)) {
      setCvLinkError('Please enter a valid URL (e.g., https://example.com/your-cv.pdf)');
      return false;
    }
    setCvLinkError('');
    return true;
  };
  
  const handleContinue = async () => {
    setError(''); // Clear previous general errors
    setUploadError(''); // Clear upload errors
    setCvLinkError(''); // Clear link errors

    const isCvLinkValidAndProvided = cvUrl && urlRegex.test(cvUrl);
    const isCvFileProvided = !!cvFile;
    const hasUploadedCv = !!uploadedCvUrl;

    // Validate CV link if provided
    if (cvUrl && !validateCvLink(cvUrl)) {
      return; // Stop if link is invalid
    }

    // Allow proceeding if at least one CV input is provided (link, file, or previously uploaded)
    if (isCvLinkValidAndProvided || isCvFileProvided || hasUploadedCv) {
      let finalUploadedCvUrl = uploadedCvUrl; // Start with existing uploaded URL

      if (isCvFileProvided && cvFile) {
        setIsUploading(true);
        try {
          const uploadResponse = await uploadApi.uploadFile(cvFile);
          
          // Check for different response formats that might come from the API
          const responseData = uploadResponse.data || uploadResponse;
          if (
            responseData.Location || // Standard format
            responseData.url || // Alternative property name
            responseData.location // Another possible property name
          ) {
            // Extract URL from whichever format the response uses
            finalUploadedCvUrl = responseData.Location || responseData.url || responseData.location;
            setUploadError(''); // Clear upload error on success
          } else {
            console.error('Missing location in upload response:', uploadResponse);
            setUploadError('CV upload failed. Please try again.');
            setIsUploading(false);
            return;
          }
        } catch (uploadError: any) {
          console.error('CV upload error:', uploadError);
          if (uploadError.statusCode === 413) {
            setUploadError('The file size is too large for the server to process. Please try uploading a smaller file or use the CV link option.');
          } else {
            setUploadError(uploadError.message || 'Failed to upload CV. Please try again.');
          }
          setIsUploading(false);
          return;
        } finally {
          setIsUploading(false);
        }
      }

      const formDataToUpdate: any = {};
      
      if (linkedinUrl) formDataToUpdate.linkedinUrl = linkedinUrl;
      
      // Save both CV link and uploaded file URL if they exist
      if (isCvLinkValidAndProvided) {
        formDataToUpdate.cvUrl = cvUrl;
      }
      if (finalUploadedCvUrl) {
        formDataToUpdate.uploadedCvUrl = finalUploadedCvUrl;
        formDataToUpdate.uploadedCvFileName = cvFileName || formData.uploadedCvFileName || '';
        // Ensure we have at least one CV URL field set
        if (!formDataToUpdate.cvUrl) {
          formDataToUpdate.cvUrl = finalUploadedCvUrl;
        }
      }
      
      updateFormData(formDataToUpdate);
      onNext();
    } else {
      // Neither valid CV link nor CV file provided
      setError('Please provide at least one of the following: a valid CV link or upload a CV file.');
    }
  };
  
  // Valid if at least one CV input is provided (link, file, or previously uploaded)
  const isValidInput = (cvUrl && urlRegex.test(cvUrl)) || !!cvFile || !!uploadedCvUrl;
  
  // Add a function to preview the selected file
  const handlePreviewFile = () => {
    if (cvFile) {
      const fileUrl = URL.createObjectURL(cvFile);
      window.open(fileUrl, '_blank');
      // Optionally, revoke the object URL after some time
      setTimeout(() => URL.revokeObjectURL(fileUrl), 10000);
    } else if (uploadedCvUrl) {
      window.open(uploadedCvUrl, '_blank');
    }
  };
  
  return (
    <WizardLayout
      currentStep={7}
      totalSteps={8}
      title="Add your professional experience highlights"
      titleClassName="font-bold leading-tight px-10 text-3xl md:text-4xl lg:text-5xl"
      nextStepNumber={8}
      nextStepTitle="What's your English proficiency level?"
      nextStepNumber2={9}
      nextStepTitle2="Submit your application to QAENGINEER.IO"
      onPrev={onPrev}
    >
      <div className="pb-4">
        <InfoMessage>
          Upload your CV or provide a CV link (required). LinkedIn profile is optional.
        </InfoMessage>
      
        <div className="space-y-6">
          <div>
            <label htmlFor="linkedin" className="block text-sm font-medium text-purple-400 mb-2">
              LinkedIn (Optional)
            </label>
            <input
              type="url"
              id="linkedin"
              className="w-full rounded-lg border border-gray-600 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-black text-white"
              placeholder="https://linkedin.com/in/yourprofile"
              value={linkedinUrl}
              onChange={(e) => setLinkedinUrl(e.target.value)}
            />
          </div>
          
          <div className="mt-6">
            <div className="flex flex-col space-y-4">
              <div>
                <label htmlFor="cv-link" className="block text-sm font-medium text-purple-400 mb-2">
                  Link to CV <span className="text-red-500">*</span>
                </label>
                <input
                  type="url"
                  id="cv-link"
                  className={`w-full rounded-lg border ${
                    cvLinkError ? 'border-red-500' : 'border-purple-500'
                  } px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-black text-white`}
                  placeholder="https://example.com/your-cv.pdf"
                  value={cvUrl}
                  onChange={(e) => {
                    setCvUrl(e.target.value);
                    validateCvLink(e.target.value);
                    if (error) setError('');
                  }}
                  disabled={isUploading}
                />
                {cvLinkError && (
                  <p className="mt-1 text-sm text-red-500">{cvLinkError}</p>
                )}
              </div>
              
              <div className="flex items-center justify-center">
                <div className="border-t border-gray-700 flex-grow"></div>
                <span className="px-4 text-lg font-medium text-white">or</span>
                <div className="border-t border-gray-700 flex-grow"></div>
              </div>
              
              <div>
                <input
                  type="file"
                  id="cv-upload"
                  ref={fileInputRef}
                  accept=".pdf,.doc,.docx"
                  className="hidden"
                  onChange={handleFileUpload}
                />
                <button
                  type="button"
                  onClick={triggerFileInput}
                  disabled={isUploading}
                  className={`w-full ${
                    uploadError ? 'bg-red-600 hover:bg-red-700' : 'bg-purple-600 hover:bg-purple-700'
                  } text-white font-medium py-3 px-6 rounded-lg flex items-center cursor-pointer justify-center transition-colors`}
                >
                  <svg 
                    xmlns="http://www.w3.org/2000/svg" 
                    width="20" 
                    height="20" 
                    viewBox="0 0 24 24" 
                    fill="none" 
                    stroke="currentColor" 
                    strokeWidth="2" 
                    strokeLinecap="round" 
                    strokeLinejoin="round"
                    className="mr-2"
                  >
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                    <polyline points="17 8 12 3 7 8"></polyline>
                    <line x1="12" y1="3" x2="12" y2="15"></line>
                  </svg>
                  {isUploading ? 'Uploading...' : 'Upload CV'} <span className="text-red-300">*</span>
                </button>
                {uploadError && (
                  <p className="mt-1 text-sm text-red-500">{uploadError}</p>
                )}
                {cvFile && !uploadError && (
                  <div className="border border-gray-500 rounded-lg p-3 bg-black flex flex-col items-center w-28 mt-3 text-green-500 hover:border-purple-500 hover:bg-gray-800 transition-colors cursor-pointer" onClick={handlePreviewFile}>
                    <div className="relative w-6 h-6 flex items-center justify-center">
                      <img src="/file.svg" alt="file icon" className="w-6 h-6" />
                      <button
                        type="button"
                        className="absolute -top-1.5 -right-1.5 p-0 shadow"
                        style={{ lineHeight: 0, background: 'none', border: 'none' }}
                        onClick={e => {
                          e.stopPropagation();
                          setCvFile(null);
                          setCvFileName('');
                          if (fileInputRef.current) fileInputRef.current.value = '';
                        }}
                        aria-label="Remove file"
                      >
                        <img src="/cross.svg" alt="remove" className="w-4 h-4" />
                      </button>
                    </div>
                    <span className="text-sm break-all text-center mt-1 w-18">{cvFile.name}</span>
                  </div>
                )}
                {uploadedCvUrl && !cvFile && (
                  <div className="border border-gray-500 rounded-lg p-3 bg-black flex flex-col items-center w-28 mt-3 text-green-500 hover:border-purple-500 hover:bg-gray-800 transition-colors cursor-pointer" onClick={handlePreviewFile}>
                    <div className="relative w-6 h-6 flex items-center justify-center">
                      <img src="/file.svg" alt="file icon" className="w-6 h-6" />
                      <button
                        type="button"
                        className="absolute -top-2 -right-2 p-0 shadow cursor-pointer"
                        style={{ lineHeight: 0, background: 'none', border: 'none' }}
                        onClick={e => {
                          e.stopPropagation();
                          setUploadedCvUrl('');
                          setCvFileName('');
                          if (fileInputRef.current) fileInputRef.current.value = '';
                        }}
                        aria-label="Remove file"
                      >
                        <img src="/cross.svg" alt="remove" className="w-4 h-4" />
                      </button>
                    </div>
                    <span className="text-sm break-all text-center mt-1 w-18">{cvFileName || formData.uploadedCvFileName || ''}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div className="flex justify-end mt-8 mb-6">
        <NextButton onClick={handleContinue} disabled={!isValidInput} buttonText="Ok, Next →" />
      </div>
    </WizardLayout>
  );
}