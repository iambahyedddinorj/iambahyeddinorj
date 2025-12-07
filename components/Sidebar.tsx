
import React from 'react';
import { ApplianceCategory, User } from '../types';
import { Fan, Snowflake, Waves, Droplets, LogOut, Lock, ShieldCheck, Users, Flame, ChefHat, Tv, X, UserCircle } from 'lucide-react';
import { APPLIANCE_LABELS } from '../data/appData';

interface SidebarProps {
  user: User;
  activeCategory: ApplianceCategory;
  currentView: 'DIAGNOSIS' | 'ADMIN';
  onCategoryChange: (category: ApplianceCategory) => void;
  onViewChange: (view: 'DIAGNOSIS' | 'ADMIN') => void;
  onLogout: () => void;
  isOpen: boolean; // Mobile state
  onClose: () => void; // Mobile close handler
  onAccessDenied: () => void; // New prop to trigger modal
  onOpenProfile: () => void; // New prop for profile modal
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  user, 
  activeCategory, 
  currentView, 
  onCategoryChange, 
  onViewChange, 
  onLogout,
  isOpen,
  onClose,
  onAccessDenied,
  onOpenProfile
}) => {
  const menuItems: { id: ApplianceCategory; icon: any }[] = [
    { id: 'AC', icon: Fan },
    { id: 'BOILER', icon: Flame },
    { id: 'FRIDGE', icon: Snowflake },
    { id: 'WASHING_MACHINE', icon: Waves },
    { id: 'DISHWASHER', icon: Droplets },
    { id: 'OVEN', icon: ChefHat },
    { id: 'TV', icon: Tv },
  ];

  const hasPermission = (category: ApplianceCategory) => {
    if (user.role === 'ADMIN') return true;
    return user.permissions?.includes(category);
  };

  const handleItemClick = (category: ApplianceCategory, isAllowed: boolean) => {
      if (isAllowed) {
          onCategoryChange(category);
      } else {
          onAccessDenied();
      }
      onClose(); // Close sidebar on mobile in both cases
  };

  const handleAdminClick = () => {
      onViewChange('ADMIN');
      onClose();
  };

  const handleLogoutClick = () => {
      onLogout();
      onClose();
  }

  const handleProfileClick = () => {
      onOpenProfile();
      onClose();
  }

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/60 z-30 md:hidden backdrop-blur-sm transition-opacity"
          onClick={onClose}
        />
      )}

      {/* Sidebar Container */}
      <div className={`
        fixed inset-y-0 left-0 z-40 w-64 bg-gray-900 text-white shadow-2xl transform transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        md:translate-x-0 flex flex-col
      `}>
        
        {/* Brand & Mobile Close */}
        <div className="p-6 border-b border-gray-800 flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold flex items-center gap-2">
              <ShieldCheck className="text-blue-500 w-6 h-6" />
              Akkaya Soft
            </h1>
            <p className="text-xs text-gray-500 mt-1 pl-8">Profesyonel Servis</p>
          </div>
          {/* Mobile Close Button */}
          <button onClick={onClose} className="md:hidden text-gray-400 hover:text-white">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* User Info */}
        <div className="p-6 bg-gray-800/50">
          <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg ${user.role === 'TECHNICIAN' ? 'bg-blue-600' : user.role === 'ADMIN' ? 'bg-purple-600' : 'bg-green-600'}`}>
                  {user.name.charAt(0).toUpperCase()}
              </div>
              <div className="overflow-hidden">
                  <p className="font-medium text-sm truncate text-white">{user.name}</p>
                  <p className="text-xs text-gray-400 uppercase">
                      {user.role === 'TECHNICIAN' ? 'Usta' : user.role === 'ADMIN' ? 'Yönetici' : 'Müşteri'}
                  </p>
              </div>
          </div>
        </div>

        {/* Menu */}
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          <p className="text-xs font-semibold text-gray-500 uppercase px-3 mb-2">Sorgulama Paneli</p>
          {menuItems.map((item) => {
            const Icon = item.icon;
            const allowed = hasPermission(item.id);
            const isActive = activeCategory === item.id && currentView === 'DIAGNOSIS';

            return (
              <button
                key={item.id}
                onClick={() => handleItemClick(item.id, allowed)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all ${
                  isActive && allowed
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20' 
                    : allowed 
                      ? 'text-gray-400 hover:bg-gray-800 hover:text-white'
                      : 'text-gray-500 hover:bg-gray-800/50 opacity-70' // Locked items style
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-5 h-5 ${isActive && allowed ? 'text-white' : ''}`} />
                  <span className="font-medium">{APPLIANCE_LABELS[item.id]}</span>
                </div>
                {!allowed && <Lock className="w-4 h-4 text-gray-500" />}
              </button>
            );
          })}

          <div className="h-px bg-gray-800 my-4 mx-2"></div>
          
          <button 
              onClick={handleProfileClick}
              className="w-full flex items-center gap-3 px-4 py-3 text-gray-400 hover:bg-gray-800 hover:text-white rounded-xl transition-colors"
          >
              <UserCircle className="w-5 h-5" />
              <span className="font-medium">Profilim</span>
          </button>

          {/* Admin Menu Items */}
          {user.role === 'ADMIN' && (
              <>
                  <p className="text-xs font-semibold text-gray-500 uppercase px-3 mb-2 mt-4">Yönetim</p>
                  <button
                      onClick={handleAdminClick}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                          currentView === 'ADMIN'
                          ? 'bg-yellow-500 text-black shadow-lg shadow-yellow-900/20'
                          : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                      }`}
                  >
                      <Users className={`w-5 h-5 ${currentView === 'ADMIN' ? 'text-black' : ''}`} />
                      <span className="font-medium">Kullanıcılar</span>
                  </button>
              </>
          )}
        </nav>

        {/* Footer Actions */}
        <div className="p-4 border-t border-gray-800">
          <button 
              onClick={handleLogoutClick}
              className="w-full flex items-center gap-3 px-4 py-3 text-red-400 hover:bg-red-500/10 hover:text-red-300 rounded-xl transition-colors"
          >
              <LogOut className="w-5 h-5" />
              <span className="font-medium">Çıkış Yap</span>
          </button>
        </div>
      </div>
    </>
  );
};
