
import { useState } from "react";
import type { FormEvent } from "react";
import { Coffee, CalendarDays, Users } from "lucide-react";
import "./TableReservations.css";

interface CoffeeTable {
  tableId: number;
  tableNumber: number;
  capacity: number;
  name: string;
}

interface Reservation {
  reservationId: number;
  tableId: number;
  startAt: string;
  endAt: string;
  numberOfGuests: number;
  status: "Pending" | "Cancelled";
}

const tables: CoffeeTable[] = [
  { tableId: 1, tableNumber: 1, capacity: 2, name: "Cozy Corner" },
  { tableId: 2, tableNumber: 2, capacity: 4, name: "Friends' Table" },
  { tableId: 3, tableNumber: 3, capacity: 4, name: "Window Spot" },
  { tableId: 4, tableNumber: 4, capacity: 6, name: "Gathering Table" },
];

export default function TableReservations() {
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("15:00");
  const [endTime, setEndTime] = useState("17:00");
  const [guests, setGuests] = useState(2);
  const [selectedTable, setSelectedTable] =
    useState<number | null>(null);

  const [reservations, setReservations] =
    useState<Reservation[]>([]);

  const [message, setMessage] = useState("");

  const startAt = `${date}T${startTime}`;
  const endAt = `${date}T${endTime}`;

  function isAvailable(table: CoffeeTable) {
    if (guests > table.capacity) {
      return false;
    }

    return !reservations.some(
      (r) =>
        r.tableId === table.tableId &&
        r.status !== "Cancelled" &&
        startAt < r.endAt &&
        endAt > r.startAt
    );
  }

  function handleReserve(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!date || !startTime || !endTime) {
      setMessage("Please select a date and time.");
      return;
    }

    if (startTime >= endTime) {
      setMessage("End time must be after start time.");
      return;
    }

    if (new Date(startAt) <= new Date()) {
      setMessage("Please select a future date and time.");
      return;
    }

    const table = tables.find(
      (t) => t.tableId === selectedTable
    );

    if (!table || !isAvailable(table)) {
      setMessage("Please select an available table.");
      return;
    }

    const newReservation: Reservation = {
      reservationId: Date.now(),
      tableId: table.tableId,
      startAt,
      endAt,
      numberOfGuests: guests,
      status: "Pending",
    };

    setReservations((previous) => [
      ...previous,
      newReservation,
    ]);

    setSelectedTable(null);
    setMessage("Your reservation was added successfully!");
  }

  function cancelReservation(id: number) {
    setReservations((previous) =>
      previous.map((r) =>
        r.reservationId === id
          ? { ...r, status: "Cancelled" }
          : r
      )
    );

    setMessage("Your reservation was cancelled.");
  }

  return (
    <div className="reservation-page">
      <div className="reservation-hero">
        <Coffee size={38} />
        <span>YOUR LITTLE CORNER</span>
        <h1>Reserve Your Table</h1>
        <p>
          Good coffee, beautiful moments and your favorite people.
        </p>
      </div>

      <form onSubmit={handleReserve}>
        <div className="reservation-panel">
          <h2><CalendarDays size={22} /> Plan your visit</h2>

          <div className="reservation-fields">
            <label>
              Date
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </label>

            <label>
              Number of guests
              <select
                value={guests}
                onChange={(e) => setGuests(Number(e.target.value))}
              >
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={n}>
                    {n} {n === 1 ? "guest" : "guests"}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Start time
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                required
              />
            </label>

            <label>
              End time
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                required
              />
            </label>
          </div>
        </div>

        <h2>Choose your favorite spot</h2>

        <div className="reservation-tables">
          {tables.map((table) => {
            const available = isAvailable(table);

            return (
              <button
                key={table.tableId}
                type="button"
                disabled={!available}
                aria-pressed={selectedTable === table.tableId}
                className={
                  "reservation-table" +
                  (selectedTable === table.tableId && available
                    ? " selected"
                    : "")
                }
                onClick={() => {
                  setSelectedTable(table.tableId);
                  setMessage("");
                }}
              >
                <Coffee size={32} />
                <h3>Table {table.tableNumber}</h3>
                <p>{table.name}</p>

                <span>
                  <Users size={16} /> {table.capacity} guests
                </span>

                <small>
                  {available ? "Available" : "Unavailable"}
                </small>
              </button>
            );
          })}
        </div>

        <button type="submit" className="reservation-submit">
          Reserve My Table
        </button>
      </form>

      {message && (
        <p className="reservation-message" role="status">
          {message}
        </p>
      )}

      <div className="reservation-panel">
        <h2>My Reservations</h2>

        {reservations.length === 0 ? (
          <p>You haven't reserved a table yet.</p>
        ) : (
          reservations.map((r) => (
            <div
              className="reservation-record"
              key={r.reservationId}
            >
              <h3>Table {r.tableId}</h3>
              <p>Date: {r.startAt.slice(0, 10)}</p>
              <p>
                Time: {r.startAt.slice(11, 16)}
                {" - "}
                {r.endAt.slice(11, 16)}
              </p>
              <p>Guests: {r.numberOfGuests}</p>
              <p>Status: {r.status}</p>

              {r.status !== "Cancelled" && (
                <button
                  type="button"
                  className="reservation-cancel"
                  onClick={() =>
                    cancelReservation(r.reservationId)
                  }
                >
                  Cancel Reservation
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
