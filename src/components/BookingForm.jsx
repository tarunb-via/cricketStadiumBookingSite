import clsx from 'clsx';
import { ArrowRight, CheckCircle2, CircleAlert, Ticket, Users } from 'lucide-react';

function Field({ label, name, type = 'text', value, onChange, placeholder, autoComplete }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-slate-200">{label}</span>
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className="min-h-[44px] w-full rounded-xl border border-white/10 bg-slate-950/70 px-4 text-base text-white placeholder:text-slate-500 outline-none transition focus:border-brand-300 focus:ring-2 focus:ring-brand-400/30"
      />
    </label>
  );
}

export default function BookingForm({
  form,
  onChange,
  onSubmit,
  submitting,
  selectedSeats,
  totalPrice,
  booking,
  error,
  availableCount,
  match,
}) {
  return (
    <aside className="rounded-3xl bg-slate-950/85 p-4 shadow-2xl ring-1 ring-white/10 backdrop-blur sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full bg-field-500/15 px-3 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-field-200 ring-1 ring-field-300/20">
            <Ticket className="h-3.5 w-3.5" />
            Booking desk
          </p>
          <h2 className="mt-3 text-2xl font-bold tracking-tight text-white">Confirm your seats</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-300">
            Reserve a pair for the night game or fill a small row for friends and family.
          </p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
          <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Selected</p>
          <p className="mt-1 text-2xl font-bold text-white">{selectedSeats.length}</p>
          <p className="mt-1 text-sm text-slate-300">Seats in your cart</p>
        </div>
        <div className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
          <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Available</p>
          <p className="mt-1 text-2xl font-bold text-white">{availableCount}</p>
          <p className="mt-1 text-sm text-slate-300">Seats still open</p>
        </div>
      </div>

      <div className="mt-5 rounded-2xl bg-brand-500/10 p-4 ring-1 ring-brand-300/20">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-brand-200">Match</p>
            <p className="mt-1 text-sm font-semibold text-white">{match.title}</p>
          </div>
          <div className="text-right">
            <p className="text-xs uppercase tracking-[0.3em] text-brand-200">Total</p>
            <p className="mt-1 text-xl font-bold text-white">${totalPrice}</p>
          </div>
        </div>
        <p className="mt-3 text-sm text-slate-200">
          {selectedSeats.length ? selectedSeats.join(', ') : 'Tap seats on the map to add them here.'}
        </p>
      </div>

      {error ? (
        <div className="mt-5 flex items-start gap-3 rounded-2xl bg-red-500/10 p-4 text-red-100 ring-1 ring-red-400/20">
          <CircleAlert className="mt-0.5 h-5 w-5 shrink-0" />
          <p className="text-sm leading-relaxed">{error}</p>
        </div>
      ) : null}

      {booking ? (
        <div className="mt-5 rounded-2xl bg-field-500/10 p-4 ring-1 ring-field-300/20">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-field-200" />
            <div>
              <p className="text-sm font-semibold text-white">Reservation confirmed</p>
              <p className="mt-1 text-sm text-slate-200">
                Code {booking.bookingCode}. We’ve held {booking.seatIds.join(', ')} under {booking.name}.
              </p>
            </div>
          </div>
        </div>
      ) : null}

      <form className="mt-5 space-y-4" onSubmit={onSubmit}>
        <Field label="Full name" name="name" value={form.name} onChange={onChange} placeholder="Aarav Patel" autoComplete="name" />
        <Field label="Email address" name="email" type="email" value={form.email} onChange={onChange} placeholder="aarav@example.com" autoComplete="email" />
        <Field label="Phone number" name="phone" type="tel" value={form.phone} onChange={onChange} placeholder="+1 555 018 2408" autoComplete="tel" />

        <button
          type="submit"
          disabled={submitting || selectedSeats.length === 0}
          className={clsx(
            'inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-base font-semibold transition-all duration-200',
            'bg-brand-500 text-slate-950 shadow-lg shadow-brand-500/20 hover:bg-brand-400 active:scale-[0.98]',
            'disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400 disabled:shadow-none',
          )}
        >
          {submitting ? 'Reserving seats...' : 'Confirm booking'}
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>

      <div className="mt-5 grid gap-3 text-sm text-slate-300">
        <div className="flex items-center gap-3 rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
          <Users className="h-5 w-5 text-brand-200" />
          <p>Up to 6 seats per booking, with exact seat numbers locked instantly.</p>
        </div>
      </div>
    </aside>
  );
}
