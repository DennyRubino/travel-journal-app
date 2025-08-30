import React, { useMemo, useState } from "react";
import { haversineKm } from "./utils/geo.js";
import { useLocalStorage } from "./hooks/useLocalStorage.js";
import EntryForm from "./components/EntryForm.jsx";
import EntryCard from "./components/EntryCard.jsx";
import FiltersBar from "./components/FiltersBar.jsx";
import DetailModal from "./components/DetailModal.jsx";
import { demoEntries } from "./seed.js";

const LS_KEY = "travel_journal_v1";

export default function App() {
  const [entries, setEntries] = useLocalStorage(LS_KEY, []);
  const [showForm, setShowForm] = useState(false);
  const [filters, setFilters] = useState({ q: "", mood: "", tags: [] });
  const [view, setView] = useState("grid"); // "grid" | "list" | "timeline"
  const [sortField, setSortField] = useState("date"); // "date" | "spending" | "distance"
  const [sortDir, setSortDir] = useState("desc"); // "asc" | "desc"
  const [selected, setSelected] = useState(null);
  const [flashId, setFlashId] = useState(null); // <- highlight nuovo post

  const allTags = useMemo(
    () => Array.from(new Set(entries.flatMap((e) => e.tags))).sort(),
    [entries]
  );

  const filtered = useMemo(() => {
    let list = [...entries];
    if (filters.q.trim()) {
      const q = filters.q.toLowerCase();
      list = list.filter((e) =>
        [
          e.title,
          e.place,
          e.description,
          e.positive,
          e.negative,
          e.tags.join(" "),
        ]
          .filter(Boolean)
          .some((v) => String(v).toLowerCase().includes(q))
      );
    }
    if (filters.mood) list = list.filter((e) => e.mood === filters.mood);
    if (filters.tags.length > 0)
      list = list.filter((e) => filters.tags.every((t) => e.tags.includes(t)));
    if (filters.anchor && filters.radiusKm != null) {
      list = list.filter(
        (e) =>
          e.lat != null &&
          e.lng != null &&
          haversineKm(filters.anchor, { lat: e.lat, lng: e.lng }) <=
            (filters.radiusKm ?? 0)
      );
    }
    list.sort((a, b) => {
      const dir = sortDir === "asc" ? 1 : -1;
      if (sortField === "date") {
        return dir * (new Date(a.date).getTime() - new Date(b.date).getTime());
      } else if (sortField === "spending") {
        return dir * ((a.spending ?? -Infinity) - (b.spending ?? -Infinity));
      } else {
        if (!filters.anchor) return 0;
        const da =
          a.lat != null && a.lng != null
            ? haversineKm(filters.anchor, { lat: a.lat, lng: a.lng })
            : Infinity;
        const db =
          b.lat != null && b.lng != null
            ? haversineKm(filters.anchor, { lat: b.lat, lng: b.lng })
            : Infinity;
        return dir * (da - db);
      }
    });
    return list;
  }, [entries, filters, sortField, sortDir]);

  // Aggiunta entry: forma funzionale + highlight + scroll top
  const addEntry = (e) => {
    setEntries((prev) => [e, ...prev]); // ✅ evita stato stantio
    setShowForm(false);
    setFlashId(e.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
    setTimeout(() => setFlashId(null), 2000);
    // opzionale: pulire i filtri per mostrare sempre il nuovo post
    // setFilters({ q: "", mood: "", tags: [] });
  };

  const loadDemo = () => {
    const exists = entries.length > 0;
    if (exists && !confirm("Aggiungere i dati demo?")) return;
    setEntries((prev) => [...demoEntries, ...prev]);
  };

  const clearAll = () => {
    if (confirm("Svuotare tutte le tappe?")) setEntries([]);
  };

  return (
    <div className="container-max py-6">
      <header className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">📔 Travel Diary</h1>
        <div className="flex gap-2">
          <button className="btn btn-secondary" onClick={loadDemo}>
            Carica demo
          </button>
          <button className="btn btn-secondary" onClick={clearAll}>
            Svuota tutto
          </button>
          <button className="btn btn-primary" onClick={() => setShowForm(true)}>
            + Nuova tappa
          </button>
        </div>
      </header>

      <FiltersBar filters={filters} setFilters={setFilters} allTags={allTags} />

      <div className="flex justify-between items-center mt-4 mb-2">
        <div className="flex gap-2">
          <select
            className="input"
            value={sortField}
            onChange={(e) => setSortField(e.target.value)}
          >
            <option value="date">Data</option>
            <option value="spending">Spesa</option>
            <option value="distance">Distanza</option>
          </select>
          <select
            className="input"
            value={sortDir}
            onChange={(e) => setSortDir(e.target.value)}
          >
            <option value="asc">Asc</option>
            <option value="desc">Desc</option>
          </select>
        </div>
        <div className="flex gap-2">
          {["grid", "list", "timeline"].map((m) => (
            <button
              key={m}
              onClick={() => setView(m)}
              className={`btn btn-secondary ${
                view === m ? "bg-slate-200" : ""
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      <div
        className={
          view === "grid"
            ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
            : "flex flex-col gap-4"
        }
      >
        {filtered.map((e) => (
          <EntryCard
            key={e.id}
            entry={e}
            view={view === "grid" ? "grid" : "list"}
            anchor={filters.anchor}
            onClick={() => setSelected(e)}
            flashId={flashId} // <- evidenzia l’ultimo creato
          />
        ))}
      </div>

      {showForm && (
        <EntryForm onSubmit={addEntry} onClose={() => setShowForm(false)} />
      )}
      <DetailModal entry={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
