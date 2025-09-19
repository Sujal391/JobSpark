import React, { useRef, useEffect } from 'react';
import Image from 'next/image';
import ProfileDropdown from '../dashboard/ProfileDropdown';

const TABS = [
  { label: 'Dashboard', href: '/dashboard-main' },
  { label: 'Job Application Center', href: '/dashboard-main/job-applications' },
  { label: 'Application Tracker', href: '/dashboard-main/tracker' },
];

export default function NavBar({
  user,
  onLogout,
  onProfileClick,
  selectedTab,
  dropdownOpen,
  onDropdownClose,
  onProfile,
  onSettings
}: {
  user: { name: string; email: string };
  onLogout: () => void;
  onProfileClick: () => void;
  selectedTab: string;
  dropdownOpen: boolean;
  onDropdownClose: () => void;
  onProfile: () => void;
  onSettings: () => void;
}) {
  const profileBtnRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!dropdownOpen) return;
    function handleClickOutside(event: MouseEvent) {
      if (
        profileBtnRef.current &&
        !profileBtnRef.current.contains(event.target as Node) &&
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        onDropdownClose();
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [dropdownOpen, onDropdownClose]);

  return (
    <header className="bg-gray-900 border-b border-gray-800 w-full">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
        {/* Left: Logo Text */}
        <div className="flex items-center">
          <span className="text-yellow-400 text-2xl font-bold">QAENGINEER.IO</span>
        </div>
        {/* Center: Tabs */}
        <nav className="flex space-x-8">
          {TABS.map(tab => (
            <a
              key={tab.label}
              href={tab.href}
              className={`text-lg font-medium px-2 py-1 rounded-md transition-colors duration-150 ${selectedTab === tab.label ? 'text-yellow-400' : 'text-gray-300 hover:text-yellow-300'}`}
            >
              {tab.label}
            </a>
          ))}
        </nav>
        {/* Right: Profile */}
        <div className="flex items-center space-x-4 relative">
          <div className="relative">
            <button
              ref={profileBtnRef}
              className="flex items-center space-x-2 focus:outline-none cursor-pointer"
              onClick={onProfileClick}
              aria-label="Open profile menu"
              type="button"
            >
              <span className="inline-block w-8 h-8 rounded-full overflow-hidden bg-gray-700">
                <Image src="/default-profile.png" alt="Profile" width={32} height={32} />
              </span>
              <span className="text-gray-200 font-semibold">{user.name}</span>
            </button>
            {dropdownOpen && (
              <div ref={dropdownRef}>
                <ProfileDropdown
                  user={user}
                  open={dropdownOpen}
                  onClose={onDropdownClose}
                  onProfile={onProfile}
                  onSettings={onSettings}
                  onLogout={onLogout}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
} 