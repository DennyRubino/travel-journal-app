import React, { useRef, useState } from "react";
import { getBrowserLocation } from "../utils/geo.js";

const moods = ["felice", "stressato", "emozionato", "rilassato", "nostalgico"];

function readFileAsDataURL(file) {
  return new Promise((res, rej) => {
    const reader = new FileReader();
    reader.onload = () => res(String(reader.result));
    reader.onerror = rej;
    reader.readAsDataURL(file);
  });
}

export default function EntryForm({ onSubmit, onClose, initial = {} }) {
  const [title, setTitle] = useState(initial.title ?? "");
  const [date, setDate] = useState(
    initial.date ?? new Date().toISOString().slice(0, 10)
  );
  const [place, setPlace] = useState(initial.place ?? "");
  const [lat, setLat] = useState(initial.lat);
  const [lng, setLng] = useState(initial.lng);
  const [description, setDescription] = useState(initial.description ?? "");
  const [mood, setMood] = useState(initial.mood ?? "");
  const [positive, setPositive] = useState(initial.positive ?? "");
  const [negative, setNegative] = useState(initial.negative ?? "");
  const [physicalEffort, setPhysicalEffort] = useState(
    initial.physicalEffort ?? 3
  );
  const [economicEffort, setEconomicEffort] = useState(
    initial.economicEffort ?? 3
  );
  const [spending, setSpending] = useState(initial.spending);
  const [tags, setTags] = useState((initial.tags ?? []).join(", "));
  const [media, setMedia] = useState(initial.media ?? []);
  const videoUrlRef = useRef(null);

  const handleAddImages = async (files) => {
    if (!files) return;
    const list = [];
    for (const f of Array.from(files)) {
      if (!f.type.startsWith("image/")) continue;
      const src = await readFileAsDataURL(f);
      list.push({ id: crypto.randomUUID(), type: "image", src, title: f.name });
    }
    setMedia((m) => [...m, ...list]);
  };

  const handleAddVideoUrl = () => {
    const url = videoUrlRef.current?.value?.trim();
    if (!url) return;
    setMedia((m) => [
      ...m,
      { id: crypto.randomUUID(), type: "video", src: url },
    ]);
    if (videoUrlRef.current) videoUrlRef.current.value = "";
  };

  const useMyLocation = async () => {
    try {
      const pos = await getBrowserLocation();
      setLat(pos.lat);
      setLng(pos.lng);
    } catch {
      alert("Impossibile ottenere la posizione");
    }
  };

  const submit = (e) => {
    e.preventDefault();
    const now = Date.now();
    const entry = {
      id: crypto.randomUUID(),
      title: title.trim() || "Senza titolo",
      date,
      place: place.trim() || undefined,
      lat,
      lng,
      description: description.trim() || undefined,
      mood: mood || undefined,
      positive: positive.trim() || undefined,
      negative: negative.trim() || undefined,
      physicalEffort,
      economicEffort,
      spending: spending ?? undefined,
      tags: tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      media,
      createdAt: now,
      updatedAt: now,
    };
    onSubmit(entry);
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4">
      <div className="card w-full max-w-3xl">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Nuova tappa</h2>
          <button className="btn btn-secondary" onClick={onClose}>
            Chiudi
          </button>
        </div>
        <form onSubmit={submit} className="p-4 space-y-4">
          {/* --- campi form (titolo, data, luogo, posizione) --- */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Titolo</label>
              <input
                className="input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Es. Tramonto a Porto Limnionas"
              />
            </div>
            <div>
              <label className="label">Data</label>
              <input
                className="input"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
            <div>
              <label className="label">Luogo (testo)</label>
              <input
                className="input"
                value={place}
                onChange={(e) => setPlace(e.target.value)}
                placeholder="Città/Spot"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="label">Lat</label>
                <input
                  className="input"
                  type="number"
                  value={lat ?? ""}
                  onChange={(e) =>
                    setLat(e.target.value ? Number(e.target.value) : undefined)
                  }
                  step="0.000001"
                />
              </div>
              <div>
                <label className="label">Lng</label>
                <input
                  className="input"
                  type="number"
                  value={lng ?? ""}
                  onChange={(e) =>
                    setLng(e.target.value ? Number(e.target.value) : undefined)
                  }
                  step="0.000001"
                />
              </div>
              <button
                type="button"
                onClick={useMyLocation}
                className="btn btn-secondary col-span-2"
              >
                Usa la mia posizione
              </button>
            </div>
          </div>

          {/* --- descrizione e stati d'animo --- */}
          <div>
            <label className="label">Descrizione</label>
            <textarea
              className="input min-h-[88px]"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Racconta il momento..."
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="label">Stato d'animo</label>
              <select
                className="input"
                value={mood}
                onChange={(e) => setMood(e.target.value)}
              >
                <option value="">—</option>
                {moods.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Impegno fisico: {physicalEffort}</label>
              <input
                className="slider"
                type="range"
                min={1}
                max={5}
                value={physicalEffort}
                onChange={(e) => setPhysicalEffort(Number(e.target.value))}
              />
            </div>
            <div>
              <label className="label">
                Effort economico: {economicEffort}
              </label>
              <input
                className="slider"
                type="range"
                min={1}
                max={5}
                value={economicEffort}
                onChange={(e) => setEconomicEffort(Number(e.target.value))}
              />
            </div>
          </div>

          {/* --- positivi, negativi, tag, spesa --- */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="label">Punti positivi</label>
              <input
                className="input"
                value={positive}
                onChange={(e) => setPositive(e.target.value)}
              />
            </div>
            <div>
              <label className="label">Spesa effettiva (€)</label>
              <input
                className="input"
                type="number"
                min={0}
                step={1}
                value={spending ?? ""}
                onChange={(e) =>
                  setSpending(
                    e.target.value ? Number(e.target.value) : undefined
                  )
                }
              />
            </div>
            <div className="md:col-span-2">
              <label className="label">Punti negativi</label>
              <input
                className="input"
                value={negative}
                onChange={(e) => setNegative(e.target.value)}
              />
            </div>
            <div>
              <label className="label">Tag (separati da virgola)</label>
              <input
                className="input"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="mare, tramonto, trekking"
              />
            </div>
          </div>

          {/* --- media (immagini / video url) --- */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="label">Media</label>
              <div className="text-xs text-slate-500">
                Immagini salvate localmente, video tramite URL
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {media.map((m) => (
                <div key={m.id} className="badge">
                  <span className="mr-1">
                    {m.type === "image" ? "🖼️" : "🎬"}
                  </span>
                  <span className="truncate max-w-[120px]">
                    {m.title ?? m.src}
                  </span>
                  <button
                    type="button"
                    className="ml-2 text-slate-500 hover:text-red-600"
                    onClick={() =>
                      setMedia((x) => x.filter((i) => i.id !== m.id))
                    }
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              <label className="btn btn-secondary">
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => handleAddImages(e.target.files)}
                />
                Aggiungi immagini…
              </label>
              <div className="flex gap-2">
                <input
                  ref={videoUrlRef}
                  className="input flex-1"
                  placeholder="URL video (YouTube/Vimeo/file)"
                />
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleAddVideoUrl}
                >
                  Aggiungi
                </button>
              </div>
            </div>
          </div>

          {/* --- azioni --- */}
          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
            >
              Annulla
            </button>
            <button type="submit" className="btn btn-primary">
              Salva tappa
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
