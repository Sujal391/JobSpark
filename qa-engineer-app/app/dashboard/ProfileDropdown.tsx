import React from 'react';

export default function ProfileDropdown({
  user,
  open,
  onClose,
  onProfile,
  onSettings,
  onLogout,
}: {
  user: { name: string; email: string };
  open: boolean;
  onClose: () => void;
  onProfile: () => void;
  onSettings: () => void;
  onLogout: () => void;
}) {
  if (!open) return null;
  return (
    <div className="absolute right-0 mt-3 w-64 bg-gray-900 border border-gray-800 rounded-lg shadow-lg z-50" style={{top: '100%'}} onClick={e => e.stopPropagation()}>
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-800">
        <div className="font-bold text-lg text-yellow-400">{user.name}</div>
        <div className="text-gray-400 text-sm">{user.email}</div>
      </div>
      {/* Menu */}
      <div className="py-2">
        <button
          className="w-full text-left px-6 py-3 hover:bg-gray-800 text-gray-200 cursor-pointer"
          onClick={onProfile}
        >
          Your Profile
        </button>
        <button
          className="w-full text-left px-6 py-3 hover:bg-gray-800 text-gray-200 cursor-pointer"
          onClick={onSettings}
        >
          Settings
        </button>
        <button
          className="w-full text-left px-6 py-3 hover:bg-gray-800 text-red-400 border-t border-gray-800 cursor-pointer"
          onClick={onLogout}
        >
          Logout
        </button>
      </div>
    </div>
  );
} 