import React, { useState } from 'react';
import { formatPrice } from '../../services/productsRepository';
import { createStoreOrder } from '../../services/ordersRepository';

export const CHECKOUT_FORM_ID = 'checkout-form';

const fieldClass =
  'w-full rounded-xl border border-emerald-200 bg-white px-3.5 py-2.5 text-sm text-emerald-950 placeholder:text-zinc-400 outline-none transition-colors focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20';

const Label = ({ htmlFor, children, optional }) => (
  <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-semibold text-emerald-950">
    {children}
    {optional && <span className="ml-1 font-normal text-zinc-400">(opcional)</span>}
  </label>
);

/**
 * Datos del cliente para generar el pedido en el CRM.
 * El botón de envío vive en el pie del carrito y apunta a este formulario por su id.
 */
const CheckoutForm = ({ cart, total, onSubmitting, onSuccess }) => {
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    delivery: 'pickup',
    address: '',
    notes: '',
  });
  const [website, setWebsite] = useState(''); // campo trampa para robots
  const [error, setError] = useState('');

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.name.trim().length < 2) return setError('Escribí tu nombre.');
    if (form.phone.replace(/\D/g, '').length < 8) {
      return setError('Revisá el teléfono: tiene que tener al menos 8 números.');
    }
    if (form.delivery === 'shipping' && form.address.trim().length < 5) {
      return setError('Escribí la dirección de envío.');
    }

    onSubmitting?.(true);
    try {
      const result = await createStoreOrder({ cart, customer: form, website });
      onSuccess?.({ ...result, name: form.name.trim().split(' ')[0] });
    } catch (err) {
      setError(err.message);
    } finally {
      onSubmitting?.(false);
    }
  };

  return (
    <form id={CHECKOUT_FORM_ID} onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="rounded-2xl bg-emerald-50/70 p-4 text-sm text-emerald-900">
        <p className="font-semibold">
          {cart.length} {cart.length === 1 ? 'producto' : 'productos'} · {formatPrice(total)}
        </p>
        <p className="mt-1 text-emerald-800/80">
          No pagás ahora. Te contactamos para confirmar el pedido y coordinar el pago y la entrega.
        </p>
      </div>

      <div>
        <Label htmlFor="co-name">Nombre y apellido</Label>
        <input id="co-name" autoComplete="name" required maxLength={80} value={form.name} onChange={set('name')} className={fieldClass} placeholder="Ej: Sofía Pérez" />
      </div>

      <div>
        <Label htmlFor="co-phone">Teléfono</Label>
        <input id="co-phone" type="tel" inputMode="tel" autoComplete="tel" required maxLength={25} value={form.phone} onChange={set('phone')} className={fieldClass} placeholder="Ej: 358 412 3456" />
      </div>

      <div>
        <Label htmlFor="co-email" optional>Email</Label>
        <input id="co-email" type="email" autoComplete="email" maxLength={120} value={form.email} onChange={set('email')} className={fieldClass} placeholder="tu@email.com" />
      </div>

      <fieldset>
        <legend className="mb-1.5 text-sm font-semibold text-emerald-950">Entrega</legend>
        <div className="grid grid-cols-2 gap-2">
          {[
            { id: 'pickup', label: 'Retiro', hint: 'En Río Cuarto' },
            { id: 'shipping', label: 'Envío', hint: 'Te pasamos el costo' },
          ].map((opt) => {
            const active = form.delivery === opt.id;
            return (
              <label
                key={opt.id}
                className={`cursor-pointer rounded-xl border px-3.5 py-2.5 transition-colors ${
                  active ? 'border-emerald-600 bg-emerald-50 ring-2 ring-emerald-500/20' : 'border-emerald-200 bg-white hover:border-emerald-400'
                }`}
              >
                <input type="radio" name="delivery" value={opt.id} checked={active} onChange={set('delivery')} className="sr-only" />
                <span className="block text-sm font-semibold text-emerald-950">{opt.label}</span>
                <span className="block text-xs text-zinc-500">{opt.hint}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {form.delivery === 'shipping' && (
        <div>
          <Label htmlFor="co-address">Dirección de envío</Label>
          <input id="co-address" autoComplete="street-address" maxLength={200} value={form.address} onChange={set('address')} className={fieldClass} placeholder="Calle, número, ciudad" />
        </div>
      )}

      <div>
        <Label htmlFor="co-notes" optional>Notas</Label>
        <textarea id="co-notes" rows={2} maxLength={500} value={form.notes} onChange={set('notes')} className={fieldClass} placeholder="Algo que debamos saber del pedido" />
      </div>

      {/* Campo trampa: invisible para personas, los robots lo completan */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="co-website">Sitio web</label>
        <input id="co-website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
      </div>

      {error && (
        <p role="alert" className="rounded-xl bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-700">
          {error}
        </p>
      )}
    </form>
  );
};

export default CheckoutForm;
