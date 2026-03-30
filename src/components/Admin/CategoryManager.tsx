import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Category } from '../../types';

const CategoryManager: React.FC = () => {
  const { categories, setCategories, menuItems, settings } = useApp();
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [isAdding, setIsAdding] = useState(false);

  const emptyCategory: Category = {
    id: '',
    name: '',
    icon: '📁',
    order: categories.length + 1,
  };

  const [formData, setFormData] = useState<Category>(emptyCategory);

  const icons = ['☕', '🧊', '🍊', '🍰', '🥪', '🍕', '🍔', '🥤', '🍵', '🫖', '🧁', '🍩', '🥐', '🥗', '🍝', '🍜'];

  const sortedCategories = [...categories].sort((a, b) => a.order - b.order);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (isAdding) {
      const newCategory = { ...formData, id: Date.now().toString() };
      setCategories([...categories, newCategory]);
    } else if (editingCategory) {
      setCategories(categories.map(cat => 
        cat.id === editingCategory.id ? formData : cat
      ));
    }
    
    resetForm();
  };

  const handleDelete = (id: string) => {
    const itemsInCategory = menuItems.filter(item => item.categoryId === id).length;
    if (itemsInCategory > 0) {
      alert(`لا يمكن حذف هذا التصنيف لأنه يحتوي على ${itemsInCategory} صنف`);
      return;
    }
    if (confirm('هل أنت متأكد من حذف هذا التصنيف؟')) {
      setCategories(categories.filter(cat => cat.id !== id));
    }
  };

  const resetForm = () => {
    setFormData(emptyCategory);
    setEditingCategory(null);
    setIsAdding(false);
  };

  const startEdit = (category: Category) => {
    setEditingCategory(category);
    setFormData(category);
    setIsAdding(false);
  };

  const startAdd = () => {
    setIsAdding(true);
    setEditingCategory(null);
    setFormData({ ...emptyCategory, order: categories.length + 1 });
  };

  const moveCategory = (id: string, direction: 'up' | 'down') => {
    const sorted = [...categories].sort((a, b) => a.order - b.order);
    const index = sorted.findIndex(c => c.id === id);
    
    if (direction === 'up' && index > 0) {
      const temp = sorted[index].order;
      sorted[index].order = sorted[index - 1].order;
      sorted[index - 1].order = temp;
    } else if (direction === 'down' && index < sorted.length - 1) {
      const temp = sorted[index].order;
      sorted[index].order = sorted[index + 1].order;
      sorted[index + 1].order = temp;
    }
    
    setCategories(sorted);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">إدارة التصنيفات</h2>
        <button
          onClick={startAdd}
          className="px-4 py-2 rounded-lg text-white font-medium flex items-center gap-2"
          style={{ backgroundColor: settings.primaryColor }}
        >
          <span>➕</span>
          <span>إضافة تصنيف</span>
        </button>
      </div>

      {/* Form */}
      {(isAdding || editingCategory) && (
        <div className="bg-white rounded-xl p-6 shadow-lg">
          <h3 className="font-bold mb-4">
            {isAdding ? '➕ إضافة تصنيف جديد' : '✏️ تعديل التصنيف'}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                اسم التصنيف *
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
              <label className="block text-sm font-medium text-gray-700 mb-2">
                الأيقونة
              </label>
              <div className="flex flex-wrap gap-2">
                {icons.map((icon) => (
                  <button
                    key={icon}
                    type="button"
                    onClick={() => setFormData({ ...formData, icon })}
                    className={`w-12 h-12 rounded-lg text-2xl flex items-center justify-center transition-all ${
                      formData.icon === icon 
                        ? 'ring-2 ring-amber-500 bg-amber-50' 
                        : 'bg-gray-100 hover:bg-gray-200'
                    }`}
                  >
                    {icon}
                  </button>
                ))}
              </div>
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

      {/* Categories List */}
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        {sortedCategories.map((category, index) => {
          const itemCount = menuItems.filter(i => i.categoryId === category.id).length;
          return (
            <div 
              key={category.id} 
              className="flex items-center gap-4 p-4 border-b last:border-b-0 hover:bg-gray-50"
            >
              <div className="flex flex-col gap-1">
                <button
                  onClick={() => moveCategory(category.id, 'up')}
                  disabled={index === 0}
                  className="text-gray-400 hover:text-gray-600 disabled:opacity-30"
                >
                  ▲
                </button>
                <button
                  onClick={() => moveCategory(category.id, 'down')}
                  disabled={index === sortedCategories.length - 1}
                  className="text-gray-400 hover:text-gray-600 disabled:opacity-30"
                >
                  ▼
                </button>
              </div>
              
              <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center text-2xl">
                {category.icon}
              </div>
              
              <div className="flex-1">
                <h3 className="font-bold">{category.name}</h3>
                <p className="text-sm text-gray-500">{itemCount} صنف</p>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => startEdit(category)}
                  className="p-2 bg-blue-100 text-blue-600 rounded-lg"
                >
                  ✏️
                </button>
                <button
                  onClick={() => handleDelete(category.id)}
                  className="p-2 bg-red-100 text-red-600 rounded-lg"
                  disabled={itemCount > 0}
                  title={itemCount > 0 ? 'لا يمكن حذف تصنيف يحتوي على أصناف' : ''}
                >
                  🗑️
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {categories.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          <span className="text-4xl block mb-4">📁</span>
          <p>لا توجد تصنيفات</p>
        </div>
      )}
    </div>
  );
};

export default CategoryManager;
