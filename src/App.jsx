import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  CalendarDays,
  Clock3,
  MapPin,
  RefreshCcw,
  ShieldCheck,
  Sparkles,
  Ticket,
  Waves,
} from 'lucide-react';
import SeatMap from './components/SeatMap';
import BookingForm from './components/BookingForm';

const fallbackData = {
  stadium: {
    name: 'Riverfront Cricket Stadium',
    city: 'Ahmedabad',
    capacity: 32800,
    gatesOpen: '16:30',
    parking: 'West Plaza',
    contact: '+1 (555) 019-2408',
  },
  match: {
    title: 'Sunset Strikers vs Harbour Hawks',
    format: 'T20 Night Match',
    round: 'Championship Round 8',
    date: '2026-04-18',
    time: '19:30',
    gates: '16:30',
    note: 'Book early for the upper tier sunset view and family enclosure.',
  },
  amenities: [
    'Fast entry lanes with QR scanning',
    'Family stands with easier stair access',
    'Refill stations and covered concourses',
    'Parking at the West Plaza with shuttle service',
  ],
  faqs: [
    {
      question: 'How many seats can I book at once?',
      answer: 'You can book up to 6 seats in a single reservation.',
    },
    {
      question: 'When do gates open?',
      answer: 'Gates open at 4:30 PM for this night match.',
    },
    {
      question: 'Can I choose exact seats?',
      answer: 'Yes. Tap any available seat on the map and the selection will lock into your booking.',
    },
  ],
  seats: [],
};

const formatCurrency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

const formatMatchDate = new Intl.DateTimeFormat('en-US', {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});

function buildFallbackSeats() {
  const rows = [
    { row: 'A', category: 'premium', price: 149 },
    { row: 'B', category: 'premium', price: 149 },
    { row: 'C', category: 'standard', price: 109 },
    { row: 'D', category: 'standard', price: 109 },
    { row: 'E', category: 'standard', price: 109 },
    { row: 'F', category: 'upper', price: 79 },
    { row: 'G', category: 'upper', price: 79 },
    { row: 'H', category: 'upper', price: 79 },
  ];
  const booked = new Set(['A3', 'A4', 'B8', 'C2', 'D11', 'E1', 'F6', 'G7', 'H4']);
  return rows.flatMap(({ row, category, price }) =>
    Array.from({ length: 12 }, (_, index) => {
      const number = index + 1;
      const id = `${row}${number}`;
      return {
        id,
        row,
        number,
        category,
        price,
        status: booked.has(id) ? 'booked' : 'available',
      };
    }),
  );
}

function StatCard({ icon: Icon, label, value, detail }) {
  return (
    <div className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-500/15 text-brand-200 ring-1 ring-brand-300/20">
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-slate-400">{label}</p>
          <p className="mt-1 text-lg font-semibold text-white">{value}</p>
        </div>
      </div>
      <p className="mt-3 text-sm leading-relaxed text-slate-300">{detail}</p>
    </div>
  );
}

