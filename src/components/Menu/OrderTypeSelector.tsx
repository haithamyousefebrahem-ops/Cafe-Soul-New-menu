import React from 'react';
import { useApp } from '../../context/AppContext';
import { OrderType } from '../../types';

const OrderTypeSelector: React.FC = () => {
  const { orderType, setOrderType, settings, selectedDeliveryZone, setSelectedDeliveryZone } = useApp();

  const orderTypes: { type: OrderType; label: string; icon: string; description: string }[] = [
    { type: 'pickup', label: 'استلام', icon: '🏪', description: 'استلم طلبك من الكافي' },
    { type: 'delivery', label: 'توصيل', icon: '🛵', description: 'توصيل لباب البيت' },
    { type: 'dine-in', label: 'على الطاولة', icon: '🪑', description: 'تناول في الكافي' },
  ];

  return (
    <div className="p-4 bg-white border-b">
      <h3 className="font-bold mb-3 text-gray-700">اختر طريقة الطلب</h3>
      <div className="flex gap-2 mb-4">
        {orderTypes.map(({ type, label, icon }) => (
          <button
            key={type}
            onClick={() => {
              setOrderType(type);
              if (type !== 'delivery') setSelectedDeliveryZone('');
            }}
            className={`flex-1 py-3 px-2 rounded-xl text-sm font-medium transition-all flex flex-col items-center gap-1 ${
              orderType === type
                ? 'text-white shadow-lg'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
            style={{
              backgroundColor: orderType === type ? settings.primaryColor : undefined,
            }}
          >
            <span className="text-xl">{icon}</span>
            <span>{label}</span>
          </button>
        ))}
      </div>

      {orderType === 'delivery' && (
        <div className="mt-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            اختر منطقة التوصيل
          </label>
          <select
            value={selectedDeliveryZone}
            onChange={(e) => setSelectedDeliveryZone(e.target.value)}
            className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent"
          >
            <option value="">اختر المنطقة</option>
            {settings.deliveryZones.map((zone) => (
              <option key={zone.id} value={zone.id}>
                {zone.name} - {zone.price} {settings.currency}
              </option>
            ))}
          </select>
        </div>
      )}

      {orderType === 'dine-in' && (
        <div className="mt-2 p-3 bg-amber-50 rounded-xl text-sm text-amber-700">
          💡 أسعار الطاولة قد تختلف عن أسعار الاستلام والتوصيل
        </div>
      )}
    </div>
  );
};

export default OrderTypeSelector;
