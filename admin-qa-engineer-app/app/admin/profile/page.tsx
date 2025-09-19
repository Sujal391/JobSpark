'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { fetchUserProfile, UserProfile } from '../../lib/dataManager';
import Cookies from 'js-cookie';

export default function ProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  
  // Form fields
  const [editedFirstName, setEditedFirstName] = useState('');
  const [editedLastName, setEditedLastName] = useState('');
  const [editedEmail, setEditedEmail] = useState('');
  const [editedImageDescription, setEditedImageDescription] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  // Load user profile data
  useEffect(() => {
    async function loadUserProfile() {
      setLoading(true);
      
      try {
        // First try to get the latest profile data from the API
        const freshProfileData = await fetchUserProfile();
        
        if (freshProfileData) {
          setProfile(freshProfileData);
          initializeFormFields(freshProfileData);
          setLoading(false);
          return;
        }
        
        // If API call fails, fallback to localStorage
        const storedUserData = localStorage.getItem('userData');
        if (storedUserData) {
          try {
            const userData = JSON.parse(storedUserData);
            setProfile(userData);
            initializeFormFields(userData);
            setLoading(false);
          } catch (error) {
            console.error('Failed to parse user data:', error);
            setLoading(false);
          }
        } else {
          // No stored user data, check if we have a token
          const authToken = Cookies.get('authToken');
          if (!authToken) {
            router.push('/');
            return;
          }
          setLoading(false);
        }
      } catch (error) {
        console.error('Error loading profile:', error);
        setLoading(false);
      }
    }
    
    loadUserProfile();
  }, [router]);

  const initializeFormFields = (userData: UserProfile) => {
    setEditedFirstName(userData.firstName || '');
    setEditedLastName(userData.lastName || '');
    setEditedEmail(userData.email || '');
    setEditedImageDescription(userData.image?.description || '');
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      
      // Create preview URL for the image
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdating(true);
    setError('');
    setSuccessMessage('');

    try {
      const authToken = Cookies.get('authToken');
      if (!authToken) {
        router.push('/');
        return;
      }

      // Create request payload as JSON instead of FormData
      const requestData = {
        firstName: editedFirstName,
        lastName: editedLastName
      };
      
      // Note: If image upload is required, we would need a separate API call for that
      // as JSON doesn't support file uploads directly

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/admin/auth/profile`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${authToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestData),
      });

      if (response.ok) {
        // Show success message first
        setSuccessMessage('Profile updated successfully');
        
        // Get updated profile from the response
        try {
          const updatedProfile = await response.json();
          
          // Create a merged profile with submitted values and response data
          const mergedProfile = {
            ...profile,
            ...updatedProfile,
            // Ensure the edited values are used
            firstName: updatedProfile.firstName || editedFirstName,
            lastName: updatedProfile.lastName || editedLastName
          };
          
          // Remove any legacy fname/lname fields if they exist
          if ('fname' in mergedProfile) delete mergedProfile.fname;
          if ('lname' in mergedProfile) delete mergedProfile.lname;
          
          // Update the UI state
          setProfile(mergedProfile);
          
          // Update localStorage
          localStorage.setItem('userData', JSON.stringify(mergedProfile));
          
          // Make sure form fields are updated with the merged data
          setEditedFirstName(mergedProfile.firstName || '');
          setEditedLastName(mergedProfile.lastName || '');
          setEditedEmail(mergedProfile.email || '');
          setEditedImageDescription(mergedProfile.image?.description || '');
        } catch (parseError) {
          console.error('Error parsing profile response:', parseError);
          
          // If we can't parse the response, at least update the UI with submitted values
          if (profile) {
            const fallbackProfile = {
              ...profile,
              firstName: editedFirstName,
              lastName: editedLastName
            };
            
            // Remove any legacy fname/lname fields
            if ('fname' in fallbackProfile) delete fallbackProfile.fname;
            if ('lname' in fallbackProfile) delete fallbackProfile.lname;
            
            setProfile(fallbackProfile);
            localStorage.setItem('userData', JSON.stringify(fallbackProfile));
          }
        }
        
        // Reset edit mode
        setIsEditing(false);
        setImagePreview(null);
        setImageFile(null);
      } else {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to update profile');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      setError(error instanceof Error ? error.message : 'Failed to update profile');
    } finally {
      setUpdating(false);
    }
  };

  // Function to refresh profile data from the API
  const handleRefreshProfile = async () => {
    setRefreshing(true);
    setError('');
    
    try {
      const freshProfileData = await fetchUserProfile();
      
      if (freshProfileData) {
        setProfile(freshProfileData);
        initializeFormFields(freshProfileData);
        setSuccessMessage('Profile data refreshed successfully');
      } else {
        setError('Failed to refresh profile data');
      }
    } catch (error) {
      console.error('Error refreshing profile:', error);
      setError(error instanceof Error ? error.message : 'Failed to refresh profile data');
    } finally {
      setRefreshing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-yellow-400"></div>
      </div>
    );
  }

  return (
    <div className="bg-gray-900 rounded-lg shadow-md overflow-hidden">
      <div className="px-6 py-5 border-b border-gray-700">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold text-white">Your Profile</h2>
        </div>
      </div>

      <div className="p-6">
        {error && (
          <div className="mb-4 bg-red-900/30 border border-red-500 text-red-400 px-4 py-3 rounded">
            {error}
          </div>
        )}

        {successMessage && (
          <div className="mb-4 bg-green-900/30 border border-green-500 text-green-400 px-4 py-3 rounded">
            {successMessage}
          </div>
        )}

        <div className="flex flex-col md:flex-row items-start mb-8">
          <div className="h-20 w-20 rounded-full bg-gray-700 flex items-center justify-center text-white overflow-hidden mr-6 border-2 border-yellow-500 mb-4 md:mb-0">
            {(imagePreview || profile?.image) ? (
              <img
                className="h-20 w-20 object-cover"
                src={imagePreview || (profile?.image && profile.image.key && profile.image.key !== 'string' ? `${process.env.NEXT_PUBLIC_API_URL}/images/${profile.image.key}` : '/default-profile.png')}
                alt="Profile"
              />
            ) : (
              <span className="text-4xl font-medium">
                {profile?.firstName ? profile.firstName.charAt(0).toUpperCase() : 'A'}
              </span>
            )}
          </div>
          
          <div className="flex-1">
            {isEditing ? (
              <form onSubmit={handleUpdateProfile}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label htmlFor="firstName" className="block text-sm font-medium text-gray-300 mb-1">
                      First Name
                    </label>
                    <input
                      id="firstName"
                      type="text"
                      value={editedFirstName}
                      onChange={(e) => setEditedFirstName(e.target.value)}
                      className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
                      required
                    />
                  </div>
                  
                  <div>
                    <label htmlFor="lastName" className="block text-sm font-medium text-gray-300 mb-1">
                      Last Name
                    </label>
                    <input
                      id="lastName"
                      type="text"
                      value={editedLastName}
                      onChange={(e) => setEditedLastName(e.target.value)}
                      className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
                      required
                    />
                  </div>
                </div>
                
                <div className="mb-4">
                  <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-1">
                    Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    value={editedEmail}
                    className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
                    disabled
                  />
                  <p className="text-xs text-gray-400 mt-1">Email cannot be changed</p>
                </div>
                
                <div className="mb-4">
                  <label htmlFor="image" className="block text-sm font-medium text-gray-300 mb-1">
                    Profile Image
                  </label>
                  <input
                    id="image"
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
                  />
                  <p className="text-xs text-gray-400 mt-1">Upload a new profile image (optional)</p>
                </div>

                {(imagePreview || imageFile) && (
                  <div className="mb-4">
                    <label htmlFor="imageDescription" className="block text-sm font-medium text-gray-300 mb-1">
                      Image Description
                    </label>
                    <input
                      id="imageDescription"
                      type="text"
                      value={editedImageDescription}
                      onChange={(e) => setEditedImageDescription(e.target.value)}
                      placeholder="Brief description of your profile image"
                      className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
                    />
                  </div>
                )}
                
                <div className="flex space-x-3">
                  <button
                    type="submit"
                    disabled={updating}
                    className="px-4 py-2 bg-yellow-600 hover:bg-yellow-700 text-white rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-400 flex items-center"
                  >
                    {updating ? (
                      <>
                        <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full mr-2"></div>
                        Saving...
                      </>
                    ) : (
                      'Save Changes'
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditing(false);
                      if (profile) {
                        initializeFormFields(profile);
                      }
                      setImagePreview(null);
                      setImageFile(null);
                    }}
                    className="px-4 py-2 bg-gray-600 hover:bg-gray-500 text-white rounded-md focus:outline-none focus:ring-2 focus:ring-gray-400"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <>
                <h3 className="text-xl font-bold text-white mb-1">
                  {profile?.firstName} {profile?.lastName}
                </h3>
                <p className="text-gray-400">{profile?.email || 'admin@example.com'}</p>
                {profile?.role && (
                  <span className="inline-block mt-2 px-2 py-1 text-xs font-semibold rounded bg-yellow-800 text-yellow-200">
                    {profile.role}
                  </span>
                )}
                <div className="mt-4">
                  <button
                    onClick={() => setIsEditing(true)}
                    className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-md focus:outline-none focus:ring-2 focus:ring-gray-400 mr-2"
                  >
                    Edit Profile
                  </button>
                  <Link 
                    href="/admin/change-password" 
                    className="px-4 py-2 bg-yellow-600 hover:bg-yellow-700 text-white rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-400"
                  >
                    Change Password
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Additional profile information */}
        <div className="mt-6 border-t border-gray-700 pt-6">
          <h3 className="text-lg font-semibold text-white mb-4">Account Information</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-gray-800 rounded-lg p-4">
              <p className="text-sm text-gray-400">Email</p>
              <p className="text-white">{profile?.email || 'admin@example.com'}</p>
            </div>
            <div className="bg-gray-800 rounded-lg p-4">
              <p className="text-sm text-gray-400">Status</p>
              <p className="text-white">{profile?.status || 'N/A'}</p>
            </div>
            <div className="bg-gray-800 rounded-lg p-4">
              <p className="text-sm text-gray-400">Last Login</p>
              <p className="text-white">
                {profile?.lastLogin ? new Date(profile.lastLogin).toLocaleString() : 'N/A'}
              </p>
            </div>
            {profile?.phoneNumber && (
              <div className="bg-gray-800 rounded-lg p-4">
                <p className="text-sm text-gray-400">Phone Number</p>
                <p className="text-white">{profile.phoneNumber}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
} 