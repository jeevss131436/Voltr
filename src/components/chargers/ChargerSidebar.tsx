import { ChargerCard } from "@/components/chargers/ChargerCard";
import type { Charger } from "@/types/charger";

// A failed search and a search with no matches are different states.
export type ResultsState =
  | { status: "not-connected" }
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "success"; chargers: Charger[] };

type Props = {
  results: ResultsState;
  areaLabel: string | null;
  returnFocusId: string | null;
  onSelect: (id: string) => void;
};

export function ChargerSidebar({ results, areaLabel, returnFocusId, onSelect }: Props) {
  return (
    <div className="flex flex-col gap-3 p-4">
      <div>
        <h2 className="text-lg font-semibold">Nearby stations</h2>
        {areaLabel !== null && <p className="text-sm text-muted">{areaLabel}</p>}
      </div>

      {results.status === "not-connected" && (
        <Message title="Charger data isn't connected yet">
          Voltr can&apos;t search for stations in this version.
        </Message>
      )}

      {results.status === "loading" && (
        <div role="status" className="flex flex-col gap-3">
          <p className="text-sm text-muted">Loading stations…</p>
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-xl bg-neutral-soft" />
          ))}
        </div>
      )}

      {results.status === "error" && (
        <div role="alert">
          <Message title="Charger search failed">{results.message}</Message>
        </div>
      )}

      {results.status === "success" &&
        (results.chargers.length === 0 ? (
          <Message title="No stations found">
            The search worked, but no stations matched this area.
          </Message>
        ) : (
          <>
            <p className="text-sm text-muted">
              {results.chargers.length}{" "}
              {results.chargers.length === 1 ? "station" : "stations"}
            </p>
            <ul className="flex flex-col gap-3">
              {results.chargers.map((charger) => (
                <li key={charger.id}>
                  <ChargerCard
                    charger={charger}
                    autoFocus={charger.id === returnFocusId}
                    onSelect={onSelect}
                  />
                </li>
              ))}
            </ul>
          </>
        ))}
    </div>
  );
}

function Message({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-line p-5 text-center">
      <p className="font-semibold">{title}</p>
      <p className="mt-1 text-sm text-muted">{children}</p>
    </div>
  );
}
