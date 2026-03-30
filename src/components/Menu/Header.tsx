import React from 'react';
import { useApp } from '../../context/AppContext';

interface HeaderProps {
  onAdminClick: () => void;
}

const Header: React.FC<HeaderProps> = ({ onAdminClick }) => {
  const { settings, isAdmin } = useApp();

  return (
    <header 
      className="relative overflow-hidden"
      style={{ backgroundColor: settings.primaryColor }}
    >
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-4 left-10 text-6xl">☕</div>
        <div className="absolute bottom-4 right-10 text-4xl">🍵</div>
        <div className="absolute top-1/2 left-1/4 text-3xl">🫖</div>
      </div>

      <div className="relative p-6 text-center text-white">
        {/* Status Badge */}
        <div className="flex justify-center mb-4">
          {settings.isOpen ? (
            <span className="bg-green-500 text-white px-4 py-1 rounded-full text-sm font-medium flex items-center gap-2">
              <span className="w-2 h-2 bg-white rounded-full animate-pulse"></span>
              مفتوح الآن
            </span>
          ) : (
            <span className="bg-red-500 text-white px-4 py-1 rounded-full text-sm font-medium">
              مغلق
            </span>
          )}
        </div>

        {/* Logo */}
        {settings.logo ? (
          <img 
            src={settings.logo} 
            alt={settings.cafeName}
            className="w-24 h-24 mx-auto mb-4 rounded-full object-cover border-4 border-white/30 shadow-lg"
          />
        ) : (
          <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-white/20 flex items-center justify-center text-5xl border-4 border-white/30">
            ☕
          </div>
        )}

        {/* Cafe Name */}
        <h1 className="text-3xl font-bold mb-2">{settings.cafeName}</h1>
        <p className="text-white/80 text-sm">المنيو الإلكتروني</p>

        {/* Admin Button */}
        <button
          onClick={onAdminClick}
          className="absolute top-4 left-4 w-10 h-10 bg-white/20 rounded-full flex items-center justify-center hover:bg-white/30 transition-all"
          title={isAdmin ? 'لوحة التحكم' : 'تسجيل الدخول'}
        >
          {isAdmin ? '⚙️' : '🔐'}
        </button>
      </div>

      {/* Closed Message */}
      {!settings.isOpen && (
        <div className="bg-red-500/20 backdrop-blur-sm p-4 text-center text-white">
          <p>{settings.closedMessage}</p>
        </div>
      )}

      {/* Wave Shape */}
      <svg className="absolute bottom-0 left-0 right-0" viewBox="0 0 1440 50" fill="none">
        <path d="M0 50H1440V0C1440 0 1140 40 720 40C300 40 0 0 0 0V50Z" fill="white"/>
      </svg>
    </header>
  );
};

export default Header;
