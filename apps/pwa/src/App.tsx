import React, { useState, useEffect } from 'react';
import { 
  INITIAL_PRODUCTS, 
  INITIAL_ORDERS, 
  ProductItem, 
  WorkOrder, 
  getStoredOrders, 
  saveStoredOrders 
} from '@mecanica-d/shared';
import { HeaderBar } from './components/HeaderBar';
import { BottomNavigation, TabType } from './components/BottomNavigation';
import { CatalogTab } from './components/CatalogTab';
import { PromosTab } from './components/PromosTab';
import { VehicleOrdersTab } from './components/VehicleOrdersTab';
import { ProfileTab } from './components/ProfileTab';

export function App() {
  const [activeTab, setActiveTab] = useState<TabType>('orders');
  const [orders, setOrders] = useState<WorkOrder[]>(() => getStoredOrders());
  const [activeOrderIndex, setActiveOrderIndex] = useState<number>(0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Sync listener across monorepo tabs
  useEffect(() => {
    const handleSync = () => {
      const updated = getStoredOrders();
      setOrders(updated);
    };

    window.addEventListener('mecanica_d_sync_event', handleSync);
    window.addEventListener('storage', handleSync);

    return () => {
      window.removeEventListener('mecanica_d_sync_event', handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, []);

  const currentOrder = orders[activeOrderIndex] || orders[0] || INITIAL_ORDERS[0];

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleUpdateOrder = (updated: WorkOrder) => {
    const nextOrders = orders.map((o) => (o.id === updated.id ? updated : o));
    setOrders(nextOrders);
    saveStoredOrders(nextOrders);
    if (updated.isReadyForPickup) {
      showToast('¡Tu auto está 100% listo para retirar en Taller!');
    }
  };

  const handleSelectForOrder = (
    selectedItems: ProductItem[],
    totalCost: number,
    estimatedMinutes: number
  ) => {
    const primary = selectedItems[0];
    const newOrder: WorkOrder = {
      id: `ord-${Date.now()}`,
      orderNumber: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
      customerName: 'Carlos Mendoza Ramos',
      customerPhone: '+51 984 123 456',
      customerEmail: 'carlos.mendoza@email.com',
      licensePlate: 'BCV-712',
      vehicleMake: 'Toyota',
      vehicleModel: 'Corolla 1.8 Dual VVT-i',
      vehicleYear: 2021,
      vehicleColor: 'Gris Grafito',
      mileage: 48500,
      serviceTitle: primary ? primary.name : 'Servicio Integral Express',
      serviceCategory: primary ? primary.category : 'kit',
      totalCost,
      receptionTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      estimatedDeliveryTime: `En ${estimatedMinutes} min`,
      progressPercentage: 25,
      currentPhase: 'Diagnóstico computarizado y drenaje',
      technicianName: 'Manuel Valdivia (Técnico Master)',
      bayNumber: 'Bahía 02 - Express Lubricación',
      notes: `Servicio express solicitado desde App PWA con ${selectedItems.length} repuestos/servicios.`,
      isReadyForPickup: false,
      checklist: [
        { item: 'Inspección de ingreso y protección de cabina', completed: true },
        { item: 'Drenaje en caliente de aceite usado', completed: true },
        { item: 'Colocación de filtro sellado original OEM', completed: false },
        { item: 'Llenado de lubricante sintético y calibración de nivel', completed: false },
        { item: 'Escaneo computarizado de reseteo de testigo de mantenimiento', completed: false }
      ],
      installedItems: selectedItems.map((i) => i.name),
      updatedAt: new Date().toISOString()
    };

    const nextOrders = [newOrder, ...orders];
    setOrders(nextOrders);
    saveStoredOrders(nextOrders);
    setActiveOrderIndex(0);
    setActiveTab('orders');
    showToast(`Orden ${newOrder.orderNumber} creada. ¡Rastreando en vivo!`);
  };

  return (
    <div className="min-h-screen bg-pearl-50 text-graphite-900 max-w-lg mx-auto flex flex-col justify-between shadow-2xl relative border-x border-pearl-200">
      
      {/* Toast */}
      {toastMessage && (
        <div className="fixed top-16 left-4 right-4 max-w-md mx-auto z-50 bg-graphite-900 text-white px-4 py-3 rounded-2xl shadow-2xl border border-pearl-300/20 text-xs font-bold flex items-center gap-2 animate-in slide-in-from-top duration-300">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Header */}
      <HeaderBar
        plateNumber={currentOrder.licensePlate}
        vehicleName={`${currentOrder.vehicleMake} ${currentOrder.vehicleModel}`}
      />

      {/* Active Tab Content */}
      <main className="flex-1 overflow-y-auto">
        {activeTab === 'catalog' && (
          <CatalogTab
            products={INITIAL_PRODUCTS}
            onSelectForOrder={handleSelectForOrder}
          />
        )}

        {activeTab === 'promos' && <PromosTab />}

        {activeTab === 'orders' && (
          <VehicleOrdersTab
            order={currentOrder}
            onUpdateOrder={handleUpdateOrder}
          />
        )}

        {activeTab === 'profile' && <ProfileTab />}
      </main>

      {/* Bottom Tabs Navigation */}
      <BottomNavigation
        activeTab={activeTab}
        onTabChange={(tab) => setActiveTab(tab)}
        orderProgress={currentOrder.progressPercentage}
        isOrderReady={currentOrder.isReadyForPickup}
      />
    </div>
  );
}

export default App;
