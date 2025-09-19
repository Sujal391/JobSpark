"use client";
import { useState } from 'react';
import UsersPage from '../users/page';
import PermissionsPage from '../permissions/page';
import PaymentMethodsPage from './Payment';

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<'users' | 'permissions' | 'payment'>('users');

  return (
    <div className="p-6 bg-gray-900 min-h-screen">
      <h1 className="text-2xl font-bold text-white mb-4">Settings</h1>
      <div className="flex space-x-4 mb-6">
        <button
          className={`px-4 py-2 rounded-t font-medium focus:outline-none cursor-pointer ${activeTab === 'users' ? 'bg-gray-800 text-white border-b-2 border-blue-500' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
          onClick={() => setActiveTab('users')}
        >
          Users
        </button>
        <button
          className={`px-4 py-2 rounded-t font-medium focus:outline-none cursor-pointer ${activeTab === 'permissions' ? 'bg-gray-800 text-white border-b-2 border-blue-500' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
          onClick={() => setActiveTab('permissions')}
        >
          Permissions
        </button>
        <button
          className={`px-4 py-2 rounded-t font-medium focus:outline-none cursor-pointer ${activeTab === 'payment' ? 'bg-gray-800 text-white border-b-2 border-blue-500' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
          onClick={() => setActiveTab('payment')}
        >
          Payment
        </button>
      </div>
      <div>
        {activeTab === 'users' && <UsersPage />}
        {activeTab === 'permissions' && <PermissionsPage />}
        {activeTab === 'payment' && <PaymentMethodsPage />}
      </div>
    </div>
  );
} 