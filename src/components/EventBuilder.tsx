import React, { useState } from 'react';
import {
  Check,
  GlassWater,
  PartyPopper,
  Plus,
  Sparkles,
  Wine,
} from 'lucide-react';
import {
  EVENT_FLAVORS_CON_ALCOHOL,
  EVENT_FLAVORS_SIN_ALCOHOL,
  EVENT_PRICING,
  EVENT_VASOS_OPTIONS,
  EventDrinkType,
  STUDIO_IMAGES,
  formatCOP,
} from '../data/catalog';

interface EventBuilderProps {
  onAddEventPackage: (payload: {
    hasAlcohol: boolean;
    cupSize: '6 Oz' | '8 Oz';
    vasosCount: number;
    unitPrice: number;
    totalPrice: number;
    flavors: string[];
  }) => void;
}

export const EventBuilder: React.FC<EventBuilderProps> = ({ onAddEventPackage }) => {
  const [drinkType, setDrinkType] = useState<EventDrinkType>('sin-alcohol');
  const [cupSize, setCupSize] = useState<'6 Oz' | '8 Oz'>('6 Oz');
  const [vasosCount, setVasosCount] = useState<number>(30);
  const [selectedSinFlavors, setSelectedSinFlavors] = useState<string[]>([
    EVENT_FLAVORS_SIN_ALCOHOL[0].value,
    EVENT_FLAVORS_SIN_ALCOHOL[2].value,
  ]);
  const [selectedConFlavors, setSelectedConFlavors] = useState<string[]>([
    EVENT_FLAVORS_CON_ALCOHOL[0].value,
    EVENT_FLAVORS_CON_ALCOHOL[2].value,
  ]);
  const [imgError, setImgError] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const hasAlcohol = drinkType === 'con-alcohol';
  const pricing = EVENT_PRICING[drinkType];
  const unitPrice = cupSize === '6 Oz' ? pricing.price6oz : pricing.price8oz;
  const totalPrice = vasosCount * unitPrice;

  const availableFlavors = hasAlcohol
    ? EVENT_FLAVORS_CON_ALCOHOL
    : EVENT_FLAVORS_SIN_ALCOHOL;
  const selectedFlavors = hasAlcohol ? selectedConFlavors : selectedSinFlavors;

  const toggleFlavor = (flavorValue: string) => {
    const updater = (prev: string[]) => {
      if (prev.includes(flavorValue)) {
        return prev.length > 1 ? prev.filter((f) => f !== flavorValue) : prev;
      }
      return [...prev, flavorValue];
    };
    if (hasAlcohol) {
      setSelectedConFlavors(updater);
    } else {
      setSelectedSinFlavors(updater);
    }
  };

  const handleAdd = () => {
    onAddEventPackage({
      hasAlcohol,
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
      className="bg-white border border-zinc-200 rounded-3xl overflow-hidden shadow-sm"
    >
      {/* Bold High-Impact Spotlight Banner */}
      <div className="px-6 sm:px-8 py-6 bg-gradient-to-r from-zinc-950 via-zinc-900 to-purple-950 text-white border-b border-zinc-800 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-purple-300">
            <PartyPopper className="w-4 h-4" />
            Servicio Especial · Eventos y Celebraciones
          </span>
          <h2 className="mt-1.5 text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            Arma tu Paquete de Granizados para Eventos
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-zinc-300 max-w-xl">
            Personaliza si los quieres sin alcohol o con alcohol, elige el tamaño del vaso, la cantidad y tus sabores favoritos.
          </p>
        </div>

        {/* Dynamic Live Rate Comparison Pills */}
        <div className="grid grid-cols-2 gap-2.5 shrink-0 text-xs">
          <button
            type="button"
            onClick={() => setDrinkType('sin-alcohol')}
            className={`text-left rounded-2xl px-3.5 py-2.5 border transition-all cursor-pointer ${
              !hasAlcohol
                ? 'bg-purple-700 border-purple-400 text-white shadow-md shadow-purple-950/50'
                : 'bg-zinc-900/80 border-zinc-700 text-zinc-300 hover:border-zinc-500'
            }`}
          >
            <span className="font-bold block">Sin Alcohol</span>
            <span className="text-[11px] opacity-90 tabular-nums">
              6 Oz $7.000 · 8 Oz $9.000
            </span>
          </button>

          <button
            type="button"
            onClick={() => setDrinkType('con-alcohol')}
            className={`text-left rounded-2xl px-3.5 py-2.5 border transition-all cursor-pointer ${
              hasAlcohol
                ? 'bg-purple-700 border-purple-400 text-white shadow-md shadow-purple-950/50'
                : 'bg-zinc-900/80 border-zinc-700 text-zinc-300 hover:border-zinc-500'
            }`}
          >
            <span className="font-bold block">Con Alcohol</span>
            <span className="text-[11px] opacity-90 tabular-nums">
              6 Oz $9.000 · 8 Oz $11.000
            </span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Left Column: Event Visual Showcase + Value Props */}
        <div className="lg:col-span-4 bg-zinc-50 p-6 sm:p-7 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-zinc-200">
          <div>
            <div className="relative rounded-2xl overflow-hidden border border-zinc-200 bg-[#F5EFE6] aspect-[4/3] shadow-xs">
              {!imgError ? (
                <img
                  src={STUDIO_IMAGES.eventos}
                  alt="Vasos servidos Los Gran' Ice para eventos"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-zinc-500 p-6 text-center">
                  <span className="text-sm font-semibold text-zinc-800">
                    Los Gran' Ice Eventos
                  </span>
                  <span className="text-xs mt-1">Vasos de 6 Oz y 8 Oz</span>
                </div>
              )}
              <div className="absolute bottom-2.5 left-2.5 right-2.5 bg-zinc-950/85 backdrop-blur-sm text-white rounded-xl px-3 py-2 flex items-center justify-between text-xs">
                <span className="font-semibold">
                  {hasAlcohol ? 'Línea Con Alcohol' : 'Línea Sin Alcohol'}
                </span>
                <span className="font-bold text-purple-300 tabular-nums">
                  {formatCOP(unitPrice)} / vaso
                </span>
              </div>
            </div>

            <div className="mt-4 space-y-2.5 text-xs">
              <div className="bg-white border border-zinc-200 rounded-xl p-3.5 flex items-start gap-3">
                <Sparkles className="w-4 h-4 text-purple-700 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-zinc-900 block">
                    Desde 30 hasta 100 vasos
                  </span>
                  <span className="text-zinc-600 mt-0.5 block">
                    Vasos servidos de 6 Oz y 8 Oz listos para disfrutar.
                  </span>
                </div>
              </div>

              <div className="bg-white border border-zinc-200 rounded-xl p-3.5 flex items-start gap-3">
                <PartyPopper className="w-4 h-4 text-purple-700 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-zinc-900 block">
                    Combina sabores a tu gusto
                  </span>
                  <span className="text-zinc-600 mt-0.5 block">
                    Elige uno o varios sabores para sorprender a tus invitados.
                  </span>
                </div>
              </div>
            </div>
          </div>

          <p className="mt-5 pt-4 border-t border-zinc-200 text-xs text-zinc-500 leading-relaxed">
            Ideal para cumpleaños, grados, bodas y reuniones. El domicilio se coordina según tu ubicación.
          </p>
        </div>

        {/* Right Column: Interactive 4-Step Package Configurator */}
        <div className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between gap-7">
          <div className="space-y-7">
            {/* STEP 1: FIRST CHOOSE CON ALCOHOL OR SIN ALCOHOL */}
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <label className="text-sm sm:text-base font-bold text-zinc-900 flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-purple-700 text-white text-xs font-bold inline-flex items-center justify-center">
                    1
                  </span>
                  Primero elige: ¿Sin alcohol o con alcohol?
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(
                  [
                    {
                      id: 'sin-alcohol' as const,
                      title: 'Sin Alcohol',
                      desc: 'Refrescantes y frutales · Ideal para toda ocasión',
                      rate: '6 Oz $7.000 · 8 Oz $9.000',
                      Icon: GlassWater,
                    },
                    {
                      id: 'con-alcohol' as const,
                      title: 'Con Alcohol',
                      desc: 'Coctelería frozen · Perfecta para rumbas y fiestas',
                      rate: '6 Oz $9.000 · 8 Oz $11.000',
                      Icon: Wine,
                    },
                  ] as const
                ).map(({ id, title, desc, rate, Icon }) => {
                  const active = drinkType === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setDrinkType(id)}
                      className={`relative p-4 rounded-2xl border-2 text-left transition-all cursor-pointer flex items-start gap-3.5 ${
                        active
                          ? 'border-purple-700 bg-purple-50/70 shadow-xs'
                          : 'border-zinc-200 bg-white hover:border-zinc-400'
                      }`}
                    >
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                          active
                            ? 'bg-purple-700 text-white'
                            : 'bg-zinc-100 text-zinc-700'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-base font-bold text-zinc-900">
                            {title}
                          </span>
                          <span
                            className={`w-5 h-5 rounded-full flex items-center justify-center border ${
                              active
                                ? 'bg-purple-700 border-purple-700 text-white'
                                : 'border-zinc-300 bg-white'
                            }`}
                          >
                            {active && <Check className="w-3 h-3" />}
                          </span>
                        </div>
                        <p className="text-xs text-zinc-600 mt-0.5">{desc}</p>
                        <span
                          className={`inline-block mt-2 text-xs font-bold tabular-nums ${
                            active ? 'text-purple-800' : 'text-zinc-800'
                          }`}
                        >
                          {rate}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* STEP 2: CUP SIZE */}
            <div>
              <label className="text-sm sm:text-base font-bold text-zinc-900 flex items-center gap-2 mb-3">
                <span className="w-6 h-6 rounded-full bg-zinc-900 text-white text-xs font-bold inline-flex items-center justify-center">
                  2
                </span>
                Elige el tamaño del vaso
              </label>
              <div className="grid grid-cols-2 gap-3">
                {(['6 Oz', '8 Oz'] as const).map((sz) => {
                  const price = sz === '6 Oz' ? pricing.price6oz : pricing.price8oz;
                  const active = cupSize === sz;
                  return (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setCupSize(sz)}
                      className={`p-3.5 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                        active
                          ? 'border-zinc-900 bg-zinc-900 text-white shadow-xs'
                          : 'border-zinc-200 bg-zinc-50 text-zinc-900 hover:border-zinc-400'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-sm sm:text-base">
                          {sz === '6 Oz' ? 'Vaso 6 Onzas' : 'Vaso 8 Onzas'}
                        </span>
                        <span
                          className={`text-xs sm:text-sm tabular-nums font-bold ${
                            active ? 'text-purple-300' : 'text-purple-700'
                          }`}
                        >
                          {formatCOP(price)} c/u
                        </span>
                      </div>
                      <span
                        className={`block text-[11px] mt-0.5 ${
                          active ? 'text-zinc-300' : 'text-zinc-500'
                        }`}
                      >
                        {hasAlcohol ? 'Preparado con licor' : 'Granizado sin licor'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* STEP 3: PACKAGE QUANTITY (AUTO-CALCULATED SUM) */}
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <label className="text-sm sm:text-base font-bold text-zinc-900 flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-zinc-900 text-white text-xs font-bold inline-flex items-center justify-center">
                    3
                  </span>
                  Selecciona el paquete de vasos
                </label>
                <span className="text-xs font-medium text-zinc-500 tabular-nums">
                  {formatCOP(unitPrice)} × vaso
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {EVENT_VASOS_OPTIONS.map((vasos) => {
                  const active = vasosCount === vasos;
                  const pkgPrice = vasos * unitPrice;
                  const isPopular = vasos === 50;
                  return (
                    <button
                      key={vasos}
                      type="button"
                      onClick={() => setVasosCount(vasos)}
                      className={`relative px-3.5 py-3 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                        active
                          ? 'border-purple-700 bg-purple-700 text-white shadow-sm'
                          : 'border-zinc-200 bg-zinc-50 text-zinc-900 hover:border-zinc-400'
                      }`}
                    >
                      {isPopular && (
                        <span
                          className={`block text-[10px] font-bold uppercase tracking-wider mb-0.5 ${
                            active ? 'text-purple-200' : 'text-purple-700'
                          }`}
                        >
                          Más pedido
                        </span>
                      )}
                      <div className="text-sm font-bold tabular-nums">
                        {vasos} vasos
                      </div>
                      <div
                        className={`text-xs font-semibold tabular-nums mt-0.5 ${
                          active ? 'text-purple-100' : 'text-zinc-600'
                        }`}
                      >
                        {formatCOP(pkgPrice)}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* STEP 4: HIGH-IMPACT VISUAL FLAVOR PICKER */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <label className="text-sm sm:text-base font-bold text-zinc-900 flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-purple-700 text-white text-xs font-bold inline-flex items-center justify-center">
                    4
                  </span>
                  Elige los sabores ({hasAlcohol ? 'Con Alcohol' : 'Sin Alcohol'})
                </label>
                <span className="text-xs font-semibold text-purple-700 bg-purple-50 border border-purple-200 px-2.5 py-1 rounded-lg">
                  {selectedFlavors.length}{' '}
                  {selectedFlavors.length === 1 ? 'sabor elegido' : 'sabores elegidos'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {availableFlavors.map((fl) => {
                  const active = selectedFlavors.includes(fl.value);
                  return (
                    <button
                      key={fl.id}
                      type="button"
                      onClick={() => toggleFlavor(fl.value)}
                      style={
                        active
                          ? { borderColor: fl.accentHex }
                          : undefined
                      }
                      className={`group relative rounded-2xl border-2 p-2.5 text-left transition-all cursor-pointer flex items-center gap-3 ${
                        active
                          ? 'bg-zinc-900 text-white shadow-sm'
                          : 'bg-white border-zinc-200 text-zinc-900 hover:border-zinc-400 hover:bg-zinc-50'
                      }`}
                    >
                      <div className="w-14 h-14 rounded-xl overflow-hidden bg-[#F5EFE6] border border-black/10 shrink-0">
                        <img
                          src={fl.image}
                          alt={fl.label}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                        />
                      </div>

                      <div className="min-w-0 flex-1 pr-6">
                        <div className="text-sm font-bold leading-tight truncate">
                          {fl.label}
                        </div>
                        <p
                          className={`text-[11px] mt-0.5 line-clamp-2 leading-snug ${
                            active ? 'text-zinc-300' : 'text-zinc-500'
                          }`}
                        >
                          {fl.description}
                        </p>
                      </div>

                      <span
                        className={`absolute top-2.5 right-2.5 w-5 h-5 rounded-full flex items-center justify-center border transition-colors ${
                          active
                            ? 'bg-purple-600 border-purple-400 text-white'
                            : 'bg-zinc-100 border-zinc-300 text-transparent'
                        }`}
                      >
                        <Check className="w-3 h-3" />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Bold Summary & Add Action Bar */}
          <div className="p-4 sm:p-5 rounded-2xl bg-zinc-950 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-xs text-zinc-300 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <span className="font-semibold text-purple-300">
                  {hasAlcohol ? 'Con Alcohol' : 'Sin Alcohol'}
                </span>
                <span>·</span>
                <span>
                  {vasosCount} vasos de {cupSize} ({formatCOP(unitPrice)} c/u)
                </span>
                <span>·</span>
                <span>
                  {selectedFlavors.length}{' '}
                  {selectedFlavors.length === 1 ? 'sabor' : 'sabores'}
                </span>
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold text-white tabular-nums mt-1">
                {formatCOP(totalPrice)}
              </div>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              className={`inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-sm font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                justAdded
                  ? 'bg-emerald-600 text-white'
                  : 'bg-purple-600 hover:bg-purple-500 text-white active:scale-[0.99]'
              }`}
            >
              {justAdded ? (
                <>
                  <Check className="w-4 h-4" />
                  ¡Paquete agregado al pedido!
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
