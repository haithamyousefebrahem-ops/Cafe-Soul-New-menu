import React, { useState } from 'react';
import { MenuItem } from '../../types';
import { useApp } from '../../context/AppContext';

interface MenuItemCardProps {
  item: MenuItem;
}

const MenuItemCard: React.FC<MenuItemCardProps> = ({ item }) => {
  const { addToCart, getItemPrice, settings, orderType } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');

  const price = getItemPrice(item);

  const handleAddToCart = () => {
    addToCart(item, quantity, notes);
    setShowModal(false);
    setQuantity(1);
    setNotes('');
  };

  if (!item.available) return null;

  return (
    <>
      <div 
        onClick={() => setShowModal(true)}
        className="bg-white rounded-xl shadow-md overflow-hidden cursor-pointer hover:shadow-lg transition-all transform hover:-translate-y-1"
      >
        <div className="relative h-40 bg-gradient-to-br from-amber-100 to-orange-100 flex items-center justify-center">
          {item.image ? (
            <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
          ) : (
            <span className="text-6xl">☕</span>
          )}
          {orderType === 'dine-in' && item.tablePrice > item.price && (
            <span className="absolute top-2 right-2 bg-amber-500 text-white text-xs px-2 py-1 rounded-full">
              سعر الطاولة
            </span>
          )}
        </div>
        <div className="p-4">
          <h3 className="font-bold text-lg mb-1" style={{ color: settings.textColor }}>
            {item.name}
          </h3>
          <p className="text-gray-500 text-sm mb-3 line-clamp-2">{item.description}</p>
          <div className="flex items-center justify-between">
            <span 
              className="font-bold text-lg"
              style={{ color: settings.primaryColor }}
            >
              {price} {settings.currency}
            </span>
            <button
              className="w-10 h-10 rounded-full text-white flex items-center justify-center text-xl font-bold shadow-lg hover:scale-110 transition-transform"
              style={{ backgroundColor: settings.primaryColor }}
              onClick={(e) => {
                e.stopPropagation();
                addToCart(item, 1, '');
              }}
            >
              +
            </button>
          </div>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-4">
          <div className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="relative h-56 bg-gradient-to-br from-amber-100 to-orange-100 flex items-center justify-center">
              {item.image ? (
                <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
              ) : (
                <span className="text-8xl">☕</span>
              )}
              <button
                onClick={() => setShowModal(false)}
                className="absolute top-4 left-4 w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-lg"
              >
                ✕
              </button>
            </div>
            <div className="p-6">
              <h2 className="text-2xl font-bold mb-2" style={{ color: settings.textColor }}>
                {item.name}
              </h2>
              <p className="text-gray-500 mb-4">{item.description}</p>
              
              <div className="mb-6">
                <span className="text-2xl font-bold" style={{ color: settings.primaryColor }}>
                  {price} {settings.currency}
                </span>
                {orderType === 'dine-in' && item.tablePrice > item.price && (
                  <span className="text-sm text-gray-400 mr-2 line-through">
                    {item.price} {settings.currency}
                  </span>
                )}
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  ملاحظات خاصة
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="مثال: بدون سكر، حليب إضافي..."
                  className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent resize-none"
                  rows={2}
                />
              </div>

              <div className="flex items-center justify-between mb-6">
                <span className="font-medium">الكمية</span>
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-xl font-bold hover:bg-gray-200"
                  >
                    -
                  </button>
                  <span className="text-xl font-bold w-8 text-center">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="w-10 h-10 rounded-full text-white flex items-center justify-center text-xl font-bold"
                    style={{ backgroundColor: settings.primaryColor }}
                  >
                    +
                  </button>
                </div>
              </div>

              <button
                onClick={handleAddToCart}
                className="w-full py-4 rounded-xl text-white font-bold text-lg transition-all hover:opacity-90"
                style={{ backgroundColor: settings.primaryColor }}
              >
                إضافة للسلة - {price * quantity} {settings.currency}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default MenuItemCard;
