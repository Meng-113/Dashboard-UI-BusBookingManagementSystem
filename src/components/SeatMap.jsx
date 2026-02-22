import { useMemo } from "react";
import { cn } from "../lib/utils";

function SeatMap({ totalSeats = 40, bookedSeats = [], selectedSeats = [], onToggleSeat, readOnly = false }) {
  const seats = useMemo(() => Array.from({ length: totalSeats }, (_, index) => index + 1), [totalSeats]);
  const bookedSet = useMemo(() => new Set(bookedSeats), [bookedSeats]);
  const selectedSet = useMemo(() => new Set(selectedSeats), [selectedSeats]);
  const frontPassengerSeat = seats[0] ?? null;
  const seatRows = useMemo(() => {
    const remainingSeats = frontPassengerSeat ? seats.slice(1) : seats;
    const rows = [];
    for (let index = 0; index < remainingSeats.length; index += 4) {
      rows.push(remainingSeats.slice(index, index + 4));
    }
    return rows;
  }, [seats, frontPassengerSeat]);

  const renderSeatButton = (seatNumber, key) => {
    const isBooked = bookedSet.has(seatNumber);
    const isSelected = selectedSet.has(seatNumber);
    const isDisabled = readOnly || isBooked;

    return (
      <button
        key={key}
        type="button"
        onClick={() => onToggleSeat?.(seatNumber)}
        disabled={isDisabled}
        className={cn(
          "h-10 rounded-md border text-xs font-semibold transition-colors",
          isBooked && "cursor-not-allowed border-red-300 bg-red-100 text-red-700 dark:border-red-800 dark:bg-red-950/50 dark:text-red-300",
          readOnly &&
            !isBooked &&
            "cursor-default border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200",
          isSelected &&
            !isBooked &&
            "border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700",
          !readOnly &&
            !isBooked &&
            !isSelected &&
            "border-slate-300 bg-white text-slate-700 hover:border-emerald-500 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        )}
      >
        {seatNumber}
      </button>
    );
  };

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-dashed p-4">
        <p className="mb-4 text-center text-xs font-semibold uppercase tracking-wide text-muted-foreground">Front</p>
        <div className="space-y-3">
          <div className="grid grid-cols-[1fr_1fr_20px_1fr_1fr] gap-2">
            <div className="flex h-10 items-center justify-center rounded-md border border-dashed border-slate-400/70 bg-slate-100 text-xs font-semibold uppercase tracking-wide text-slate-600 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-300">
              Driver
            </div>
            {frontPassengerSeat ? renderSeatButton(frontPassengerSeat, `front-seat-${frontPassengerSeat}`) : <div />}
            <div className="my-2 border-l border-dashed border-muted-foreground/40" />
            <div />
            <div />
          </div>

          {seatRows.map((row, rowIndex) => (
            <div key={`seat-row-${rowIndex}`} className="grid grid-cols-[1fr_1fr_20px_1fr_1fr] gap-2">
              {[row[0], row[1], null, row[2], row[3]].map((seatNumber, positionIndex) => {
                if (seatNumber === null) {
                  return (
                    <div
                      key={`seat-aisle-${rowIndex}`}
                      className="my-2 border-l border-dashed border-muted-foreground/40"
                    />
                  );
                }

                if (!seatNumber) {
                  return <div key={`seat-empty-${rowIndex}-${positionIndex}`} />;
                }

                return renderSeatButton(seatNumber, `seat-${seatNumber}`);
              })}
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 text-xs">
        <span className="inline-flex items-center gap-2">
          <span className="h-3 w-3 rounded bg-white ring-1 ring-slate-300 dark:bg-slate-900 dark:ring-slate-600" />
          Available
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-3 w-3 rounded bg-red-300 ring-1 ring-red-400 dark:bg-red-800 dark:ring-red-700" />
          Booked
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-3 w-3 rounded border border-dashed border-slate-500 bg-slate-100 dark:border-slate-500 dark:bg-slate-900" />
          Driver
        </span>
        {!readOnly && (
          <span className="inline-flex items-center gap-2">
            <span className="h-3 w-3 rounded bg-emerald-600 ring-1 ring-emerald-700" />
            Selected
          </span>
        )}
      </div>
    </div>
  );
}

export default SeatMap;
