import { formatKm, getBrowserLocation } from "../utils/geo.js";
import React from "react";

const moods = [
  "",
  "felice",
  "stressato",
  "emozionato",
  "rilassato",
  "nostalgico",
];

export default function FiltersBar({ filters, setFilters, allTags }) {
  const toggleTag = (t) => {
    const set = new Set(filters.tags);
    if (set.has(t)) set.delete(t);
    else set.add(t);
    setFilters({ ...filters, tags: Array.from(set) });
  };

  const setAnchorFromBrowser = async () => {
    try {
      const pos = await getBrowserLocation();
      setFilters({ ...filters, anchor: pos });
    } catch {
      alert("Geolocalizzazione non disponibile");
    }
  };

  const clearAnchor = () =>
    setFilters({ ...filters, anchor: undefined, radiusKm: undefined });

  return (
    <div className="card p-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="label">Cerca</label>
          <input
            className="input"
            placeholder="testo, luogo…"
            value={filters.q}
            onChange={(e) => setFilters({ ...filters, q: e.target.value })}
          />
        </div>
        <div>
          <label className="label">Stato d'animo</label>
          <select
            className="input"
            value={filters.mood}
            onChange={(e) => setFilters({ ...filters, mood: e.target.value })}
          >
            {moods.map((m) => (
              <option key={m || "all"} value={m}>
                {m || "Tutti"}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">
            Raggio da un punto{" "}
            {filters.anchor && filters.radiusKm
              ? `(${formatKm(filters.radiusKm)})`
              : ""}
          </label>
          <div className="flex gap-2">
            {!filters.anchor ? (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={setAnchorFromBrowser}
              >
                Usa mia posizione
              </button>
            ) : (
              <>
                <input
                  type="number"
                  className="input"
                  placeholder="km"
                  min={1}
                  step={1}
                  value={filters.radiusKm ?? ""}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      radiusKm: e.target.value
                        ? Number(e.target.value)
                        : undefined,
                    })
                  }
                />
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={clearAnchor}
                >
                  Rimuovi
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="mt-3">
        <div className="label">Tag</div>
        <div className="mt-1 flex flex-wrap gap-2">
          {allTags.length === 0 && (
            <span className="text-sm text-slate-500">Nessun tag</span>
          )}
          {allTags.map((t) => (
            <button
              type="button"
              key={t}
              onClick={() => toggleTag(t)}
              className={`badge ${
                filters.tags.includes(t) ? "bg-slate-200 border-slate-400" : ""
              }`}
            >
              #{t}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
