import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import MenuManager from './MenuManager';
import CategoryManager from './CategoryManager';
import SettingsManager from './SettingsManager';
import DeliveryManager from './DeliveryManager';
import WorkingHoursManager from './WorkingHoursManager';
import SyncManager from './SyncManager';

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

type TabType = 'menu' | 'categories' | 'delivery' | 'hours' | 'settings' | 'sync';

const AdminPanel: React.FC<AdminPanelProps> = ({ isOpen, onClose }) => {
  const { settings, logout } = useApp();
  const [activeTab, setActiveTab] = useState<TabType>('menu');

  const tabs: { id: TabType; label: string; icon: string }[] = [
    { id: 'menu', label: 'المنيو', icon: '📋' },
    { id: 'categories', label: 'الأصناف', icon: '📁' },
    { id: 'delivery', label: 'التوصيل', icon: '🚗' },
    { id: 'hours', label: 'المواعيد', icon: '🕐' },
    { id: 'settings', label: 'الإعدادات', icon: '⚙️' },
    { id: 'sync', label: 'المزامنة', icon: '🔄' },
  ];

  const handleLogout = () => {
    logout();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-gray-100 z-50 overflow-hidden flex flex-col">
      {/* Header */}
      <header 
        className="p-4 text-white flex items-center justify-between shadow-lg"
        style={{ backgroundColor: settings.primaryColor }}
      >
        <div className="flex items-center gap-3">
          <button
            onClick={onClose}
            className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center"
          >
            ✕
          </button>
          <div>
            <h1 className="font-bold text-lg">لوحة التحكم</h1>
            <p className="text-white/70 text-sm">{settings.cafeName}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="px-4 py-2 bg-white/20 rounded-lg text-sm hover:bg-white/30 transition-all"
        >
          تسجيل خروج
        </button>
      </header>

      {/* Tabs */}
      <div className="bg-white shadow-sm overflow-x-auto">
        <div className="flex min-w-max">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 min-w-[100px] py-4 px-4 text-center font-medium transition-all border-b-2 ${
                activeTab === tab.id
                  ? 'border-current'
                  : 'border-transparent text-gray-500'
              }`}
              style={{
                color: activeTab === tab.id ? settings.primaryColor : undefined,
              }}
            >
              <span className="text-xl block mb-1">{tab.icon}</span>
              <span className="text-sm">{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {activeTab === 'menu' && <MenuManager />}
        {activeTab === 'categories' && <CategoryManager />}
        {activeTab === 'delivery' && <DeliveryManager />}
        {activeTab === 'hours' && <WorkingHoursManager />}
        {activeTab === 'settings' && <SettingsManager />}
        {activeTab === 'sync' && <SyncManager />}
      </div>
    </div>
  );
};

export default AdminPanel;
