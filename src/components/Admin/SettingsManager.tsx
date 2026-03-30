import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';

const SettingsManager: React.FC = () => {
  const { settings, setSettings } = useApp();
  const [localSettings, setLocalSettings] = useState(settings);
  const [showPasswordChange, setShowPasswordChange] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSettings(localSettings);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setLocalSettings({ ...localSettings, logo: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePasswordChange = () => {
    if (newPassword !== confirmPassword) {
      alert('كلمات المرور غير متطابقة');
      return;
    }
    if (newPassword.length < 4) {
      alert('كلمة المرور يجب أن تكون 4 أحرف على الأقل');
      return;
    }
    setLocalSettings({ ...localSettings, adminPassword: newPassword });
    setSettings({ ...localSettings, adminPassword: newPassword });
    setShowPasswordChange(false);
    setNewPassword('');
    setConfirmPassword('');
    alert('تم تغيير كلمة المرور بنجاح');
  };

  const colorPresets = [
    { name: 'بني كلاسيكي', primary: '#8B4513', secondary: '#D2691E' },
    { name: 'أخضر طبيعي', primary: '#2E7D32', secondary: '#4CAF50' },
    { name: 'أزرق عصري', primary: '#1565C0', secondary: '#42A5F5' },
    { name: 'بنفسجي', primary: '#6A1B9A', secondary: '#AB47BC' },
    { name: 'أحمر', primary: '#C62828', secondary: '#EF5350' },
    { name: 'ذهبي', primary: '#F57F17', secondary: '#FFCA28' },
  ];

  return (
    <div className="space-y-6 max-w-2xl">
      <h2 className="text-xl font-bold">الإعدادات العامة</h2>

      {/* Basic Info */}
      <div className="bg-white rounded-xl p-6 shadow-lg space-y-4">
        <h3 className="font-bold flex items-center gap-2">
          <span>📋</span>
          المعلومات الأساسية
        </h3>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            اسم الكافي
          </label>
          <input
            type="text"
            value={localSettings.cafeName}
            onChange={(e) => setLocalSettings({ ...localSettings, cafeName: e.target.value })}
            className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            شعار الكافي
          </label>
          <div className="flex items-center gap-4">
            {localSettings.logo ? (
              <img 
                src={localSettings.logo} 
                alt="Logo" 
                className="w-20 h-20 object-cover rounded-full"
              />
            ) : (
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center text-3xl">
                ☕
              </div>
            )}
            <input
              type="file"
              accept="image/*"
              onChange={handleLogoUpload}
              className="flex-1 p-3 border border-gray-200 rounded-lg"
            />
            {localSettings.logo && (
              <button
                onClick={() => setLocalSettings({ ...localSettings, logo: '' })}
                className="text-red-500"
              >
                🗑️
              </button>
            )}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            رقم الواتساب (مع رمز الدولة)
          </label>
          <input
            type="text"
            value={localSettings.whatsappNumber}
            onChange={(e) => setLocalSettings({ ...localSettings, whatsappNumber: e.target.value })}
            className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500"
            placeholder="218912345678"
            dir="ltr"
          />
          <p className="text-xs text-gray-500 mt-1">مثال: 218912345678 (ليبيا)</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            العملة
          </label>
          <input
            type="text"
            value={localSettings.currency}
            onChange={(e) => setLocalSettings({ ...localSettings, currency: e.target.value })}
            className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500"
          />
        </div>
      </div>

      {/* Status */}
      <div className="bg-white rounded-xl p-6 shadow-lg space-y-4">
        <h3 className="font-bold flex items-center gap-2">
          <span>🏪</span>
          حالة الكافي
        </h3>

        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium">الكافي مفتوح</p>
            <p className="text-sm text-gray-500">عند الإغلاق لن يتمكن العملاء من الطلب</p>
          </div>
          <button
            onClick={() => setLocalSettings({ ...localSettings, isOpen: !localSettings.isOpen })}
            className={`w-14 h-7 rounded-full relative transition-all ${
              localSettings.isOpen ? 'bg-green-500' : 'bg-gray-300'
            }`}
          >
            <span 
              className={`absolute top-1 w-5 h-5 bg-white rounded-full transition-all shadow ${
                localSettings.isOpen ? 'right-1' : 'left-1'
              }`}
            />
          </button>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            رسالة الإغلاق
          </label>
          <textarea
            value={localSettings.closedMessage}
            onChange={(e) => setLocalSettings({ ...localSettings, closedMessage: e.target.value })}
            className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500 resize-none"
            rows={2}
          />
        </div>
      </div>

      {/* Colors */}
      <div className="bg-white rounded-xl p-6 shadow-lg space-y-4">
        <h3 className="font-bold flex items-center gap-2">
          <span>🎨</span>
          الألوان
        </h3>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            ألوان جاهزة
          </label>
          <div className="flex flex-wrap gap-2">
            {colorPresets.map((preset) => (
              <button
                key={preset.name}
                onClick={() => setLocalSettings({ 
                  ...localSettings, 
                  primaryColor: preset.primary,
                  secondaryColor: preset.secondary 
                })}
                className="px-4 py-2 rounded-lg text-white text-sm font-medium"
                style={{ backgroundColor: preset.primary }}
              >
                {preset.name}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              اللون الرئيسي
            </label>
            <div className="flex gap-2">
              <input
                type="color"
                value={localSettings.primaryColor}
                onChange={(e) => setLocalSettings({ ...localSettings, primaryColor: e.target.value })}
                className="w-12 h-12 rounded-lg cursor-pointer"
              />
              <input
                type="text"
                value={localSettings.primaryColor}
                onChange={(e) => setLocalSettings({ ...localSettings, primaryColor: e.target.value })}
                className="flex-1 p-3 border border-gray-200 rounded-lg"
                dir="ltr"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              اللون الثانوي
            </label>
            <div className="flex gap-2">
              <input
                type="color"
                value={localSettings.secondaryColor}
                onChange={(e) => setLocalSettings({ ...localSettings, secondaryColor: e.target.value })}
                className="w-12 h-12 rounded-lg cursor-pointer"
              />
              <input
                type="text"
                value={localSettings.secondaryColor}
                onChange={(e) => setLocalSettings({ ...localSettings, secondaryColor: e.target.value })}
                className="flex-1 p-3 border border-gray-200 rounded-lg"
                dir="ltr"
              />
            </div>
          </div>
        </div>

        {/* Preview */}
        <div 
          className="p-4 rounded-xl text-white text-center"
          style={{ backgroundColor: localSettings.primaryColor }}
        >
          <p className="font-bold">معاينة اللون الرئيسي</p>
        </div>
      </div>

      {/* Password */}
      <div className="bg-white rounded-xl p-6 shadow-lg space-y-4">
        <h3 className="font-bold flex items-center gap-2">
          <span>🔐</span>
          كلمة المرور
        </h3>

        {!showPasswordChange ? (
          <button
            onClick={() => setShowPasswordChange(true)}
            className="px-4 py-2 bg-gray-100 rounded-lg font-medium hover:bg-gray-200"
          >
            تغيير كلمة المرور
          </button>
        ) : (
          <div className="space-y-3">
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="كلمة المرور الجديدة"
              className="w-full p-3 border border-gray-200 rounded-lg"
            />
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="تأكيد كلمة المرور"
              className="w-full p-3 border border-gray-200 rounded-lg"
            />
            <div className="flex gap-2">
              <button
                onClick={handlePasswordChange}
                className="flex-1 py-3 rounded-lg text-white font-medium"
                style={{ backgroundColor: settings.primaryColor }}
              >
                حفظ
              </button>
              <button
                onClick={() => {
                  setShowPasswordChange(false);
                  setNewPassword('');
                  setConfirmPassword('');
                }}
                className="px-6 py-3 bg-gray-200 rounded-lg font-medium"
              >
                إلغاء
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Save Button */}
      <button
        onClick={handleSave}
        className={`w-full py-4 rounded-xl text-white font-bold text-lg transition-all ${
          saved ? 'bg-green-500' : ''
        }`}
        style={{ backgroundColor: saved ? undefined : settings.primaryColor }}
      >
        {saved ? '✓ تم الحفظ' : 'حفظ الإعدادات'}
      </button>
    </div>
  );
};

export default SettingsManager;
