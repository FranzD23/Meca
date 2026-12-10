import React from 'react';
import { ShoppingBag, Tag, Car, User } from 'lucide-react';

export type TabType = 'catalog' | 'promos' | 'orders' | 'profile';

interface BottomNavigationProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  orderProgress: number;
  isOrderReady: boolean;
}

export const BottomNavigation: React.FC<BottomNavigationProps> = ({
  activeTab,
  onTabChange,
  orderProgress,
  isOrderReady
}) => {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-pearl-200 px-2 py-2 max-w-lg mx-auto shadow-lg">
      <div className="grid grid-cols-4 items-center text-center">
        
        {/* Tab 1: Catálogo */}
        <button
          onClick={() => onTabChange('catalog')}
          className={`flex flex-col items-center justify-center py-1 transition-all ${
            activeTab === 'catalog' ? 'text-cobalt-600 scale-105' : 'text-graphite-600 hover:text-graphite-900'
          }`}
        >
          <ShoppingBag className="w-5 h-5 mb-1" />
          <span className="text-[11px] font-bold">Catálogo</span>
        </button>

        {/* Tab 2: Promos */}
        <button
          onClick={() => onTabChange('promos')}
          className={`flex flex-col items-center justify-center py-1 transition-all ${
            activeTab === 'promos' ? 'text-cobalt-600 scale-105' : 'text-graphite-600 hover:text-graphite-900'
          }`}
        >
          <Tag className="w-5 h-5 mb-1 text-amber-500" />
          <span className="text-[11px] font-bold">Promos</span>
        </button>

        {/* Tab 3: Mi Vehículo / Órdenes */}
        <button
          onClick={() => onTabChange('orders')}
          className={`relative flex flex-col items-center justify-center py-1 transition-all ${
            activeTab === 'orders' ? 'text-cobalt-600 scale-105' : 'text-graphite-600 hover:text-graphite-900'
          }`}
        >
          <div className="relative">
            <Car className="w-5 h-5 mb-1" />
            {isOrderReady ? (
              <span className="absolute -top-1 -right-2 bg-emerald-500 text-white text-[9px] font-extrabold w-4 h-4 rounded-full flex items-center justify-center animate-bounce">
                ✓
              </span>
            ) : orderProgress > 0 ? (
              <span className="absolute -top-1 -right-3 bg-amber-500 text-white text-[9px] font-black px-1 rounded-full">
                {orderProgress}%
              </span>
            ) : null}
          </div>
          <span className="text-[11px] font-bold">Mi Vehículo</span>
        </button>

        {/* Tab 4: Perfil */}
        <button
          onClick={() => onTabChange('profile')}
          className={`flex flex-col items-center justify-center py-1 transition-all ${
            activeTab === 'profile' ? 'text-cobalt-600 scale-105' : 'text-graphite-600 hover:text-graphite-900'
          }`}
        >
          <User className="w-5 h-5 mb-1" />
          <span className="text-[11px] font-bold">Perfil</span>
        </button>

      </div>
    </nav>
  );
};
