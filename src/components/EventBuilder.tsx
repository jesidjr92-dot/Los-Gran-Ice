import React, { useState } from 'react';
import { Check, Plus, Sparkles } from 'lucide-react';
import {
  EVENT_FLAVORS_CON_ALCOHOL,
  EVENT_FLAVORS_SIN_ALCOHOL,
  EVENT_PACKAGES,
  STUDIO_IMAGES,
  formatCOP,
} from '../data/catalog';

interface EventBuilderProps {
  onAddEventPackage: (payload: {
    cupSize: '6 Oz' | '8 Oz';
    vasosCount: number;
    unitPrice: number;
    totalPrice: number;
    flavors: string[];
  }) => void;
}

export const EventBuilder: React.FC<EventBuilderProps> = ({ onAddEventPackage }) => {
  const [cupSize, setCupSize] = useState<'6 Oz' | '8 Oz'>('6 Oz');
  const [vasosCount, setVasosCount] = useState<number>(30);
  const [selectedFlavors, setSelectedFlavors] = useState<string[]>([
    'Maracumango',
    'Limonada Cerezada',
  ]);
  const [imgError, setImgError] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const unitPrice = cupSize === '6 Oz' ? 7000 : 9000;
  const totalPrice = vasosCount * unitPrice;

  const toggleFlavor = (flavor: string) => {
    setSelectedFlavors((prev) => {
      if (prev.includes(flavor)) {
        return prev.length > 1 ? prev.filter((f) => f !== flavor) : prev;
      }
      return [...prev, flavor];
    });
  };

  const handleAdd = () => {
    onAddEventPackage({
      cupSize,
      vasosCount,
      unitPrice,
      totalPrice,
      flavors: selectedFlavors,
    });
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1800);
  };

  return (
    <section
      id="eventos"
      className="bg-white border border-stone-200 rounded-3xl overflow-hidden shadow-xs"
    >
      {/* Top Spotlight Banner */}
      <div className="px-6 sm:px-8 py-5 bg-zinc-900 text-white border-b border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-purple-300">
            <Sparkles className="w-3.5 h-3.5" />
            Servicio Especial · Eventos y Celebraciones
          </span>
          <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Paquetes de Granizados para Eventos
          </h2>
        </div>

        <div className="flex items-center gap-3 text-xs sm:text-sm shrink-0">
          <div className="bg-zinc-800 border border-zinc-700 rounded-xl px-3.5 py-2">
            <span className="text-zinc-400 block text-[11px]">Vaso 6 Oz</span>
            <strong className="text-white tabular-nums">$7.000 c/u</strong>
          </div>
          <div className="bg-zinc-800 border border-zinc-700 rounded-xl px-3.5 py-2">
            <span className="text-zinc-400 block text-[11px]">Vaso 8 Oz</span>
            <strong className="text-white tabular-nums">$9.000 c/u</strong>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Left column: Visual Showcase + Included Highlights */}
        <div className="lg:col-span-5 bg-zinc-50 p-6 sm:p-8 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-zinc-200">
          <div>
            <div className="rounded-2xl overflow-hidden border border-stone-200 bg-[#F5EFE6] aspect-[4/3]">
              {!imgError ? (
                <img
                  src={STUDIO_IMAGES.eventos}
                  alt="Vasos servidos Los Gran' Ice para eventos"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-stone-500 p-6 text-center">
                  <span className="text-sm font-medium text-stone-800">Los Gran' Ice Eventos</span>
                  <span className="text-xs mt-1">Vasos de 6 Oz y 8 Oz</span>
                </div>
              )}
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 text-xs">
              <div className="bg-white border border-stone-200 rounded-xl p-3">
                <span className="font-semibold text-stone-900 block">Pedido mínimo</span>
                <span className="text-stone-600 mt-0.5 block">Desde 30 vasos servidos</span>
              </div>
              <div className="bg-white border border-stone-200 rounded-xl p-3">
                <span className="font-semibold text-stone-900 block">Con o sin alcohol</span>
                <span className="text-stone-600 mt-0.5 block">Combina tus sabores favoritos</span>
              </div>
            </div>
          </div>

          <p className="mt-5 pt-4 border-t border-stone-200/80 text-xs text-stone-500">
            Ideal para cumpleaños, grados, fiestas y reuniones. El valor del domicilio se coordina según tu ubicación.
          </p>
        </div>

        {/* Right column: Clean 3-Step Configurator */}
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-6">
            {/* Step 1: Cup Size */}
            <div>
              <label className="text-sm font-semibold text-stone-900 block mb-2.5">
                1. Elige el tamaño del vaso
              </label>
              <div className="grid grid-cols-2 gap-3">
                {(['6 Oz', '8 Oz'] as const).map((sz) => {
                  const price = sz === '6 Oz' ? 7000 : 9000;
                  const active = cupSize === sz;
                  return (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setCupSize(sz)}
                      className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                        active
                          ? 'border-zinc-900 bg-zinc-900 text-white'
                          : 'border-zinc-200 bg-zinc-50 text-zinc-900 hover:border-zinc-400'
                      }`}
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-semibold text-sm">
                          {sz === '6 Oz' ? 'Vaso 6 Onzas' : 'Vaso 8 Onzas'}
                        </span>
                        <span
                          className={`text-xs tabular-nums font-mono ${
                            active ? 'text-zinc-300' : 'text-zinc-500'
                          }`}
                        >
                          {formatCOP(price)} c/u
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Package Quantity */}
            <div>
              <label className="text-sm font-semibold text-zinc-900 block mb-2.5">
                2. Selecciona el paquete de vasos
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {EVENT_PACKAGES.map((pkg) => {
                  const active = vasosCount === pkg.vasos;
                  const pkgPrice = cupSize === '6 Oz' ? pkg.price6oz : pkg.price8oz;
                  return (
                    <button
                      key={pkg.vasos}
                      type="button"
                      onClick={() => setVasosCount(pkg.vasos)}
                      className={`px-3 py-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                        active
                          ? 'border-purple-700 bg-purple-700 text-white'
                          : 'border-zinc-200 bg-zinc-50 text-zinc-900 hover:border-zinc-400'
                      }`}
                    >
                      <div className="text-sm font-semibold tabular-nums">{pkg.vasos} vasos</div>
                      <div
                        className={`text-xs tabular-nums ${
                          active ? 'text-purple-100' : 'text-stone-500'
                        }`}
                      >
                        {formatCOP(pkgPrice)}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 3: Flavors */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <span className="text-xs font-semibold text-stone-600 uppercase tracking-wide block mb-2">
                  Sabores Sin Alcohol
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {EVENT_FLAVORS_SIN_ALCOHOL.map((fl) => {
                    const active = selectedFlavors.includes(fl);
                    return (
                      <button
                        key={fl}
                        type="button"
                        onClick={() => toggleFlavor(fl)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-stone-900 text-white border-stone-900'
                            : 'bg-white text-stone-700 border-stone-200 hover:border-stone-400'
                        }`}
                      >
                        {fl}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <span className="text-xs font-semibold text-stone-600 uppercase tracking-wide block mb-2">
                  Sabores Con Alcohol
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {EVENT_FLAVORS_CON_ALCOHOL.map((fl) => {
                    const active = selectedFlavors.includes(fl);
                    return (
                      <button
                        key={fl}
                        type="button"
                        onClick={() => toggleFlavor(fl)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-stone-900 text-white border-stone-900'
                            : 'bg-white text-stone-700 border-stone-200 hover:border-stone-400'
                        }`}
                      >
                        {fl.replace(' (con alcohol)', '')}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Summary & Add Action */}
          <div className="pt-5 border-t border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-xs text-stone-500">
                Paquete {vasosCount} vasos · {cupSize} · {selectedFlavors.length}{' '}
                {selectedFlavors.length === 1 ? 'sabor' : 'sabores'}
              </div>
              <div className="text-2xl font-bold text-stone-900 tabular-nums mt-0.5">
                {formatCOP(totalPrice)}
              </div>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-stone-900 text-white text-sm font-semibold hover:bg-stone-800 active:scale-[0.99] transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              {justAdded ? (
                <>
                  <Check className="w-4 h-4" />
                  Paquete agregado al pedido
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  Agregar paquete al pedido
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
