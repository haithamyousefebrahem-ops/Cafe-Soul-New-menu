import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';

interface CartProps {
  isOpen: boolean;
  onClose: () => void;
}

const Cart: React.FC<CartProps> = ({ isOpen, onClose }) => {
  const { 
    cart, 
    removeFromCart, 
    updateCartQuantity, 
    clearCart, 
    settings, 
    getItemPrice, 
    getCartTotal, 
    getDeliveryPrice,
    orderType,
    selectedDeliveryZone 
  } = useApp();
  
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [customerNotes, setCustomerNotes] = useState('');

  const orderTypeLabels = {
    'pickup': 'استلام من الكافي',
    'delivery': 'توصيل',
    'dine-in': 'على الطاولة'
  };

  const sendToWhatsApp = () => {
    if (cart.length === 0) return;
    
    if (orderType === 'delivery' && !selectedDeliveryZone) {
      alert('الرجاء اختيار منطقة التوصيل');
      return;
    }

    if (!customerName || !customerPhone) {
      alert('الرجاء إدخال الاسم ورقم الهاتف');
      return;
    }

    if (orderType === 'delivery' && !customerAddress) {
      alert('الرجاء إدخال عنوان التوصيل');
      return;
    }

    const deliveryZone = settings.deliveryZones.find(z => z.id === selectedDeliveryZone);
    
    let message = `🛒 *طلب جديد من ${settings.cafeName}*\n\n`;
    message += `👤 *الاسم:* ${customerName}\n`;
    message += `📱 *الهاتف:* ${customerPhone}\n`;
    message += `📍 *نوع الطلب:* ${orderTypeLabels[orderType]}\n`;
    
    if (orderType === 'delivery' && deliveryZone) {
      message += `🚗 *منطقة التوصيل:* ${deliveryZone.name}\n`;
      message += `📍 *العنوان:* ${customerAddress}\n`;
    }
    
    message += `\n━━━━━━━━━━━━━━━━\n`;
    message += `*تفاصيل الطلب:*\n\n`;
    
    cart.forEach((item, index) => {
      const price = getItemPrice(item);
      message += `${index + 1}. *${item.name}*\n`;
      message += `   الكمية: ${item.quantity} × ${price} ${settings.currency}\n`;
      message += `   الإجمالي: ${item.quantity * price} ${settings.currency}\n`;
      if (item.notes) {
        message += `   📝 ملاحظات: ${item.notes}\n`;
      }
      message += `\n`;
    });
    
    message += `━━━━━━━━━━━━━━━━\n`;
    
    const itemsTotal = cart.reduce((sum, item) => sum + getItemPrice(item) * item.quantity, 0);
    message += `💰 *إجمالي الأصناف:* ${itemsTotal} ${settings.currency}\n`;
    
    if (orderType === 'delivery' && deliveryZone) {
      message += `🚗 *رسوم التوصيل:* ${deliveryZone.price} ${settings.currency}\n`;
    }
    
    message += `\n🎯 *الإجمالي النهائي:* ${getCartTotal()} ${settings.currency}\n`;
    
    if (customerNotes) {
      message += `\n📝 *ملاحظات عامة:* ${customerNotes}\n`;
    }
    
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${settings.whatsappNumber}?text=${encodedMessage}`;
    
    window.open(whatsappUrl, '_blank');
    clearCart();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center">
      <div className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-lg max-h-[95vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-4 border-b flex items-center justify-between" style={{ backgroundColor: settings.primaryColor }}>
          <h2 className="text-xl font-bold text-white">🛒 سلة الطلبات</h2>
          <button
            onClick={onClose}
            className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center text-white"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4">
          {cart.length === 0 ? (
            <div className="text-center py-12">
              <span className="text-6xl mb-4 block">🛒</span>
              <p className="text-gray-500">السلة فارغة</p>
            </div>
          ) : (
            <>
              {/* Cart Items */}
              <div className="space-y-3 mb-6">
                {cart.map((item) => (
                  <div key={item.id} className="bg-gray-50 rounded-xl p-3">
                    <div className="flex items-center gap-3">
                      <div className="w-16 h-16 bg-gradient-to-br from-amber-100 to-orange-100 rounded-lg flex items-center justify-center">
                        {item.image ? (
                          <img src={item.image} alt={item.name} className="w-full h-full object-cover rounded-lg" />
                        ) : (
                          <span className="text-2xl">☕</span>
                        )}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-bold text-sm">{item.name}</h3>
                        <p className="text-sm" style={{ color: settings.primaryColor }}>
                          {getItemPrice(item)} {settings.currency}
                        </p>
                        {item.notes && (
                          <p className="text-xs text-gray-400 mt-1">📝 {item.notes}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                          className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center"
                        >
                          -
                        </button>
                        <span className="w-6 text-center font-bold">{item.quantity}</span>
                        <button
                          onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                          className="w-8 h-8 rounded-full text-white flex items-center justify-center"
                          style={{ backgroundColor: settings.primaryColor }}
                        >
                          +
                        </button>
                      </div>
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="text-red-500 p-2"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Customer Info */}
              <div className="space-y-3 mb-6">
                <h3 className="font-bold text-gray-700">معلومات الطلب</h3>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="الاسم *"
                  className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-500"
                />
                <input
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="رقم الهاتف *"
                  className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-500"
                  dir="ltr"
                />
                {orderType === 'delivery' && (
                  <textarea
                    value={customerAddress}
                    onChange={(e) => setCustomerAddress(e.target.value)}
                    placeholder="عنوان التوصيل بالتفصيل *"
                    className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-500 resize-none"
                    rows={2}
                  />
                )}
                <textarea
                  value={customerNotes}
                  onChange={(e) => setCustomerNotes(e.target.value)}
                  placeholder="ملاحظات إضافية (اختياري)"
                  className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-500 resize-none"
                  rows={2}
                />
              </div>

              {/* Summary */}
              <div className="bg-gray-50 rounded-xl p-4 space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">إجمالي الأصناف</span>
                  <span className="font-bold">
                    {cart.reduce((sum, item) => sum + getItemPrice(item) * item.quantity, 0)} {settings.currency}
                  </span>
                </div>
                {orderType === 'delivery' && getDeliveryPrice() > 0 && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">رسوم التوصيل</span>
                    <span className="font-bold">{getDeliveryPrice()} {settings.currency}</span>
                  </div>
                )}
                <div className="border-t pt-2 flex justify-between">
                  <span className="font-bold text-lg">الإجمالي</span>
                  <span className="font-bold text-lg" style={{ color: settings.primaryColor }}>
                    {getCartTotal()} {settings.currency}
                  </span>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="p-4 border-t bg-white">
            <button
              onClick={sendToWhatsApp}
              className="w-full py-4 rounded-xl text-white font-bold text-lg flex items-center justify-center gap-2 hover:opacity-90 transition-all"
              style={{ backgroundColor: '#25D366' }}
            >
              <span>📱</span>
              <span>إرسال الطلب عبر واتساب</span>
            </button>
            <button
              onClick={clearCart}
              className="w-full py-3 mt-2 text-red-500 font-medium"
            >
              إفراغ السلة
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;
