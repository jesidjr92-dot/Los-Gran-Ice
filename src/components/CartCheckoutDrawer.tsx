import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { CartItem, WHATSAPP_NUMBERS, formatCOP } from '../data/catalog';

interface CartCheckoutDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQty: (cartKey: string, delta: number) => void;
  onSetQty: (cartKey: string, qty: number) => void;
  onRemoveItem: (cartKey: string) => void;
  onClearCart: () => void;
}

type DestinationMode = 'oficial' | 'custom';

export const CartCheckoutDrawer: React.FC<CartCheckoutDrawerProps> = ({
  isOpen,
  onClose,
  items,
  onUpdateQty,
  onSetQty,
  onRemoveItem,
  onClearCart,
}) => {
  const [step, setStep] = useState<'cart' | 'checkout' | 'sent'>('cart');

  // Customer order details
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [deliveryType, setDeliveryType] = useState<'Domicilio' | 'Recoger en punto'>('Domicilio');
  const [paymentMethod, setPaymentMethod] = useState<
    'Nequi' | 'Daviplata' | 'Transferencia' | 'Efectivo contra entrega'
  >('Nequi');
  const [notes, setNotes] = useState('');

  // WhatsApp destination selector
  const hasEventItems = items.some((i) => i.isEventPackage);
  const [destinationMode, setDestinationMode] = useState<DestinationMode>('oficial');
  const [customWhatsapp, setCustomWhatsapp] = useState('');
  const [copied, setCopied] = useState(false);

  const totalUnits = useMemo(
    () => items.reduce((acc, item) => acc + item.quantity, 0),
    [items]
  );

  const totalAmount = useMemo(
    () => items.reduce((acc, item) => acc + item.price * item.quantity, 0),
    [items]
  );

  const sanitizePhone = (raw: string): string => {
    const digits = raw.replace(/\D/g, '');
    if (!digits) return '';
    if (digits.length === 10 && digits.startsWith('3')) {
      return `57${digits}`;
    }
    return digits;
  };

  const activeTargetWhatsapp = useMemo(() => {
    if (destinationMode === 'oficial') return WHATSAPP_NUMBERS.oficial.raw;
    const customSanitized = sanitizePhone(customWhatsapp || customerPhone);
    return customSanitized || WHATSAPP_NUMBERS.oficial.raw;
  }, [destinationMode, customWhatsapp, customerPhone]);

  const orderMessage = useMemo(() => {
    const now = new Date();
    const dateStr = now.toLocaleDateString('es-CO', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
    const orderCode = `GI-${String(now.getTime()).slice(-5)}`;

    const lines: string[] = [
      `*NUEVO PEDIDO LOS GRAN' ICE — ${orderCode}*`,
      `Fecha: ${dateStr}`,
      '',
      '*DATOS DEL CLIENTE*',
      `• Nombre: ${customerName.trim() || 'Por confirmar'}`,
      `• Teléfono / WhatsApp: ${customerPhone.trim() || 'Por confirmar'}`,
      `• Modalidad: ${deliveryType}`,
    ];

    if (deliveryType === 'Domicilio') {
      lines.push(`• Ciudad / Barrio: ${city.trim() || 'Por confirmar'}`);
      lines.push(`• Dirección: ${address.trim() || 'Por confirmar'}`);
    }
    lines.push(`• Método de pago: ${paymentMethod}`);
    if (notes.trim()) {
      lines.push(`• Notas: ${notes.trim()}`);
    }

    lines.push('', '*DETALLE DEL PEDIDO*');

    items.forEach((item, index) => {
      const subtotal = formatCOP(item.price * item.quantity);
      const variantText = item.variant ? ` (${item.variant})` : '';
      if (item.isEventPackage && item.eventDetails) {
        lines.push(`${index + 1}. *${item.name}* — ${subtotal}`);
        lines.push(
          `   Línea: ${item.eventDetails.hasAlcohol ? 'Con Alcohol' : 'Sin Alcohol'} · Vaso ${item.eventDetails.cupSize} (${formatCOP(item.eventDetails.unitPrice)} c/u) × ${item.eventDetails.vasosCount} vasos`
        );
        lines.push(`   Sabores: ${item.eventDetails.flavors.join(', ')}`);
      } else {
        lines.push(`${index + 1}. *${item.name}*${variantText} [${item.size}]`);
        lines.push(
          `   Cant: ${item.quantity} × ${formatCOP(item.price)} = ${subtotal}`
        );
      }
    });

    lines.push(
      '',
      `*TOTAL DEL PEDIDO: ${formatCOP(totalAmount)}*`,
      hasEventItems
        ? '_Nota: El valor del domicilio para eventos se coordina según ubicación y distancia._'
        : '_Quedo atento a la confirmación para coordinar el envío._'
    );

    return lines.join('\n');
  }, [
    customerName,
    customerPhone,
    deliveryType,
    city,
    address,
    paymentMethod,
    notes,
    items,
    totalAmount,
    hasEventItems,
  ]);

  const whatsappUrl = `https://wa.me/${activeTargetWhatsapp}?text=${encodeURIComponent(
    orderMessage
  )}`;

  const canSubmit =
    items.length > 0 &&
    customerName.trim().length >= 2 &&
    customerPhone.trim().length >= 7 &&
    (deliveryType === 'Recoger en punto' || address.trim().length >= 4) &&
    (destinationMode !== 'custom' || sanitizePhone(customWhatsapp || customerPhone).length >= 10);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(orderMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked in some environments
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-zinc-950/40 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer Panel */}
      <aside
        className="relative z-10 w-full max-w-lg bg-white h-full flex flex-col border-l border-zinc-200 shadow-2xl"
        aria-label="Carrito y finalizar pedido"
      >
        {/* Drawer Header */}
        <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('cart')}
                className="p-1.5 -ml-1.5 rounded-lg text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 transition-colors cursor-pointer"
                aria-label="Volver al carrito"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <div>
              <h2 className="text-base font-semibold text-zinc-900">
                {step === 'cart' && `Tu pedido (${totalUnits})`}
                {step === 'checkout' && 'Datos para envío por WhatsApp'}
                {step === 'sent' && 'Pedido preparado'}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 transition-colors cursor-pointer"
            aria-label="Cerrar carrito"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-12 h-12 rounded-full bg-zinc-100 flex items-center justify-center text-zinc-500 mb-4">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <p className="text-sm font-medium text-zinc-900">Tu pedido está vacío</p>
              <p className="text-xs text-zinc-500 mt-1 max-w-xs">
                Explora nuestros líquidos con y sin licor o arma tu paquete de vasos para eventos.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-5 px-4 py-2 rounded-lg bg-zinc-900 text-white text-xs font-medium hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                Explorar catálogo
              </button>
            </div>
          ) : step === 'cart' ? (
            <div className="space-y-4">

              <ul className="divide-y divide-zinc-200">
                {items.map((item) => (
                  <li key={item.cartKey} className="py-4 first:pt-0">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs text-zinc-500">
                          {item.categoryLabel}
                        </p>
                        <p className="text-sm font-semibold text-zinc-900 mt-0.5">
                          {item.name}
                          {item.variant ? ` — ${item.variant}` : ''}
                        </p>
                        {item.isEventPackage && item.eventDetails && (
                          <p className="text-xs text-zinc-500 mt-1">
                            Sabores: {item.eventDetails.flavors.join(', ')}
                          </p>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.cartKey)}
                        className="p-1.5 text-zinc-400 hover:text-red-600 transition-colors cursor-pointer"
                        aria-label={`Eliminar ${item.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center border border-zinc-200 rounded-lg bg-neutral-50">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.cartKey, -1)}
                          className="w-8 h-8 flex items-center justify-center text-zinc-700 hover:bg-zinc-200/60 rounded-l-lg transition-colors cursor-pointer"
                          aria-label="Disminuir cantidad"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-9 text-center text-xs font-semibold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.cartKey, 1)}
                          className="w-8 h-8 flex items-center justify-center text-zinc-700 hover:bg-zinc-200/60 rounded-r-lg transition-colors cursor-pointer"
                          aria-label="Aumentar cantidad"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="text-right">
                        <div className="text-sm font-semibold text-zinc-900 tabular-nums">
                          {formatCOP(item.price * item.quantity)}
                        </div>
                        {item.quantity > 1 && (
                          <div className="text-xs text-zinc-500 tabular-nums">
                            {formatCOP(item.price)} c/u
                          </div>
                        )}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ) : step === 'checkout' ? (
            <div className="space-y-4">
              {/* Customer Name & Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">
                    Nombre completo *
                  </label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Ej. Laura Gómez"
                    className="w-full px-3 py-2.5 rounded-xl border border-zinc-200 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">
                    Tu WhatsApp / Teléfono *
                  </label>
                  <input
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="Ej. 300 123 4567"
                    className="w-full px-3 py-2.5 rounded-xl border border-zinc-200 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-900"
                  />
                </div>
              </div>

              {/* Delivery Type */}
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                  Modalidad de entrega
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(['Domicilio', 'Recoger en punto'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setDeliveryType(mode)}
                      className={`py-2 px-3 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                        deliveryType === mode
                          ? 'bg-zinc-900 text-white border-zinc-900'
                          : 'bg-white text-zinc-700 border-zinc-200 hover:border-zinc-400'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

              {deliveryType === 'Domicilio' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-zinc-700 mb-1">
                      Ciudad / Barrio
                    </label>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Ej. Medellín · Laureles"
                      className="w-full px-3 py-2.5 rounded-xl border border-zinc-200 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-zinc-700 mb-1">
                      Dirección de entrega *
                    </label>
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Ej. Cra 70 # 42-15"
                      className="w-full px-3 py-2.5 rounded-xl border border-zinc-200 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-900"
                    />
                  </div>
                </div>
              )}

              {/* Payment method */}
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                  Método de pago preferido
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      'Nequi',
                      'Daviplata',
                      'Transferencia',
                      'Efectivo contra entrega',
                    ] as const
                  ).map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setPaymentMethod(method)}
                      className={`py-2 px-3 rounded-xl border text-xs font-medium transition-colors text-left cursor-pointer ${
                        paymentMethod === method
                          ? 'bg-zinc-900 text-white border-zinc-900'
                          : 'bg-white text-zinc-700 border-zinc-200 hover:border-zinc-400'
                      }`}
                    >
                      {method}
                    </button>
                  ))}
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">
                  Observaciones / Fecha del evento (opcional)
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Indicaciones de entrega, hora del evento o sabores específicos..."
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-900 resize-none"
                />
              </div>

              {/* WhatsApp Destination Picker */}
              <div className="p-3.5 rounded-xl bg-neutral-50 border border-zinc-200 space-y-2.5">
                <span className="block text-xs font-semibold text-zinc-900">
                  Enviar pedido al WhatsApp de:
                </span>
                <div className="grid grid-cols-1 gap-1.5">
                  <label className="flex items-center gap-2.5 text-xs text-zinc-800 cursor-pointer py-1">
                    <input
                      type="radio"
                      name="wa-dest"
                      checked={destinationMode === 'oficial'}
                      onChange={() => setDestinationMode('oficial')}
                      className="accent-zinc-900"
                    />
                    <span>
                      <strong>{WHATSAPP_NUMBERS.oficial.label}</strong> ·{' '}
                      {WHATSAPP_NUMBERS.oficial.display}
                    </span>
                  </label>
                  <label className="flex items-center gap-2.5 text-xs text-zinc-800 cursor-pointer py-1">
                    <input
                      type="radio"
                      name="wa-dest"
                      checked={destinationMode === 'custom'}
                      onChange={() => {
                        setDestinationMode('custom');
                        if (!customWhatsapp && customerPhone) {
                          setCustomWhatsapp(customerPhone);
                        }
                      }}
                      className="accent-zinc-900"
                    />
                    <span>
                      <strong>Mi WhatsApp / Otro número</strong> (recibir o enviar a número propio)
                    </span>
                  </label>
                </div>

                {destinationMode === 'custom' && (
                  <div className="pt-1 flex gap-2">
                    <input
                      type="tel"
                      value={customWhatsapp}
                      onChange={(e) => setCustomWhatsapp(e.target.value)}
                      placeholder="Número con indicativo (ej. 573001234567)"
                      className="flex-1 px-3 py-2 rounded-lg border border-zinc-200 bg-white text-xs text-zinc-900 focus:outline-none focus:border-zinc-900"
                    />
                    {customerPhone && (
                      <button
                        type="button"
                        onClick={() => setCustomWhatsapp(customerPhone)}
                        className="px-2.5 py-2 rounded-lg border border-zinc-200 bg-white text-xs font-medium text-zinc-700 hover:bg-zinc-100 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Usar el mío
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Message Preview */}
              <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3.5">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-zinc-600">
                    Vista previa del mensaje
                  </span>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1 text-xs font-medium text-zinc-700 hover:text-zinc-900 cursor-pointer"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? 'Copiado' : 'Copiar'}
                  </button>
                </div>
                <pre className="text-[11px] leading-relaxed text-zinc-700 whitespace-pre-wrap font-mono max-h-40 overflow-y-auto">
                  {orderMessage}
                </pre>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center py-10 space-y-4">
              <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <Check className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-zinc-900">
                  Pedido listo en WhatsApp
                </h3>
                <p className="text-xs text-zinc-600 mt-1 max-w-xs">
                  Se abrió la conversación de WhatsApp con toda la lista de productos y tus datos detallados.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  Abrir WhatsApp de nuevo
                </a>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-zinc-200 text-xs font-medium text-zinc-800 hover:bg-zinc-50 transition-colors cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  {copied ? 'Copiado' : 'Copiar resumen'}
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  onClearCart();
                  setStep('cart');
                  onClose();
                }}
                className="text-xs text-zinc-500 hover:text-zinc-900 underline pt-3 cursor-pointer"
              >
                Vaciar carrito y volver al catálogo
              </button>
            </div>
          )}
        </div>

        {/* Drawer Footer */}
        {items.length > 0 && step !== 'sent' && (
          <div className="px-6 py-4 border-t border-zinc-200 bg-white shrink-0 space-y-3">
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-zinc-600">Total estimado</span>
              <span className="text-xl font-bold text-zinc-900 tabular-nums">
                {formatCOP(totalAmount)}
              </span>
            </div>

            {step === 'cart' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full py-3 px-4 rounded-xl bg-zinc-900 text-white text-sm font-semibold hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                Finalizar compra por WhatsApp
              </button>
            ) : (
              <div className="space-y-2">
                {!canSubmit && (
                  <p className="text-xs text-zinc-500 text-center">
                    Completa tu nombre, WhatsApp y dirección para habilitar el envío.
                  </p>
                )}
                {canSubmit ? (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setStep('sent')}
                    className="w-full py-3 px-4 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition-colors flex items-center justify-center gap-2"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Enviar pedido por WhatsApp
                  </a>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="w-full py-3 px-4 rounded-xl bg-zinc-200 text-zinc-500 text-sm font-semibold cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Enviar pedido por WhatsApp
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </aside>
    </div>
  );
};
