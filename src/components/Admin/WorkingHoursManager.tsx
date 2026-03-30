import React from 'react';
import { useApp } from '../../context/AppContext';

const WorkingHoursManager: React.FC = () => {
  const { settings, setSettings } = useApp();

  const updateHours = (index: number, field: 'open' | 'close' | 'isOpen', value: string | boolean) => {
    const newHours = [...settings.workingHours];
    newHours[index] = { ...newHours[index], [field]: value };
    setSettings({ ...settings, workingHours: newHours });
  };

  const copyToAll = (index: number) => {
    const source = settings.workingHours[index];
    const newHours = settings.workingHours.map(h => ({
      ...h,
      open: source.open,
      close: source.close,
      isOpen: source.isOpen,
    }));
    setSettings({ ...settings, workingHours: newHours });
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">مواعيد العمل</h2>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl p-4 shadow-lg flex flex-wrap gap-2">
        <button
          onClick={() => {
            const newHours = settings.workingHours.map(h => ({ ...h, isOpen: true }));
            setSettings({ ...settings, workingHours: newHours });
          }}
          className="px-4 py-2 bg-green-100 text-green-700 rounded-lg text-sm font-medium"
        >
          ✓ فتح كل الأيام
        </button>
        <button
          onClick={() => {
            const newHours = settings.workingHours.map(h => ({ ...h, isOpen: false }));
            setSettings({ ...settings, workingHours: newHours });
          }}
          className="px-4 py-2 bg-red-100 text-red-700 rounded-lg text-sm font-medium"
        >
          ✕ إغلاق كل الأيام
        </button>
      </div>

      {/* Hours List */}
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        {settings.workingHours.map((day, index) => (
          <div 
            key={day.day} 
            className={`p-4 border-b last:border-b-0 ${!day.isOpen ? 'bg-gray-50' : ''}`}
          >
            <div className="flex items-center gap-4">
              {/* Day Name & Toggle */}
              <div className="flex items-center gap-3 min-w-[140px]">
                <button
                  onClick={() => updateHours(index, 'isOpen', !day.isOpen)}
                  className={`w-12 h-6 rounded-full relative transition-all ${
                    day.isOpen ? 'bg-green-500' : 'bg-gray-300'
                  }`}
                >
                  <span 
                    className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all shadow ${
                      day.isOpen ? 'right-1' : 'left-1'
                    }`}
                  />
                </button>
                <span className={`font-bold ${!day.isOpen ? 'text-gray-400' : ''}`}>
                  {day.day}
                </span>
              </div>

              {/* Time Inputs */}
              {day.isOpen ? (
                <div className="flex items-center gap-2 flex-1">
                  <div className="flex items-center gap-2">
                    <label className="text-sm text-gray-500">من</label>
                    <input
                      type="time"
                      value={day.open}
                      onChange={(e) => updateHours(index, 'open', e.target.value)}
                      className="p-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="text-sm text-gray-500">إلى</label>
                    <input
                      type="time"
                      value={day.close}
                      onChange={(e) => updateHours(index, 'close', e.target.value)}
                      className="p-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500"
                    />
                  </div>
                  <button
                    onClick={() => copyToAll(index)}
                    className="p-2 bg-blue-100 text-blue-600 rounded-lg text-sm"
                    title="تطبيق على كل الأيام"
                  >
                    📋
                  </button>
                </div>
              ) : (
                <span className="text-gray-400 text-sm">مغلق</span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Current Status */}
      <div className="bg-white rounded-xl p-6 shadow-lg">
        <h3 className="font-bold mb-4 flex items-center gap-2">
          <span>🏪</span>
          حالة الكافي الآن
        </h3>
        
        <div className="flex items-center justify-between p-4 rounded-xl"
             style={{ backgroundColor: settings.isOpen ? '#DEF7EC' : '#FEE2E2' }}>
          <div className="flex items-center gap-3">
            <span className="text-2xl">{settings.isOpen ? '✅' : '🔴'}</span>
            <div>
              <p className="font-bold">{settings.isOpen ? 'الكافي مفتوح' : 'الكافي مغلق'}</p>
              <p className="text-sm text-gray-600">
                {settings.isOpen 
                  ? 'العملاء يمكنهم الطلب الآن' 
                  : 'العملاء لا يمكنهم الطلب'}
              </p>
            </div>
          </div>
          <button
            onClick={() => setSettings({ ...settings, isOpen: !settings.isOpen })}
            className={`px-4 py-2 rounded-lg text-white font-medium ${
              settings.isOpen ? 'bg-red-500' : 'bg-green-500'
            }`}
          >
            {settings.isOpen ? 'إغلاق الكافي' : 'فتح الكافي'}
          </button>
        </div>
      </div>

      {/* Info */}
      <div className="bg-blue-50 rounded-xl p-4 text-blue-700 text-sm">
        💡 مواعيد العمل تظهر للعملاء كمعلومات فقط. لإيقاف الطلبات يجب إغلاق الكافي يدوياً من زر "إغلاق الكافي" أعلاه.
      </div>
    </div>
  );
};

export default WorkingHoursManager;
