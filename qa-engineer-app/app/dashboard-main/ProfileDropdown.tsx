import React, { useRef, useEffect, useState } from 'react';

export default function ProfileDropdown({
  user,
  open,
  onClose,
  onProfile,
  onSettings,
  onLogout,
  anchorRef,
}: {
  user: { name: string; email: string };
  open: boolean;
  onClose: () => void;
  onProfile: () => void;
  onSettings: () => void;
  onLogout: () => void;
  anchorRef: React.RefObject<HTMLButtonElement>;
}) {
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [dropdownStyle, setDropdownStyle] = useState<React.CSSProperties>({});

  useEffect(() => {
    if (open && anchorRef.current && dropdownRef.current) {
      const rect = anchorRef.current.getBoundingClientRect();
      setDropdownStyle({
        position: 'absolute',
        top: rect.bottom + window.scrollY + 8, // 8px gap
        left: rect.left + window.scrollX,
        width: rect.width,
        zIndex: 50,
      });
    }
  }, [open, anchorRef]);

  useEffect(() => {
    if (!open) return;
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        anchorRef.current &&
        !anchorRef.current.contains(event.target as Node)
      ) {
        onClose();
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [open, onClose, anchorRef]);

  if (!open) return null;
  return (
    <div ref={dropdownRef} style={dropdownStyle} className="bg-gray-900 border border-gray-800 rounded-lg shadow-lg">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-800">
        <div className="font-bold text-lg text-yellow-400">{user.name}</div>
        <div className="text-gray-400 text-sm">{user.email}</div>
      </div>
      {/* Menu */}
      <div className="py-2">
        <button
          className="w-full text-left px-6 py-3 hover:bg-gray-800 text-gray-200"
          onClick={onProfile}
        >
          Your Profile
        </button>
        <button
          className="w-full text-left px-6 py-3 hover:bg-gray-800 text-gray-200"
          onClick={onSettings}
        >
          Settings
        </button>
        <button
          className="w-full text-left px-6 py-3 hover:bg-gray-800 text-red-400 border-t border-gray-800"
          onClick={onLogout}
        >
          Logout
        </button>
      </div>
    </div>
  );
} 