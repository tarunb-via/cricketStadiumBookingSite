import clsx from 'clsx';
import { ShieldCheck, Sparkles } from 'lucide-react';

function groupSeatsByRow(seats) {
  const rows = new Map();
  for (const seat of seats) {
    if (!rows.has(seat.row)) {
      rows.set(seat.row, []);
    }
    rows.get(seat.row).push(seat);
  }
  return [...rows.entries()];
}

function SeatButton({ seat, selected, onToggle }) {
  const isBooked = seat.status !== 'available';

  return (
    <button
      type="button"
      aria-label={`${seat.id}, ${seat.category}, ${seat.status}`}
      aria-pressed={selected}
      disabled={isBooked}
      onClick={() => onToggle(seat.id)}
      className={clsx(
        'flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-sm font-semibold transition-all duration-200',
        'shadow-sm ring-1 ring-inset',
        selected && 'bg-white text-slate-950 ring-white shadow-lg shadow-white/20',
        !selected && seat.category === 'premium' && 'bg-brand-500/20 text-brand-100 ring-brand-300/30 hover:bg-brand-500/30',
        !selected && seat.category === 'standard' && 'bg-field-500/20 text-field-100 ring-field-300/30 hover:bg-field-500/30',
        !selected && seat.category === 'upper' && 'bg-slate-500/15 text-slate-200 ring-white/10 hover:bg-slate-500/25',
        isBooked && 'cursor-not-allowed bg-slate-800/70 text-slate-500 line-through ring-white/5 hover:bg-slate-800/70',
        !isBooked && 'active:scale-[0.98]',
      )}
    >
      {seat.number}
    </button>
  );
}

export default function SeatMap({ seats, selectedSeatIds, onToggleSeat, loading }) {
  const rows = groupSeatsByRow(seats);

  return (
    <section className="rounded-3xl bg-white/5 p-4 shadow-2xl ring-1 ring-white/10 backdrop-blur sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full bg-brand-500/15 px-3 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-brand-200 ring-1 ring-brand-300/20">
            <Sparkles className="h-3.5 w-3.5" />
            Live seating
          </p>
          <h2 className="mt-3 text-2xl font-bold tracking-tight text-white">Pick your stand and seat number</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-300">
            Premium seats sit closest to the pitch, standard seats balance comfort and price, and upper tier seats open up the full stadium view.
          </p>
        </div>
        <div className="rounded-2xl bg-white/5 p-3 text-right ring-1 ring-white/10">
          <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Pitch view</p>
          <p className="mt-1 text-sm font-semibold text-white">Center line</p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2 text-xs font-medium text-slate-200">
        <span className="inline-flex items-center gap-2 rounded-full bg-brand-500/15 px-3 py-2 ring-1 ring-brand-300/20">
          <span className="h-2.5 w-2.5 rounded-full bg-brand-300" />
          Premium
        </span>
        <span className="inline-flex items-center gap-2 rounded-full bg-field-500/15 px-3 py-2 ring-1 ring-field-300/20">
          <span className="h-2.5 w-2.5 rounded-full bg-field-300" />
          Standard
        </span>
        <span className="inline-flex items-center gap-2 rounded-full bg-slate-500/15 px-3 py-2 ring-1 ring-white/10">
          <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
          Upper tier
        </span>
        <span className="inline-flex items-center gap-2 rounded-full bg-slate-800/80 px-3 py-2 ring-1 ring-white/10">
          <ShieldCheck className="h-3.5 w-3.5 text-brand-200" />
          Unavailable
        </span>
      </div>

      <div className="mt-5 overflow-x-auto pb-2">
        <div className="min-w-max space-y-3">
          <div className="mx-auto mb-4 h-3 w-[22rem] rounded-full bg-gradient-to-r from-brand-500 via-white/80 to-field-500 shadow-[0_0_28px_rgba(211,143,7,0.35)] sm:w-[30rem]" />
          {loading ? (
            <div className="rounded-2xl bg-slate-900/70 p-6 text-sm text-slate-300 ring-1 ring-white/10">
              Loading the seating chart...
            </div>
          ) : (
            rows.map(([rowLabel, rowSeats]) => (
              <div key={rowLabel} className="flex items-center gap-2">
                <div className="flex h-12 w-10 shrink-0 items-center justify-center rounded-xl bg-white/5 text-xs font-semibold uppercase tracking-[0.35em] text-slate-400 ring-1 ring-white/10">
                  {rowLabel}
                </div>
                {rowSeats.slice(0, 6).map((seat) => (
                  <SeatButton
                    key={seat.id}
                    seat={seat}
                    selected={selectedSeatIds.includes(seat.id)}
                    onToggle={onToggleSeat}
                  />
                ))}
                <div className="w-4 shrink-0 sm:w-6" />
                {rowSeats.slice(6).map((seat) => (
                  <SeatButton
                    key={seat.id}
                    seat={seat}
                    selected={selectedSeatIds.includes(seat.id)}
                    onToggle={onToggleSeat}
                  />
                ))}
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
