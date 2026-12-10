import React, { useState } from 'react';
import { INITIAL_PRODUCTS, ProductItem } from '@mecanica-d/shared';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { VehicleFilterBar } from './components/VehicleFilterBar';
import { StrategicKeywordsBanner } from './components/StrategicKeywordsBanner';
import { ProductCatalog } from './components/ProductCatalog';
import { MaintenanceCalculator } from './components/MaintenanceCalculator';
import { TechnicalDetailsModal } from './components/TechnicalDetailsModal';
import { BookingModal } from './components/BookingModal';
import { CartDrawer } from './components/CartDrawer';
import { TestimonialsSection } from './components/TestimonialsSection';
import { Footer } from './components/Footer';

export function App() {
  const [products] = useState<ProductItem[]>(INITIAL_PRODUCTS);
  const [selectedProduct, setSelectedProduct] = useState<ProductItem | null>(null);
  const [cartItems, setCartItems] = useState<ProductItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [preselectedBookingService, setPreselectedBookingService] = useState<string>('');
  const [selectedVehicle, setSelectedVehicle] = useState<string>('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleAddToCart = (product: ProductItem) => {
    if (!cartItems.some((i) => i.id === product.id)) {
      setCartItems([...cartItems, product]);
      showToast(`Agregado a tu cotización: ${product.name}`);
    } else {
      showToast(`Ya está en tu cotización: ${product.name}`);
    }
  };

  const handleRemoveFromCart = (id: string) => {
    setCartItems(cartItems.filter((i) => i.id !== id));
  };

  const handleOpenBookingWithService = (serviceTitle: string) => {
    setPreselectedBookingService(serviceTitle);
    setIsBookingOpen(true);
  };

  const scrollToCatalog = () => {
    const el = document.getElementById('catalogo');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-between selection:bg-cobalt-600 selection:text-white">
      {/* Toast notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-graphite-900 text-white px-5 py-3 rounded-2xl shadow-2xl border border-pearl-300/20 text-xs font-bold flex items-center gap-2 animate-in slide-in-from-bottom duration-300">
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Nav */}
      <Navbar
        cartCount={cartItems.length}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenBooking={() => setIsBookingOpen(true)}
      />

      <main className="flex-1">
        {/* Hero Section */}
        <HeroSection
          onExploreCatalog={scrollToCatalog}
          onOpenBooking={() => setIsBookingOpen(true)}
        />

        {/* Compatibility Bar */}
        <VehicleFilterBar onVehicleSelected={(v) => setSelectedVehicle(v)} />

        {/* Strategic Pillars Banner (repuestos originales, lubricantes sintéticos, cambio expreso, etc.) */}
        <div className="mt-8">
          <StrategicKeywordsBanner />
        </div>

        {/* 10 Products and Services Catalog */}
        <ProductCatalog
          products={products}
          onSelectProduct={(p) => setSelectedProduct(p)}
          onAddToCart={handleAddToCart}
          selectedVehicle={selectedVehicle}
        />

        {/* Maintenance Calculator by Mileage */}
        <MaintenanceCalculator
          onBookService={handleOpenBookingWithService}
        />

        {/* Testimonials */}
        <TestimonialsSection />
      </main>

      {/* Technical Details Modal */}
      <TechnicalDetailsModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onBookItem={(p) => handleOpenBookingWithService(p.name)}
      />

      {/* Booking / Appointment Modal */}
      <BookingModal
        isOpen={isBookingOpen}
        onClose={() => setIsBookingOpen(false)}
        preselectedService={preselectedBookingService}
      />

      {/* Shopping Cart / Quote Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        onRemoveItem={handleRemoveFromCart}
        onProceedToBooking={() => setIsBookingOpen(true)}
      />

      {/* Footer */}
      <Footer />
    </div>
  );
}

export default App;
