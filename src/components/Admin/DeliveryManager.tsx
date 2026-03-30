import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { DeliveryZone } from '../../types';

const DeliveryManager: React.FC = () => {
  const { settings, setSettings } = useApp();
  const [editingZone, setEditingZone] = useState<DeliveryZone | null>(null);
  const [isAdding, setIsAdding] = useState(false);

  const emptyZone: DeliveryZone = {
    id: '',
    name: '',
    price: 0,
  };

  const [formData, setFormData] = useState<DeliveryZone>(emptyZone);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (isAdding) {
      const newZone = { ...formData, id: Date.now().toString() };
      setSettings({
        ...settings,
        deliveryZones: [...settings.deliveryZones, newZone],
      });
    } else if (editingZone) {
      setSettings({
        ...settings,
        deliveryZones: settings.deliveryZones.map(zone => 
          zone.id === editingZone.id ? formData : zone
        ),
      });
    }
    
    resetForm();
  };

  const handleDelete = (id: string) => {
    if (confirm('هل أنت متأكد من حذف هذه المنطقة؟')) {
      setSettings({
        ...settings,
        deliveryZones: settings.deliveryZones.filter(zone => zone.id !== id),
      });
    }
  };

  const resetForm = () => {
    setFormData(emptyZone);
    setEditingZone(null);
    setIsAdding(false);
  };

  const startEdit = (zone: DeliveryZone) => {
    setEditingZone(zone);
    setFormData(zone);
    setIsAdding(false);
  };

  const startAdd = () => {
    setIsAdding(true);
    setEditingZone(null);
    setFormData(emptyZone);
  };

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">إدارة مناطق التوصيل</h2>
        <button
          onClick={startAdd}
          className="px-4 py-2 rounded-lg text-white font-medium flex items-center gap-2"
          style={{ backgroundColor: settings.primaryColor }}
        >
          <span>➕</span>
          <span>إضافة منطقة</span>
        </button>
      </div>

      {/* Form */}
      {(isAdding || editingZone) && (
        <div className="bg-white rounded-xl p-6 shadow-lg">
          <h3 className="font-bold mb-4">
            {isAdding ? '➕ إضافة منطقة جديدة' : '✏️ تعديل المنطقة'}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                اسم المنطقة *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500"
                placeholder="مثال: وسط المدينة"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                سعر التوصيل ({settings.currency}) *
              </label>
              <input
                type="number"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500"
                min="0"
                step="0.5"
                required
              />
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                className="flex-1 py-3 rounded-lg text-white font-medium"
                style={{ backgroundColor: settings.primaryColor }}
              >
                {isAdding ? 'إضافة' : 'حفظ التعديلات'}
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="px-6 py-3 bg-gray-200 rounded-lg font-medium"
              >
                إلغاء
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Zones List */}
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        {settings.deliveryZones.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <span className="text-4xl block mb-4">🚗</span>
            <p>لا توجد مناطق توصيل</p>
          </div>
        ) : (
          settings.deliveryZones.map((zone) => (
            <div 
              key={zone.id} 
              className="flex items-center gap-4 p-4 border-b last:border-b-0 hover:bg-gray-50"
            >
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center text-2xl">
                🚗
              </div>
              
              <div className="flex-1">
                <h3 className="font-bold">{zone.name}</h3>
                <p className="text-sm" style={{ color: settings.primaryColor }}>
                  {zone.price} {settings.currency}
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => startEdit(zone)}
                  className="p-2 bg-blue-100 text-blue-600 rounded-lg"
                >
                  ✏️
                </button>
                <button
                  onClick={() => handleDelete(zone.id)}
                  className="p-2 bg-red-100 text-red-600 rounded-lg"
                >
                  🗑️
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Info */}
      <div className="bg-blue-50 rounded-xl p-4 text-blue-700 text-sm">
        💡 يمكنك إضافة عدة مناطق توصيل بأسعار مختلفة. عند الطلب سيختار العميل منطقته وسيتم إضافة سعر التوصيل تلقائياً.
      </div>
    </div>
  );
};

export default DeliveryManager;
