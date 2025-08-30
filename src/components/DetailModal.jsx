export default function DetailModal({ entry, onClose }) {
  if (!entry) return null;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4">
      <div className="card w-full max-w-4xl max-h-[90vh] overflow-auto">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-lg font-semibold">{entry.title}</h2>
          <button className="btn btn-secondary" onClick={onClose}>
            Chiudi
          </button>
        </div>
        <div className="p-4 space-y-4">
          {entry.media.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {entry.media.map((m) =>
                m.type === "image" ? (
                  <img
                    key={m.id}
                    src={m.src}
                    alt={m.title ?? ""}
                    className="w-full h-40 object-cover rounded-xl"
                  />
                ) : (
                  <div
                    key={m.id}
                    className="aspect-video w-full rounded-xl overflow-hidden bg-black"
                  >
                    <iframe
                      src={m.src}
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                )
              )}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="card p-3">
              <div className="text-sm text-slate-500">Data</div>
              <div className="font-medium">
                {new Date(entry.date).toLocaleDateString()}
              </div>
            </div>
            <div className="card p-3">
              <div className="text-sm text-slate-500">Luogo</div>
              <div className="font-medium">{entry.place ?? "—"}</div>
              {entry.lat != null && entry.lng != null && (
                <a
                  className="text-xs text-blue-600 underline"
                  href={`https://maps.google.com/?q=${entry.lat},${entry.lng}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  Apri in Google Maps
                </a>
              )}
            </div>
            <div className="card p-3">
              <div className="text-sm text-slate-500">Spesa</div>
              <div className="font-medium">
                {entry.spending != null
                  ? `${entry.spending.toFixed(0)} €`
                  : "—"}
              </div>
            </div>
          </div>

          {entry.description && (
            <div>
              <div className="label">Descrizione</div>
              <p className="text-slate-700 whitespace-pre-wrap">
                {entry.description}
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <div className="label">Cosa mi porto da qui</div>
              <p className="text-slate-700 min-h-6">{entry.positive ?? "—"}</p>
            </div>
            <div>
              <div className="label">Cosa mi ha convinto meno</div>
              <p className="text-slate-700 min-h-6">{entry.negative ?? "—"}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="card p-3">
              <div className="text-sm text-slate-500">Stato d'animo</div>
              <div className="font-medium">{entry.mood ?? "—"}</div>
            </div>
            <div className="card p-3">
              <div className="text-sm text-slate-500">Impegno fisico</div>
              <div className="font-medium">{entry.physicalEffort ?? "—"}/5</div>
            </div>
            <div className="card p-3">
              <div className="text-sm text-slate-500">Effort economico</div>
              <div className="font-medium">{entry.economicEffort ?? "—"}/5</div>
            </div>
          </div>

          {entry.tags.length > 0 && (
            <div>
              <div className="label">Tag</div>
              <div className="mt-1 flex flex-wrap gap-1">
                {entry.tags.map((t) => (
                  <span key={t} className="badge">
                    #{t}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
