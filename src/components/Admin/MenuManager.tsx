import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { MenuItem } from '../../types';

const MenuManager: React.FC = () => {
  const { menuItems, setMenuItems, categories, settings } = useApp();
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [filterCategory, setFilterCategory] = useState('all');

  const emptyItem: MenuItem = {
    id: '',
    name: '',
    description: '',
    price: 0,
    tablePrice: 0,
    image: '',
    categoryId: categories[0]?.id || '',
    available: true,
  };

  const [formData, setFormData] = useState<MenuItem>(emptyItem);

  const filteredItems = filterCategory === 'all' 
    ? menuItems 
    : menuItems.filter(item => item.categoryId === filterCategory);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (isAdding) {
      const newItem = { ...formData, id: Date.now().toString() };
      setMenuItems([...menuItems, newItem]);
    } else if (editingItem) {
      setMenuItems(menuItems.map(item => 
        item.id === editingItem.id ? formData : item
      ));
    }
    
    resetForm();
  };

  const handleDelete = (id: string) => {
    if (confirm('هل أنت متأكد من حذف هذا العنصر؟')) {
      setMenuItems(menuItems.filter(item => item.id !== id));
    }
  };

  const resetForm = () => {
    setFormData(emptyItem);
    setEditingItem(null);
    setIsAdding(false);
  };

  const startEdit = (item: MenuItem) => {
    setEditingItem(item);
    setFormData(item);
    setIsAdding(false);
  };

  const startAdd = () => {
    setIsAdding(true);
    setEditingItem(null);
    setFormData(emptyItem);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, image: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const toggleAvailability = (id: string) => {
    setMenuItems(menuItems.map(item => 
      item.id === id ? { ...item, available: !item.available } : item
    ));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap gap-4 items-center justify-between">
        <h2 className="text-xl font-bold">إدارة المنيو</h2>
        <button
          onClick={startAdd}
          className="px-4 py-2 rounded-lg text-white font-medium flex items-center gap-2"
          style={{ backgroundColor: settings.primaryColor }}
        >
          <span>➕</span>
          <span>إضافة صنف</span>
        </button>
      </div>

      {/* Filter */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        <button
          onClick={() => setFilterCategory('all')}
          className={`px-4 py-2 rounded-full text-sm whitespace-nowrap ${
            filterCategory === 'all' 
              ? 'bg-amber-500 text-white' 
              : 'bg-gray-200 text-gray-600'
          }`}
        >
          الكل ({menuItems.length})
        </button>
        {categories.map(cat => {
          const count = menuItems.filter(i => i.categoryId === cat.id).length;
          return (
            <button
              key={cat.id}
              onClick={() => setFilterCategory(cat.id)}
              className={`px-4 py-2 rounded-full text-sm whitespace-nowrap ${
                filterCategory === cat.id 
                  ? 'bg-amber-500 text-white' 
                  : 'bg-gray-200 text-gray-600'
              }`}
            >
              {cat.icon} {cat.name} ({count})
            </button>
          );
        })}
      </div>

      {/* Form */}
      {(isAdding || editingItem) && (
        <div className="bg-white rounded-xl p-6 shadow-lg">
          <h3 className="font-bold mb-4">
            {isAdding ? '➕ إضافة صنف جديد' : '✏️ تعديل الصنف'}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  اسم الصنف *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  التصنيف *
                </label>
                <select
                  value={formData.categoryId}
                  onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                  className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500"
                  required
                >
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.icon} {cat.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                الوصف
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500 resize-none"
                rows={2}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  السعر (استلام/توصيل) *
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
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  سعر الطاولة *
                </label>
                <input
                  type="number"
                  value={formData.tablePrice}
                  onChange={(e) => setFormData({ ...formData, tablePrice: Number(e.target.value) })}
                  className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500"
                  min="0"
                  step="0.5"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                صورة الصنف
              </label>
              <div className="flex items-center gap-4">
                {formData.image && (
                  <img 
                    src={formData.image} 
                    alt="Preview" 
                    className="w-20 h-20 object-cover rounded-lg"
                  />
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="flex-1 p-3 border border-gray-200 rounded-lg"
                />
                {formData.image && (
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, image: '' })}
                    className="text-red-500"
                  >
                    🗑️
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="available"
                checked={formData.available}
                onChange={(e) => setFormData({ ...formData, available: e.target.checked })}
                className="w-5 h-5"
              />
              <label htmlFor="available" className="text-sm font-medium text-gray-700">
                متاح للطلب
              </label>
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

      {/* Items List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredItems.map((item) => {
          const category = categories.find(c => c.id === item.categoryId);
          return (
            <div 
              key={item.id} 
              className={`bg-white rounded-xl shadow-md overflow-hidden ${
                !item.available ? 'opacity-60' : ''
              }`}
            >
              <div className="relative h-32 bg-gradient-to-br from-amber-100 to-orange-100 flex items-center justify-center">
                {item.image ? (
                  <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-4xl">☕</span>
                )}
                {!item.available && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                    <span className="text-white font-bold">غير متاح</span>
                  </div>
                )}
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="font-bold">{item.name}</h3>
                    <span className="text-xs text-gray-500">{category?.icon} {category?.name}</span>
                  </div>
                  <button
                    onClick={() => toggleAvailability(item.id)}
                    className={`w-12 h-6 rounded-full relative transition-all ${
                      item.available ? 'bg-green-500' : 'bg-gray-300'
                    }`}
                  >
                    <span 
                      className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${
                        item.available ? 'right-1' : 'left-1'
                      }`}
                    />
                  </button>
                </div>
                <p className="text-sm text-gray-500 line-clamp-1 mb-2">{item.description}</p>
                <div className="flex items-center gap-2 text-sm mb-3">
                  <span className="font-bold" style={{ color: settings.primaryColor }}>
                    {item.price} {settings.currency}
                  </span>
                  {item.tablePrice !== item.price && (
                    <span className="text-gray-400">
                      | طاولة: {item.tablePrice} {settings.currency}
                    </span>
                  )}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => startEdit(item)}
                    className="flex-1 py-2 bg-blue-100 text-blue-600 rounded-lg text-sm font-medium"
                  >
                    ✏️ تعديل
                  </button>
                  <button
                    onClick={() => handleDelete(item.id)}
                    className="flex-1 py-2 bg-red-100 text-red-600 rounded-lg text-sm font-medium"
                  >
                    🗑️ حذف
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredItems.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          <span className="text-4xl block mb-4">📋</span>
          <p>لا توجد أصناف في هذا التصنيف</p>
        </div>
      )}
    </div>
  );
};

export default MenuManager;
