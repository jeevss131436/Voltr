"use client";

import { useState } from "react";
import { ChargerDetails } from "@/components/chargers/ChargerDetails";
import { ChargerSidebar, type ResultsState } from "@/components/chargers/ChargerSidebar";
import { AppHeader } from "@/components/layout/AppHeader";

type Props = {
  initialResults: ResultsState;
  /** True only in development, when the results are made-up sample stations. */
  isSample: boolean;
};

type Preview = "sample" | "loading" | "empty" | "error";

export function AppShell({ initialResults, isSample }: Props) {
  const [preview, setPreview] = useState<Preview>("sample");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [returnFocusId, setReturnFocusId] = useState<string | null>(null);
  const [mobileView, setMobileView] = useState<"map" | "list">("map");

  const results: ResultsState =
    preview === "loading"
      ? { status: "loading" }
      : preview === "empty"
        ? { status: "success", chargers: [] }
        : preview === "error"
          ? { status: "error", message: "Charger data is temporarily unavailable." }
          : initialResults;

  // Derived, so a station that leaves the result set also leaves the detail view.
  const selected =
    results.status === "success"
      ? (results.chargers.find((charger) => charger.id === selectedId) ?? null)
      : null;

  return (
    <div className="flex h-dvh flex-col">
      <AppHeader />

      {isSample && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-warning-soft px-4 py-2 text-sm text-warning">
          <p>
            <strong>Sample data.</strong> These stations are made up for development.
          </p>
          <label className="flex items-center gap-2">
            Preview state
            <select
              value={preview}
              onChange={(event) => setPreview(event.target.value as Preview)}
              className="rounded-md border border-line bg-surface px-2 py-1 text-zinc-900"
            >
              <option value="sample">Results</option>
              <option value="loading">Loading</option>
              <option value="empty">Empty</option>
              <option value="error">Error</option>
            </select>
          </label>
        </div>
      )}

      {/* Small screens show one of the map or list; wider screens show both. */}
      <div role="group" aria-label="View" className="flex gap-1 p-2 md:hidden">
        {(["map", "list"] as const).map((view) => (
          <button
            key={view}
            type="button"
            aria-pressed={mobileView === view}
            onClick={() => setMobileView(view)}
            className="min-h-11 flex-1 rounded-lg border border-line text-sm font-medium aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-white"
          >
            {view === "map" ? "Map" : "List"}
          </button>
        ))}
      </div>

      <main className="flex min-h-0 flex-1">
        <aside
          aria-label="Stations"
          className={`${mobileView === "list" ? "block" : "hidden"} w-full overflow-y-auto md:block md:w-96 md:shrink-0 md:border-r md:border-line`}
        >
          {selected === null ? (
            <ChargerSidebar
              results={results}
              areaLabel={isSample ? "Sample area: Washington, DC" : null}
              returnFocusId={returnFocusId}
              onSelect={setSelectedId}
            />
          ) : (
            <ChargerDetails
              charger={selected}
              isSample={isSample}
              onClose={() => {
                setReturnFocusId(selected.id);
                setSelectedId(null);
              }}
            />
          )}
        </aside>

        <section
          aria-label="Map"
          className={`${mobileView === "map" ? "flex" : "hidden"} flex-1 items-center justify-center bg-neutral-soft p-6 text-center text-sm text-muted md:flex`}
        >
          The map isn&apos;t available yet.
        </section>
      </main>
    </div>
  );
}