export default function App() {
  const [data, setData] = useState(() => ({
    ...fallbackData,
    seats: buildFallbackSeats(),
  }));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedSeatIds, setSelectedSeatIds] = useState([]);
  const [form, setForm] = useState({ name: '', email: '', phone: '' });
  const [submitting, setSubmitting] = useState(false);
  const [booking, setBooking] = useState(null);

  useEffect(() => {
    let active = true;

    async function loadData() {
      try {
        const response = await fetch('/api/stadium');
        if (!response.ok) {
          throw new Error('Unable to load live stadium data.');
        }
        const payload = await response.json();
        if (!active) return;
        setData({
          ...fallbackData,
          ...payload,
          seats: payload.seats?.length ? payload.seats : buildFallbackSeats(),
        });
        setError('');
      } catch (fetchError) {
        if (!active) return;
        setData((current) => ({
          ...current,
          seats: current.seats.length ? current.seats : buildFallbackSeats(),
        }));
        setError('Live seat data is unavailable, so the booking page is using the built-in stadium map.');
      } finally {
        if (active) setLoading(false);
      }
    }

    loadData();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!data.seats.length) {
      return;
    }
    if (booking) {
      return;
    }

    setSelectedSeatIds((current) => {
      const availableIds = new Set(data.seats.filter((seat) => seat.status === 'available').map((seat) => seat.id));
      const kept = current.filter((seatId) => availableIds.has(seatId));
      if (kept.length > 0) {
        return kept;
      }
      return data.seats
        .filter((seat) => seat.category === 'premium' && seat.status === 'available')
        .slice(0, 2)
        .map((seat) => seat.id);
    });
  }, [booking, data.seats]);

  const selectedSeats = data.seats.filter((seat) => selectedSeatIds.includes(seat.id));
  const totalPrice = selectedSeats.reduce((sum, seat) => sum + seat.price, 0);
  const availableCount = data.seats.filter((seat) => seat.status === 'available').length;
  const bookedCount = data.seats.length - availableCount;

  function toggleSeat(seatId) {
    setBooking(null);
    const seat = data.seats.find((item) => item.id === seatId);
    if (!seat || seat.status !== 'available') {
      return;
    }
    setSelectedSeatIds((current) =>
      current.includes(seatId) ? current.filter((item) => item !== seatId) : [...current, seatId],
    );
  }

  function handleChange(event) {
    setBooking(null);
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          seatIds: selectedSeatIds,
        }),
      });
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error || 'Booking failed.');
      }

      setBooking(payload.booking);
      setForm({ name: '', email: '', phone: '' });
      setSelectedSeatIds([]);
      setData((current) => ({
        ...current,
        seats: current.seats.map((seat) =>
          selectedSeatIds.includes(seat.id) ? { ...seat, status: 'booked' } : seat,
        ),
      }));
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(35,96,74,0.35)_0%,_rgba(7,17,26,0.95)_38%,_#04070d_100%)]">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute left-[-8rem] top-[-8rem] h-72 w-72 rounded-full bg-brand-500/20 blur-3xl" />
        <div className="absolute right-[-6rem] top-28 h-72 w-72 rounded-full bg-field-500/15 blur-3xl" />
        <div className="absolute bottom-[-8rem] left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-sky-400/10 blur-3xl" />
      </div>

      <header className="relative z-10 px-4 pt-4 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-6xl items-center justify-between rounded-full border border-white/10 bg-white/5 px-4 py-3 backdrop-blur">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-500 text-slate-950 shadow-lg shadow-brand-500/25">
              <Ticket className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">{data.stadium.name}</p>
              <p className="text-xs text-slate-400">{data.stadium.city}</p>
            </div>
          </div>
          <a
            href="#book"
            className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-white px-4 text-sm font-semibold text-slate-950 transition hover:bg-slate-100 active:scale-[0.98]"
          >
            Book now
          </a>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
        <section className="grid gap-8 lg:grid-cols-[1.15fr_.85fr] lg:items-end">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="space-y-6"
          >
            <span className="inline-flex items-center gap-2 rounded-full bg-brand-500/15 px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-brand-200 ring-1 ring-brand-300/20">
              <Sparkles className="h-3.5 w-3.5" />
              Live seat booking
            </span>
            <div className="space-y-4">
              <h1 className="max-w-xl text-4xl font-bold tracking-tight text-balance text-white sm:text-5xl">
                Book your seat under the floodlights at Riverfront Cricket Stadium.
              </h1>
              <p className="max-w-2xl text-lg leading-relaxed text-slate-300">
                Choose a seat, confirm your details, and secure matchnight tickets for the most electric T20 atmosphere in the city.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <a
                href="#book"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-brand-500 px-5 text-sm font-semibold text-slate-950 shadow-lg shadow-brand-500/25 transition hover:bg-brand-400 active:scale-[0.98]"
              >
                Reserve seats
                <RefreshCcw className="h-4 w-4" />
              </a>
              <a
                href="#seats"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-white/5 px-5 text-sm font-semibold text-white ring-1 ring-white/10 transition hover:bg-white/10 active:scale-[0.98]"
              >
                View seating
                <MapPin className="h-4 w-4" />
              </a>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <StatCard
                icon={CalendarDays}
                label="Match date"
                value={formatMatchDate.format(new Date(data.match.date))}
                detail={`${data.match.format} · ${data.match.round}`}
              />
              <StatCard
                icon={Clock3}
                label="First ball"
                value={data.match.time}
                detail={`Gates open at ${data.match.gates}`}
              />
              <StatCard
                icon={ShieldCheck}
                label="Availability"
                value={`${availableCount} open`}
                detail={`${bookedCount} seats already locked in`}
              />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.1 }}
            className="rounded-3xl border border-white/10 bg-slate-950/75 p-5 shadow-2xl backdrop-blur"
          >
            <div className="rounded-2xl bg-gradient-to-br from-brand-500/20 via-white/5 to-field-500/15 p-5 ring-1 ring-white/10">
              <p className="text-xs uppercase tracking-[0.3em] text-brand-200">Tonight's fixture</p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-white">{data.match.title}</h2>
              <p className="mt-2 text-sm text-slate-300">{data.match.note}</p>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl bg-slate-950/60 p-4 ring-1 ring-white/10">
                  <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Venue</p>
                  <p className="mt-2 text-base font-semibold text-white">{data.stadium.name}</p>
                  <p className="mt-1 text-sm text-slate-300">{data.stadium.city}</p>
                </div>
                <div className="rounded-2xl bg-slate-950/60 p-4 ring-1 ring-white/10">
                  <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Parking</p>
                  <p className="mt-2 text-base font-semibold text-white">{data.stadium.parking}</p>
                  <p className="mt-1 text-sm text-slate-300">Contact {data.stadium.contact}</p>
                </div>
              </div>
            </div>

            <div className="mt-5 grid gap-3">
              <div className="flex items-start gap-3 rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
                <Waves className="mt-0.5 h-5 w-5 shrink-0 text-field-200" />
                <p className="text-sm leading-relaxed text-slate-300">{data.amenities[0]}</p>
              </div>
              <div className="flex items-start gap-3 rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-brand-200" />
                <p className="text-sm leading-relaxed text-slate-300">{data.amenities[1]}</p>
              </div>
            </div>
          </motion.div>
        </section>

        {error ? (
          <div className="mt-6 rounded-2xl border border-brand-300/20 bg-brand-500/10 px-4 py-3 text-sm text-brand-100">
            {error}
          </div>
        ) : null}

        <section id="book" className="mt-8">
          <div className="grid gap-6 lg:grid-cols-[1.25fr_.9fr]">
            <div id="seats">
              <SeatMap
                seats={data.seats}
                selectedSeatIds={selectedSeatIds}
                onToggleSeat={toggleSeat}
                loading={loading}
              />
            </div>
            <BookingForm
              form={form}
              onChange={handleChange}
              onSubmit={handleSubmit}
              submitting={submitting}
              selectedSeats={selectedSeatIds}
              totalPrice={formatCurrency.format(totalPrice)}
              booking={booking}
              error={error}
              availableCount={availableCount}
              match={data.match}
            />
          </div>
        </section>

        <section className="mt-8 grid gap-4 md:grid-cols-3">
          {data.amenities.map((item) => (
            <div key={item} className="rounded-3xl bg-white/5 p-5 ring-1 ring-white/10">
              <p className="text-sm font-semibold text-white">{item}</p>
            </div>
          ))}
        </section>

        <section className="mt-8 grid gap-4 rounded-3xl bg-slate-950/70 p-5 ring-1 ring-white/10 md:grid-cols-3">
          {data.faqs.map((faq) => (
            <div key={faq.question} className="space-y-2">
              <p className="text-sm font-semibold text-white">{faq.question}</p>
              <p className="text-sm leading-relaxed text-slate-300">{faq.answer}</p>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}
