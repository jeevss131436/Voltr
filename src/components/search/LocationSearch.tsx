// Visual structure only. Search and geolocation are not wired up yet, so the
// controls are disabled rather than appearing to work.
export function LocationSearch() {
  return (
    <form role="search" className="flex w-full flex-col gap-1">
      <div className="flex gap-2">
        <label htmlFor="location-query" className="sr-only">
          Search city, address, or ZIP
        </label>
        <input
          id="location-query"
          type="search"
          disabled
          placeholder="Search city, address, or ZIP"
          aria-describedby="search-note"
          className="min-w-0 flex-1 rounded-lg border border-line bg-surface px-3 py-2 text-sm disabled:cursor-not-allowed disabled:bg-neutral-soft"
        />
        <button
          type="submit"
          disabled
          className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          Search
        </button>
        <button
          type="button"
          disabled
          aria-label="Use current location"
          className="rounded-lg border border-line px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span aria-hidden="true">⌖</span>
        </button>
      </div>
      <p id="search-note" className="text-xs text-muted">
        Location search isn&apos;t available yet.
      </p>
    </form>
  );
}
