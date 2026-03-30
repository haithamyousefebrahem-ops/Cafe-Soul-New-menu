import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const { login, settings } = useApp();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (login(password)) {
      setPassword('');
      setError('');
      onSuccess();
    } else {
      setError('كلمة المرور غير صحيحة');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-sm p-6">
        <div className="text-center mb-6">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center text-3xl"
               style={{ backgroundColor: `${settings.primaryColor}20` }}>
            🔐
          </div>
          <h2 className="text-xl font-bold">تسجيل الدخول</h2>
          <p className="text-gray-500 text-sm mt-1">أدخل كلمة المرور للوصول للوحة التحكم</p>
        </div>

        <form onSubmit={handleSubmit}>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="كلمة المرور"
            className="w-full p-4 border border-gray-200 rounded-xl mb-4 focus:ring-2 focus:ring-amber-500 focus:border-transparent"
            autoFocus
          />
          
          {error && (
            <p className="text-red-500 text-sm mb-4 text-center">{error}</p>
          )}

          <button
            type="submit"
            className="w-full py-4 rounded-xl text-white font-bold hover:opacity-90 transition-all"
            style={{ backgroundColor: settings.primaryColor }}
          >
            دخول
          </button>
          
          <button
            type="button"
            onClick={onClose}
            className="w-full py-3 mt-2 text-gray-500"
          >
            إلغاء
          </button>
        </form>
      </div>
    </div>
  );
};

export default LoginModal;
