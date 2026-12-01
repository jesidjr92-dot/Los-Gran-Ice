import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Headphones,
  Instagram,
  MessageCircle,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  X,
} from 'lucide-react';
import {
  CartItem,
  PRODUCTS,
  Product,
  STUDIO_IMAGES,
  WHATSAPP_NUMBERS,
  formatCOP,
} from './data/catalog';
import { ProductVisual } from './components/ProductVisual';
import { EventBuilder } from './components/EventBuilder';
import { CartCheckoutDrawer } from './components/CartCheckoutDrawer';

type CatalogTab = 'con-licor' | 'sin-licor';
type LicorSubTab = 'clasicos' | 'nuevos' | 'cremosos' | 'four-loko';
type SinLicorSubTab = 'fruta' | 'clasicos';

export default function App() {
  const [activeCatalogTab, setActiveCatalogTab] = useState<CatalogTab>('con-licor');
  const [licorTab, setLicorTab] = useState<LicorSubTab>('clasicos');
  const [sinLicorTab, setSinLicorTab] = useState<SinLicorSubTab>('fruta');
  const [showAllClasicos, setShowAllClasicos] = useState(false);
  const [showAllNuevos, setShowAllNuevos] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [logoImgError, setLogoImgError] = useState(false);

  const licorClasicos = useMemo(
    () => PRODUCTS.filter((p) => p.category === 'con-licor' && p.tag !== 'Nuevo'),
    []
  );
  const licorNuevos = useMemo(
    () => PRODUCTS.filter((p) => p.category === 'con-licor' && p.tag === 'Nuevo'),
    []
  );
  const licorCremosos = useMemo(
    () => PRODUCTS.filter((p) => p.category === 'cremosos'),
    []
  );
  const licorFourLoko = useMemo(
    () => PRODUCTS.filter((p) => p.category === 'four-loko'),
    []
  );

  const sinLicorFruta = useMemo(
    () => PRODUCTS.filter((p) => p.category === 'sin-licor-fruta'),
    []
  );
  const sinLicorClasicos = useMemo(
    () => PRODUCTS.filter((p) => p.category === 'sin-licor'),
    []
  );

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return PRODUCTS.filter((p) =>
      `${p.name} ${p.description} ${p.categoryLabel}`.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const activeLicorItems = useMemo(() => {
    if (licorTab === 'clasicos') {
      return showAllClasicos ? licorClasicos : licorClasicos.slice(0, 8);
    }
    if (licorTab === 'nuevos') {
      return showAllNuevos ? licorNuevos : licorNuevos.slice(0, 8);
    }
    if (licorTab === 'cremosos') return licorCremosos;
    return licorFourLoko;
  }, [
    licorTab,
    showAllClasicos,
    showAllNuevos,
    licorClasicos,
    licorNuevos,
    licorCremosos,
    licorFourLoko,
  ]);

  const activeSinLicorItems = useMemo(() => {
    return sinLicorTab === 'fruta' ? sinLicorFruta : sinLicorClasicos;
  }, [sinLicorTab, sinLicorFruta, sinLicorClasicos]);

  const getProductVariant = (product: Product): string | undefined => {
    if (!product.variants || product.variants.length === 0) return undefined;
    return selectedVariants[product.id] ?? product.variants[0];
  };

  const getCartKey = (product: Product, variant?: string) =>
    variant ? `${product.id}::${variant}` : product.id;

  const addProductToCart = (product: Product) => {
    const variant = getProductVariant(product);
    const cartKey = getCartKey(product, variant);

    setCart((prev) => {
      const existing = prev.find((item) => item.cartKey === cartKey);
      if (existing) {
        return prev.map((item) =>
          item.cartKey === cartKey
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [
        ...prev,
        {
          cartKey,
          productId: product.id,
          name: product.name,
          brand: product.brand,
          categoryLabel: product.categoryLabel,
          size: product.size,
          variant,
          price: product.price,
          quantity: 1,
          hasAlcohol: product.hasAlcohol,
        },
      ];
    });
  };

  const handleAddEventPackage = (payload: {
    hasAlcohol: boolean;
    cupSize: '6 Oz' | '8 Oz';
    vasosCount: number;
    unitPrice: number;
    totalPrice: number;
    flavors: string[];
  }) => {
    const modeLabel = payload.hasAlcohol ? 'Con Alcohol' : 'Sin Alcohol';
    const cartKey = `event-${payload.hasAlcohol ? 'con' : 'sin'}-${payload.cupSize}-${payload.vasosCount}-${payload.flavors.join('-')}-${Date.now()}`;
    setCart((prev) => [
      ...prev,
      {
        cartKey,
        productId: 'gran-ice-evento',
        name: `Paquete Eventos ${payload.vasosCount} Vasos (${modeLabel})`,
        brand: "Los Gran' Ice",
        categoryLabel: `Eventos · ${modeLabel} (${payload.cupSize})`,
        size: payload.cupSize,
        price: payload.totalPrice,
        quantity: 1,
        hasAlcohol: payload.hasAlcohol,
        isEventPackage: true,
        eventDetails: {
          hasAlcohol: payload.hasAlcohol,
          cupSize: payload.cupSize,
          vasosCount: payload.vasosCount,
          unitPrice: payload.unitPrice,
          flavors: payload.flavors,
        },
      },
    ]);
  };

  const updateCartQty = (cartKey: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.cartKey === cartKey
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const setCartQty = (cartKey: string, qty: number) => {
    if (qty <= 0) {
      setCart((prev) => prev.filter((i) => i.cartKey !== cartKey));
      return;
    }
    setCart((prev) =>
      prev.map((i) => (i.cartKey === cartKey ? { ...i, quantity: qty } : i))
    );
  };

  const removeCartItem = (cartKey: string) => {
    setCart((prev) => prev.filter((i) => i.cartKey !== cartKey));
  };

  const totalUnits = useMemo(
    () => cart.reduce((acc, item) => acc + item.quantity, 0),
    [cart]
  );

  const totalAmount = useMemo(
    () => cart.reduce((acc, item) => acc + item.price * item.quantity, 0),
    [cart]
  );

  const jumpToLiquidTab = (tab: CatalogTab) => {
    setSearchQuery('');
    setActiveCatalogTab(tab);
    const el = document.getElementById('catalogo-liquidos');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  const renderProductCard = (product: Product, showSectionHint = false) => {
    const variant = getProductVariant(product);
    const cartKey = getCartKey(product, variant);
    const inCart = cart.find((item) => item.cartKey === cartKey);

    return (
      <article
        key={product.id}
        className="group bg-white border border-zinc-200 rounded-2xl p-3 flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm"
      >
        <div>
          <ProductVisual
            image={product.image}
            name={product.name}
            accentHex={product.accentHex}
            tintHex={product.tintHex}
            size={product.size}
            aspectClass="aspect-[4/5]"
          />

          {showSectionHint && (
            <p className="mt-2.5 text-[11px] text-zinc-500 truncate">
              {product.categoryLabel}
            </p>
          )}

          <h3
            className={`${
              showSectionHint ? 'mt-0.5' : 'mt-3'
            } text-sm sm:text-base font-semibold text-zinc-900 leading-snug`}
          >
            {product.name}
          </h3>
          <p className="mt-0.5 text-xs text-zinc-500 line-clamp-1">
            {product.description}
          </p>

          {product.variants && product.variants.length > 1 && (
            <div className="mt-2.5">
              <select
                aria-label={`Elegir sabor de ${product.name}`}
                value={variant}
                onChange={(e) =>
                  setSelectedVariants((prev) => ({
                    ...prev,
                    [product.id]: e.target.value,
                  }))
                }
                className="w-full px-2.5 py-1.5 rounded-lg border border-zinc-200 bg-zinc-50 text-xs text-zinc-900 focus:outline-none focus:border-zinc-900"
              >
                {product.variants.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="mt-3.5 pt-2.5 border-t border-zinc-100 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <span className="text-sm sm:text-base font-bold text-zinc-900 tabular-nums">
              {formatCOP(product.price)}
            </span>
          </div>

          {inCart ? (
            <div className="inline-flex items-center border border-zinc-900 rounded-xl bg-zinc-900 text-white shrink-0">
              <button
                type="button"
                onClick={() => updateCartQty(cartKey, -1)}
                className="w-8 h-8 flex items-center justify-center hover:bg-zinc-800 rounded-l-xl transition-colors cursor-pointer"
                aria-label={`Quitar uno de ${product.name}`}
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="px-2 text-xs font-semibold tabular-nums">
                {inCart.quantity}
              </span>
              <button
                type="button"
                onClick={() => updateCartQty(cartKey, 1)}
                className="w-8 h-8 flex items-center justify-center hover:bg-zinc-800 rounded-r-xl transition-colors cursor-pointer"
                aria-label={`Agregar uno de ${product.name}`}
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => addProductToCart(product)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-zinc-900 text-zinc-900 text-xs font-semibold hover:bg-zinc-900 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Agregar
            </button>
          )}
        </div>
      </article>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#EEF0F4] text-zinc-900">
      {/* Crisp High-Contrast 3-Zone Header (Eventos, Con Licor, Sin Licor) */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-zinc-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
          <a href="#" className="flex items-center gap-2.5 shrink-0">
            {!logoImgError && (
              <img
                src={STUDIO_IMAGES.logo}
                alt="Logo Los Gran' Ice"
                onError={() => setLogoImgError(true)}
                className="h-10 w-auto object-contain"
              />
            )}
            <span className="text-base sm:text-lg font-bold tracking-tight text-zinc-900 whitespace-nowrap">
              Los Gran' Ice
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-zinc-600">
            <a
              href="#eventos-seccion"
              className="text-purple-700 font-semibold hover:text-purple-900 transition-colors whitespace-nowrap"
            >
              Eventos
            </a>
            <button
              type="button"
              onClick={() => jumpToLiquidTab('con-licor')}
              className="hover:text-zinc-900 transition-colors whitespace-nowrap cursor-pointer"
            >
              Con Licor
            </button>
            <button
              type="button"
              onClick={() => jumpToLiquidTab('sin-licor')}
              className="hover:text-zinc-900 transition-colors whitespace-nowrap cursor-pointer"
            >
              Sin Licor
            </button>
            <a
              href="#atencion-cliente"
              className="hover:text-zinc-900 transition-colors whitespace-nowrap"
            >
              Atención al Cliente
            </a>
          </nav>

          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-zinc-900 text-white text-xs sm:text-sm font-semibold hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Pedido</span>
            <span className="tabular-nums text-zinc-300">({totalUnits})</span>
          </button>
        </div>
      </header>

      <main className="flex-1">
        {/* Crisp Editorial Hero: Catchy Sales Copy + Big Brand Logo */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 pb-10">
          <div className="bg-white border border-zinc-200 rounded-3xl p-6 sm:p-10 lg:p-12 shadow-xs grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-5">
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-zinc-900 leading-[1.08] [text-wrap:balance]">
                ¡El toque más frío y brutal para tus fiestas y tu negocio!
              </h1>

              <p className="text-sm sm:text-base text-zinc-600 max-w-xl leading-relaxed">
                Sabores irresistibles que refrescan, sorprenden y prenden cualquier reunión. Sorprende a tus invitados con nuestro servicio para eventos o abastece tu negocio con los mejores líquidos con y sin licor.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href="#eventos-seccion"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-purple-700 text-white text-sm font-semibold hover:bg-purple-800 transition-colors whitespace-nowrap shrink-0"
                >
                  Cotizar mi evento ahora
                  <ArrowRight className="w-4 h-4" />
                </a>
                <a
                  href="#catalogo-liquidos"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-zinc-300 bg-zinc-50 text-zinc-900 text-sm font-semibold hover:border-zinc-900 transition-colors whitespace-nowrap shrink-0"
                >
                  Ver sabores y líquidos
                </a>
              </div>
            </div>

            {/* Large Centered Brand Logo */}
            <div className="lg:col-span-5 flex items-center justify-center py-2">
              {!logoImgError ? (
                <img
                  src={STUDIO_IMAGES.logo}
                  alt="Logo Los Gran' Ice"
                  onError={() => setLogoImgError(true)}
                  className="w-56 sm:w-64 lg:w-72 h-auto object-contain drop-shadow-sm"
                />
              ) : (
                <span className="text-4xl font-extrabold tracking-tight text-purple-700">
                  Los Gran' Ice
                </span>
              )}
            </div>
          </div>
        </section>

        {/* SECTION 1 (MAIN EMPHASIS): PAQUETES PARA EVENTOS */}
        <section
          id="eventos-seccion"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 scroll-mt-20"
        >
          <EventBuilder onAddEventPackage={handleAddEventPackage} />
        </section>

        {/* SECTION 2: STREAMLINED TABBED CATALOG FOR LIQUIDS */}
        <section
          id="catalogo-liquidos"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 border-t border-zinc-200 scroll-mt-16"
        >
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900">
                Catálogo de Líquidos
              </h2>
              <p className="text-sm text-zinc-600 mt-1">
                Elige la línea, selecciona tus sabores favoritos y envía tu pedido por WhatsApp.
              </p>
            </div>

            <div className="relative w-full lg:w-72">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar sabor..."
                className="w-full pl-9 pr-8 py-2.5 rounded-xl border border-zinc-200 bg-white text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-900"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 cursor-pointer"
                  aria-label="Limpiar búsqueda"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {searchQuery.trim() ? (
            <div className="mt-6">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-medium text-zinc-700">
                  {searchResults.length}{' '}
                  {searchResults.length === 1 ? 'resultado' : 'resultados'} para "{searchQuery.trim()}"
                </span>
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="text-xs font-semibold text-zinc-900 underline underline-offset-4 cursor-pointer"
                >
                  Volver a las pestañas
                </button>
              </div>

              {searchResults.length === 0 ? (
                <div className="py-14 text-center bg-white border border-zinc-200 rounded-2xl">
                  <p className="text-sm text-zinc-600">
                    No encontramos sabores con "{searchQuery.trim()}".
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {searchResults.map((p) => renderProductCard(p, true))}
                </div>
              )}
            </div>
          ) : (
            <>
              {/* 2 Clear Primary Category Tabs */}
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(
                  [
                    {
                      id: 'con-licor',
                      title: 'Con Licor',
                      meta: '$55.000 c/u · Cócteles, Cremosos y Four Loko',
                    },
                    {
                      id: 'sin-licor',
                      title: 'Sin Licor',
                      meta: '$45.000 c/u · Con fruta y clásicos',
                    },
                  ] as const
                ).map((tab) => {
                  const active = activeCatalogTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveCatalogTab(tab.id)}
                      className={`text-left px-5 py-4 rounded-2xl border transition-all cursor-pointer ${
                        active
                          ? 'bg-zinc-900 text-white border-zinc-900 shadow-xs'
                          : 'bg-white text-zinc-900 border-zinc-200 hover:border-zinc-400'
                      }`}
                    >
                      <div className="text-base font-bold">{tab.title}</div>
                      <div
                        className={`text-xs mt-0.5 ${
                          active ? 'text-zinc-300' : 'text-zinc-500'
                        }`}
                      >
                        {tab.meta}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Active Tab Content */}
              {activeCatalogTab === 'con-licor' ? (
                <div className="mt-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2 overflow-x-auto pb-1">
                      {(
                        [
                          { id: 'clasicos', label: `Cócteles (${licorClasicos.length})` },
                          { id: 'nuevos', label: `Nuevos (${licorNuevos.length})` },
                          { id: 'cremosos', label: `Cremosos y Yogo (${licorCremosos.length})` },
                          { id: 'four-loko', label: `Four Loko 12% (${licorFourLoko.length})` },
                        ] as const
                      ).map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setLicorTab(t.id)}
                          className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            licorTab === t.id
                              ? 'bg-purple-700 text-white border-purple-700'
                              : 'bg-white text-zinc-700 border-zinc-200 hover:border-zinc-400'
                          }`}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>

                    <span className="text-sm font-bold text-zinc-900 tabular-nums">
                      $55.000 <span className="text-xs font-normal text-zinc-500">c/u</span>
                    </span>
                  </div>

                  <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                    {activeLicorItems.map((p) => renderProductCard(p))}
                  </div>

                  {licorTab === 'clasicos' && licorClasicos.length > 8 && (
                    <div className="mt-6 text-center">
                      <button
                        type="button"
                        onClick={() => setShowAllClasicos((v) => !v)}
                        className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl border border-zinc-300 bg-white text-xs font-semibold text-zinc-900 hover:border-zinc-900 transition-colors cursor-pointer"
                      >
                        {showAllClasicos
                          ? 'Mostrar menos'
                          : `Ver todos los ${licorClasicos.length} cócteles`}
                        <ChevronDown
                          className={`w-4 h-4 transition-transform ${
                            showAllClasicos ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                    </div>
                  )}

                  {licorTab === 'nuevos' && licorNuevos.length > 8 && (
                    <div className="mt-6 text-center">
                      <button
                        type="button"
                        onClick={() => setShowAllNuevos((v) => !v)}
                        className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl border border-zinc-300 bg-white text-xs font-semibold text-zinc-900 hover:border-zinc-900 transition-colors cursor-pointer"
                      >
                        {showAllNuevos
                          ? 'Mostrar menos'
                          : `Ver todos los ${licorNuevos.length} sabores nuevos`}
                        <ChevronDown
                          className={`w-4 h-4 transition-transform ${
                            showAllNuevos ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="mt-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2 overflow-x-auto pb-1">
                      {(
                        [
                          { id: 'fruta', label: `Con Fruta (${sinLicorFruta.length})` },
                          { id: 'clasicos', label: `Clásicos (${sinLicorClasicos.length})` },
                        ] as const
                      ).map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setSinLicorTab(t.id)}
                          className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            sinLicorTab === t.id
                              ? 'bg-purple-700 text-white border-purple-700'
                              : 'bg-white text-zinc-700 border-zinc-200 hover:border-zinc-400'
                          }`}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>

                    <span className="text-sm font-bold text-zinc-900 tabular-nums">
                      $45.000 <span className="text-xs font-normal text-zinc-500">c/u</span>
                    </span>
                  </div>

                  <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                    {activeSinLicorItems.map((p) => renderProductCard(p))}
                  </div>
                </div>
              )}
            </>
          )}
        </section>

        {/* SECTION 3: ATENCIÓN AL CLIENTE Y REDES SOCIALES */}
        <section
          id="atencion-cliente"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14 scroll-mt-20"
        >
          <div className="bg-white border border-zinc-200 rounded-3xl p-6 sm:p-10 shadow-xs">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-zinc-200">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-purple-700">
                  <Headphones className="w-3.5 h-3.5" />
                  Soporte y Redes Oficiales
                </span>
                <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900">
                  Atención al Cliente
                </h2>
                <p className="text-sm text-zinc-600 mt-1 max-w-2xl">
                  ¿Tienes dudas sobre sabores, envíos o cotizaciones para tu celebración? Escríbenos directo por WhatsApp o síguenos en Instagram.
                </p>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* WhatsApp Direct Support Card */}
              <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-5 sm:p-6 flex flex-col justify-between gap-5">
                <div>
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                      <MessageCircle className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-zinc-900">
                        Línea Única WhatsApp
                      </h3>
                      <p className="text-xs font-medium text-zinc-500 tabular-nums">
                        {WHATSAPP_NUMBERS.oficial.display}
                      </p>
                    </div>
                  </div>
                  <p className="mt-3 text-sm text-zinc-600 leading-relaxed">
                    Asesoría personalizada, seguimiento de pedidos, combos para eventos y atención directa con nuestro equipo.
                  </p>
                </div>

                <a
                  href={`https://wa.me/${WHATSAPP_NUMBERS.oficial.raw}?text=${encodeURIComponent(
                    "Hola Los Gran' Ice, quiero recibir atención al cliente / información sobre sus granizados."
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  Escribir al {WHATSAPP_NUMBERS.oficial.display}
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>

              {/* Instagram Official Social Card */}
              <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-5 sm:p-6 flex flex-col justify-between gap-5">
                <div>
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-xl bg-purple-700 text-white flex items-center justify-center shrink-0">
                      <Instagram className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-zinc-900">
                        Instagram Oficial
                      </h3>
                      <p className="text-xs font-medium text-zinc-500">
                        {WHATSAPP_NUMBERS.oficial.instagram}
                      </p>
                    </div>
                  </div>
                  <p className="mt-3 text-sm text-zinc-600 leading-relaxed">
                    Mira nuestros montajes reales en eventos, nuevos sabores de temporada y promociones exclusivas en redes.
                  </p>
                </div>

                <a
                  href={WHATSAPP_NUMBERS.oficial.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-zinc-900 text-white text-sm font-semibold hover:bg-zinc-800 transition-colors"
                >
                  <Instagram className="w-4 h-4" />
                  Seguir a {WHATSAPP_NUMBERS.oficial.instagram}
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Clean Footer with Logo & Official Links */}
      <footer className="border-t border-zinc-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {!logoImgError && (
              <img
                src={STUDIO_IMAGES.logo}
                alt="Logo Los Gran' Ice"
                className="h-10 w-auto object-contain"
              />
            )}
            <div>
              <p className="text-sm font-semibold text-zinc-900">Los Gran' Ice</p>
              <p className="text-xs text-zinc-500">
                Granizados para eventos y líquidos listos para servir
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-600">
            <a
              href={`https://wa.me/${WHATSAPP_NUMBERS.oficial.raw}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-medium text-zinc-700 hover:text-zinc-900 transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
              WhatsApp: {WHATSAPP_NUMBERS.oficial.display}
            </a>
            <span aria-hidden="true" className="text-zinc-300">
              ·
            </span>
            <a
              href={WHATSAPP_NUMBERS.oficial.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-medium text-zinc-700 hover:text-purple-700 transition-colors"
            >
              <Instagram className="w-3.5 h-3.5 text-purple-700" />
              {WHATSAPP_NUMBERS.oficial.instagram}
            </a>
          </div>
        </div>
      </footer>

      {/* Mobile Compact Sticky Cart Bar */}
      {totalUnits > 0 && !isCartOpen && (
        <div className="md:hidden fixed bottom-3 inset-x-4 z-30">
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="w-full py-3 px-4 rounded-xl bg-zinc-900 text-white shadow-lg flex items-center justify-between text-xs font-semibold cursor-pointer"
          >
            <span className="inline-flex items-center gap-2">
              <ShoppingBag className="w-4 h-4" />
              Ver pedido ({totalUnits})
            </span>
            <span className="tabular-nums">{formatCOP(totalAmount)}</span>
          </button>
        </div>
      )}

      {/* Cart & WhatsApp Checkout Drawer */}
      <CartCheckoutDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cart}
        onUpdateQty={updateCartQty}
        onSetQty={setCartQty}
        onRemoveItem={removeCartItem}
        onClearCart={() => setCart([])}
      />
    </div>
  );
}
