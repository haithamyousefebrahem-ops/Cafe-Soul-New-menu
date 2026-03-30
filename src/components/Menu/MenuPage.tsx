import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import Header from './Header';
import OrderTypeSelector from './OrderTypeSelector';
import CategoryTabs from './CategoryTabs';
import MenuItemCard from './MenuItemCard';
import Cart from './Cart';
import LoginModal from '../Admin/LoginModal';
import AdminPanel from '../Admin/AdminPanel';

const MenuPage: React.FC = () => {
  const { menuItems, categories, cart, settings, isAdmin } = useApp();
  const [activeCategory, setActiveCategory] = useState('all');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredItems = menuItems.filter(item => {
    const matchesCategory = activeCategory === 'all' || item.categoryId === activeCategory;
    const matchesSearch = item.name.includes(searchQuery) || item.description.includes(searchQuery);
    return matchesCategory && matchesSearch && item.available;
  });

  const groupedItems = categories
    .sort((a, b) => a.order - b.order)
    .map(category => ({
      category,
      items: filteredItems.filter(item => item.categoryId === category.id),
    }))
    .filter(group => group.items.length > 0);

  const cartItemsCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleAdminClick = () => {
    if (isAdmin) {
      setIsAdminOpen(true);
    } else {
      setIsLoginOpen(true);
    }
  };

  return (
    <div 
      className="min-h-screen"
      style={{ backgroundColor: settings.backgroundColor }}
    >
      {/* Header */}
      <Header onAdminClick={handleAdminClick} />

      {/* Order Type */}
      <OrderTypeSelector />

      {/* Search */}
      <div className="p-4 bg-white border-b">
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ابحث في المنيو..."
            className="w-full p-3 pr-10 border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent"
          />
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
            🔍
          </span>
        </div>
      </div>

      {/* Categories */}
      <CategoryTabs activeCategory={activeCategory} setActiveCategory={setActiveCategory} />

      {/* Working Hours Info */}
      <div className="px-4 py-2">
        <details className="bg-white rounded-xl shadow-sm">
          <summary className="p-3 cursor-pointer font-medium flex items-center gap-2">
            <span>🕐</span>
            <span>مواعيد العمل</span>
          </summary>
          <div className="p-4 pt-0 grid grid-cols-2 gap-2 text-sm">
            {settings.workingHours.map((day) => (
              <div 
                key={day.day} 
                className={`flex justify-between p-2 rounded-lg ${
                  day.isOpen ? 'bg-green-50' : 'bg-gray-50'
                }`}
              >
                <span className="font-medium">{day.day}</span>
                <span className={day.isOpen ? 'text-green-600' : 'text-gray-400'}>
                  {day.isOpen ? `${day.open} - ${day.close}` : 'مغلق'}
                </span>
              </div>
            ))}
          </div>
        </details>
      </div>

      {/* Menu Items */}
      <div className="p-4">
        {activeCategory === 'all' ? (
          // Grouped by category
          groupedItems.map(({ category, items }) => (
            <div key={category.id} className="mb-8">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2" style={{ color: settings.textColor }}>
                <span>{category.icon}</span>
                <span>{category.name}</span>
                <span className="text-sm font-normal text-gray-400">({items.length})</span>
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {items.map(item => (
                  <MenuItemCard key={item.id} item={item} />
                ))}
              </div>
            </div>
          ))
        ) : (
          // Flat list
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredItems.map(item => (
              <MenuItemCard key={item.id} item={item} />
            ))}
          </div>
        )}

        {filteredItems.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <span className="text-6xl block mb-4">🔍</span>
            <p>لم يتم العثور على نتائج</p>
          </div>
        )}
      </div>

      {/* Floating Cart Button */}
      {cartItemsCount > 0 && settings.isOpen && (
        <button
          onClick={() => setIsCartOpen(true)}
          className="fixed bottom-6 left-1/2 -translate-x-1/2 px-8 py-4 rounded-full text-white font-bold shadow-2xl flex items-center gap-3 hover:scale-105 transition-transform z-40"
          style={{ backgroundColor: settings.primaryColor }}
        >
          <span className="relative">
            🛒
            <span className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 rounded-full text-xs flex items-center justify-center">
              {cartItemsCount}
            </span>
          </span>
          <span>عرض السلة</span>
        </button>
      )}

      {/* Closed Overlay */}
      {!settings.isOpen && (
        <div className="fixed inset-0 bg-black/70 z-30 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-8 text-center max-w-sm">
            <span className="text-6xl block mb-4">🔒</span>
            <h2 className="text-2xl font-bold mb-2">الكافي مغلق</h2>
            <p className="text-gray-500 mb-6">{settings.closedMessage}</p>
            <div className="text-sm text-gray-400">
              <p className="font-medium mb-2">مواعيد العمل:</p>
              {settings.workingHours.filter(d => d.isOpen).slice(0, 3).map(day => (
                <p key={day.day}>{day.day}: {day.open} - {day.close}</p>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Cart */}
      <Cart isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />

      {/* Login Modal */}
      <LoginModal 
        isOpen={isLoginOpen} 
        onClose={() => setIsLoginOpen(false)}
        onSuccess={() => {
          setIsLoginOpen(false);
          setIsAdminOpen(true);
        }}
      />

      {/* Admin Panel */}
      <AdminPanel isOpen={isAdminOpen} onClose={() => setIsAdminOpen(false)} />

      {/* Footer */}
      <footer className="p-6 text-center text-gray-500 text-sm mt-8">
        <p>{settings.cafeName} © {new Date().getFullYear()}</p>
        <p className="mt-1">المنيو الإلكتروني</p>
      </footer>
    </div>
  );
};

export default MenuPage;
