import React, { useState } from 'react';
import { ProductItem, ProductCategory } from '@mecanica-d/shared';
import { Clock, ShieldCheck, Star, ArrowRight, Check, Sparkles, Filter, Wrench } from 'lucide-react';

interface ProductCatalogProps {
  products: ProductItem[];
  onSelectProduct: (product: ProductItem) => void;
  onAddToCart: (product: ProductItem) => void;
  selectedVehicle?: string;
}

export const ProductCatalog: React.FC<ProductCatalogProps> = ({
  products,
  onSelectProduct,
  onAddToCart,
  selectedVehicle
}) => {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredProducts = products.filter((prod) => {
    const matchesCategory =
      activeCategory === 'all'
        ? true
        : activeCategory === 'oil'
        ? prod.category === 'oil'
        : activeCategory === 'part'
        ? prod.category === 'part'
        : activeCategory === 'service'
        ? prod.category === 'service'
        : prod.category === 'kit';

    const matchesSearch =
      prod.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      prod.shortDescription.toLowerCase().includes(searchQuery.toLowerCase()) ||
      prod.specifications.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (prod.specifications.viscosity && prod.specifications.viscosity.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesVehicle = selectedVehicle
      ? prod.specifications.vehicleCompatibility.some((v) =>
          v.toLowerCase().includes(selectedVehicle.toLowerCase())
        ) || prod.specifications.vehicleCompatibility.includes('Sedanes, SUVs y Camionetas ligeras') ||
        prod.specifications.vehicleCompatibility.includes('Todos los vehículos Gasolina, Híbridos y Flex-Fuel') ||
        prod.specifications.vehicleCompatibility.includes('Todos los sistemas con ABS y ESP')
      : true;

    return matchesCategory && matchesSearch && matchesVehicle;
  });

  const getBadgeStyle = (badge: string) => {
    switch (badge) {
      case 'Express 30 min':
      case 'Express 45 min':
        return 'bg-amber-500 text-white shadow-sm';
      case 'Original':
        return 'bg-cobalt-600 text-white';
      case 'Más Vendido':
        return 'bg-graphite-900 text-amber-400 font-bold';
      case 'Garantía Total':
        return 'bg-emerald-600 text-white font-bold';
      default:
        return 'bg-pearl-200 text-graphite-800';
    }
  };

  return (
    <section id="catalogo" className="py-16 bg-[#F8FAFC]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cobalt-50 text-cobalt-700 text-xs font-bold uppercase tracking-wider mb-2 border border-cobalt-200">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              Catálogo Comercial Oficial
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-graphite-950 font-heading">
              10 Productos y Servicios Destacados
            </h2>
            <p className="mt-2 text-sm sm:text-base text-graphite-600 max-w-2xl">
              Precios transparentes, repuestos originales garantizados y tiempo récord de instalación en bahía express.
            </p>
          </div>

          {/* Quick Stats Banner */}
          <div className="flex items-center gap-3 bg-white px-4 py-2.5 rounded-xl border border-pearl-200 shadow-sm text-xs font-semibold text-graphite-700">
            <span className="flex items-center gap-1 text-emerald-600">
              <Check className="w-4 h-4" /> Stock Inmediato
            </span>
            <span className="text-pearl-300">|</span>
            <span className="flex items-center gap-1 text-amber-600">
              <Clock className="w-4 h-4" /> Desde 20 min
            </span>
          </div>
        </div>

        {/* Filter Tabs & Search */}
        <div className="bg-white p-4 rounded-2xl border border-pearl-200 shadow-sm mb-8 flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            {[
              { id: 'all', label: 'Todos (10)' },
              { id: 'kit', label: 'Kits Cambio de Aceite' },
              { id: 'oil', label: 'Lubricantes Sintéticos' },
              { id: 'part', label: 'Repuestos Originales' },
              { id: 'service', label: 'Afinamiento & Diagnóstico' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveCategory(tab.id)}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                  activeCategory === tab.id
                    ? 'bg-cobalt-600 text-white shadow-md shadow-cobalt-600/25'
                    : 'bg-pearl-100 text-graphite-700 hover:bg-pearl-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="w-full md:w-72 relative">
            <input
              type="text"
              placeholder="Buscar por viscosidad, marca..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-pearl-50 border border-pearl-300 rounded-xl px-4 py-2 text-xs sm:text-sm text-graphite-900 placeholder:text-graphite-600 focus:outline-none focus:ring-2 focus:ring-cobalt-600"
            />
          </div>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.map((product) => (
            <div
              key={product.id}
              className="group bg-white rounded-2xl border border-pearl-200 shadow-sm hover:shadow-xl hover:border-cobalt-500/40 transition-all duration-300 flex flex-col justify-between overflow-hidden"
            >
              <div>
                {/* Image & Badges */}
                <div className="relative h-48 bg-pearl-100 overflow-hidden">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-graphite-950/60 via-transparent to-transparent pointer-events-none" />

                  {/* Service / Category Badge */}
                  <div className="absolute top-3 left-3 flex flex-col gap-1.5 items-start">
                    <span className={`text-[11px] font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider ${getBadgeStyle(product.badge)}`}>
                      {product.badge}
                    </span>
                  </div>

                  {/* Estimated Installation Time Badge */}
                  <div className="absolute bottom-3 left-3 bg-graphite-900/90 backdrop-blur-sm text-pearl-100 px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 border border-white/10">
                    <Clock className="w-3.5 h-3.5 text-amber-400" />
                    <span>Tiempo: <strong className="text-white">{product.estimatedTime}</strong></span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-5">
                  <div className="flex items-center justify-between text-xs font-semibold text-graphite-700 mb-1">
                    <span>{product.categoryLabel}</span>
                    <span className="flex items-center gap-1 text-amber-500 font-bold">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      {product.rating} ({product.reviewsCount})
                    </span>
                  </div>

                  <h3 className="text-base font-extrabold text-graphite-900 group-hover:text-cobalt-600 transition-colors line-clamp-2">
                    {product.name}
                  </h3>

                  <p className="text-xs text-graphite-700 mt-2 line-clamp-2 leading-relaxed">
                    {product.shortDescription}
                  </p>

                  {/* Highlights pills */}
                  <div className="mt-3 flex flex-wrap gap-1">
                    {product.specifications.viscosity && (
                      <span className="text-[11px] bg-cobalt-50 text-cobalt-700 font-bold px-2 py-0.5 rounded border border-cobalt-200">
                        {product.specifications.viscosity}
                      </span>
                    )}
                    <span className="text-[11px] bg-pearl-100 text-graphite-700 font-semibold px-2 py-0.5 rounded border border-pearl-200">
                      {product.specifications.brand.split('/')[0]}
                    </span>
                  </div>
                </div>
              </div>

              {/* Footer with Price and Action Buttons */}
              <div className="p-5 pt-0 border-t border-pearl-100 mt-2 space-y-3">
                <div className="flex items-baseline justify-between pt-3">
                  <div>
                    <span className="text-xs text-graphite-600 block font-medium">Precio Instalado</span>
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-black text-graphite-950 font-heading">
                        ${product.price.toFixed(2)}
                      </span>
                      {product.originalPrice && (
                        <span className="text-xs text-graphite-600 line-through">
                          ${product.originalPrice.toFixed(2)}
                        </span>
                      )}
                    </div>
                  </div>
                  <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    Garantía Escrita
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => onSelectProduct(product)}
                    className="w-full py-2.5 px-3 rounded-xl border border-pearl-300 hover:border-cobalt-600 text-graphite-800 hover:text-cobalt-600 text-xs font-bold transition-all bg-pearl-50 hover:bg-white text-center"
                  >
                    Detalles Técnicos
                  </button>

                  <button
                    onClick={() => onAddToCart(product)}
                    className="w-full py-2.5 px-3 rounded-xl bg-cobalt-600 hover:bg-cobalt-700 text-white text-xs font-bold transition-all shadow-md shadow-cobalt-600/20 text-center"
                  >
                    Cotizar / Agendar
                  </button>
                </div>
              </div>

            </div>
          ))}
        </div>

      </div>
    </section>
  );
};
