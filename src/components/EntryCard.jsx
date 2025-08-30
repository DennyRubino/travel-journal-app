import { formatKm, haversineKm } from "../utils/geo.js";

export default function EntryCard({ entry, onClick, anchor, view, flashId }) {
  const cover = entry.media?.find((m) => m.type === "image");
  const distance =
    anchor && entry.lat != null && entry.lng != null
      ? haversineKm(anchor, { lat: entry.lat, lng: entry.lng })
      : undefined;

  const isFlash = entry.id === flashId;

  return (
    <div
      className={`card overflow-hidden ${view === "list" ? "flex" : ""} ${
        isFlash ? "ring-2 ring-amber-400 transition-all" : ""
      }`}
    >
      {cover && (
        <img
          src={cover.src}
          alt={cover.title ?? entry.title}
          className={
            view === "list"
              ? "w-40 h-40 object-cover"
              : "w-full h-40 object-cover"
          }
        />
      )}
      <div className="p-4 flex-1">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-semibold text-slate-900 truncate">
            {entry.title}
          </h3>
          <span className="badge">
            {new Date(entry.date).toLocaleDateString()}
          </span>
        </div>
        <div className="mt-1 text-sm text-slate-600 truncate">
          {entry.place ?? ""}
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
          {entry.mood && <span className="badge">🙂 {entry.mood}</span>}
          {entry.spending != null && (
            <span className="badge">💶 {entry.spending.toFixed(0)} €</span>
          )}
          {distance != null && (
            <span className="badge">📍 {formatKm(distance)}</span>
          )}
        </div>
        {entry.tags?.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1">
            {entry.tags.map((t) => (
              <span key={t} className="badge">
                #{t}
              </span>
            ))}
          </div>
        )}
        <button onClick={onClick} className="btn btn-secondary mt-3">
          Dettagli
        </button>
      </div>
    </div>
  );
}
