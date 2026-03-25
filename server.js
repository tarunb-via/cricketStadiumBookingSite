import express from "express";
import cors from "cors";
import fs from "fs";
import path from "path";

const app = express();
app.use(cors());
app.use(express.json());

const stadium = {
  name: 'Riverfront Cricket Stadium',
  city: 'Ahmedabad',
  capacity: 32800,
  gatesOpen: '16:30',
  parking: 'West Plaza',
  contact: '+1 (555) 019-2408',
};

const match = {
  title: 'Sunset Strikers vs Harbour Hawks',
  format: 'T20 Night Match',
  round: 'Championship Round 8',
  date: '2026-04-18',
  time: '19:30',
  gates: '16:30',
  note: 'Book early for the upper tier sunset view and family enclosure.',
};

const amenities = [
  'Fast entry lanes with QR scanning',
  'Family stands with easier stair access',
  'Refill stations and covered concourses',
  'Parking at the West Plaza with shuttle service',
];

const faqs = [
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
];

const seatRows = [
  { row: 'A', category: 'premium', price: 149 },
  { row: 'B', category: 'premium', price: 149 },
  { row: 'C', category: 'standard', price: 109 },
  { row: 'D', category: 'standard', price: 109 },
  { row: 'E', category: 'standard', price: 109 },
  { row: 'F', category: 'upper', price: 79 },
  { row: 'G', category: 'upper', price: 79 },
  { row: 'H', category: 'upper', price: 79 },
];

const seededBookedSeatIds = new Set(['A3', 'A4', 'B8', 'C2', 'D11', 'E1', 'F6', 'G7', 'H4']);
const bookings = [];

function buildSeats() {
  const reservedIds = new Set(seededBookedSeatIds);
  for (const booking of bookings) {
    for (const seatId of booking.seatIds) {
      reservedIds.add(seatId);
    }
  }

  return seatRows.flatMap(({ row, category, price }) =>
    Array.from({ length: 12 }, (_, index) => {
      const number = index + 1;
      const id = `${row}${number}`;
      return {
        id,
        row,
        number,
        category,
        price,
        status: reservedIds.has(id) ? 'booked' : 'available',
      };
    }),
  );
}

function respondStadium(res) {
  const seats = buildSeats();
  res.json({
    stadium,
    match,
    amenities,
    faqs,
    seats,
    bookings,
    summary: {
      totalSeats: seats.length,
      availableSeats: seats.filter((seat) => seat.status === 'available').length,
      bookedSeats: seats.filter((seat) => seat.status === 'booked').length,
    },
  });
}

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.get('/api/stadium', (req, res) => {
  respondStadium(res);
});

app.get('/api/bookings', (req, res) => {
  res.json({ bookings });
});

app.post('/api/bookings', (req, res) => {
  const { name = '', email = '', phone = '', seatIds = [] } = req.body || {};
  const normalizedSeatIds = Array.isArray(seatIds)
    ? [...new Set(seatIds.map((seatId) => String(seatId).toUpperCase().trim()).filter(Boolean))]
    : [];
  const seats = buildSeats();
  const selectedSeats = seats.filter((seat) => normalizedSeatIds.includes(seat.id));

  if (!name.trim() || !email.trim() || !phone.trim()) {
    return res.status(400).json({ error: 'Name, email, and phone are required.' });
  }

  if (normalizedSeatIds.length === 0) {
    return res.status(400).json({ error: 'Select at least one seat.' });
  }

  if (normalizedSeatIds.length > 6) {
    return res.status(400).json({ error: 'You can book a maximum of 6 seats.' });
  }

  if (selectedSeats.length !== normalizedSeatIds.length) {
    return res.status(400).json({ error: 'One or more seats are invalid.' });
  }

  const unavailable = selectedSeats.filter((seat) => seat.status !== 'available');
  if (unavailable.length > 0) {
    return res.status(409).json({ error: `Seat ${unavailable[0].id} is no longer available.` });
  }

  const total = selectedSeats.reduce((sum, seat) => sum + seat.price, 0);
  const booking = {
    id: `BK-${Date.now().toString(36).toUpperCase()}`,
    bookingCode: `CRK-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
    name: name.trim(),
    email: email.trim(),
    phone: phone.trim(),
    seatIds: normalizedSeatIds,
    total,
    createdAt: new Date().toISOString(),
  };

  bookings.unshift(booking);
  res.status(201).json({
    booking,
    seats: selectedSeats,
    message: `Reservation confirmed for ${normalizedSeatIds.join(', ')}.`,
  });
});

app.post("/api/__via/telemetry", (req, res) => {
  const logDir = "/var/log/via";
  fs.mkdirSync(logDir, { recursive: true });
  const events = Array.isArray(req.body) ? req.body : [req.body];
  for (const event of events) {
    const line = JSON.stringify(event) + "\n";
    fs.appendFileSync(path.join(logDir, "telemetry.jsonl"), line);
    if (event.type === "error" || (event.type === "console" && event.level === "error")) {
      fs.appendFileSync(path.join(logDir, "errors.jsonl"), line);
    }
  }
  res.json({ ok: true });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Express listening on :${PORT}`));
