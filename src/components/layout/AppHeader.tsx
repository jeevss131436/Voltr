import { LocationSearch } from "@/components/search/LocationSearch";

export function AppHeader() {
  return (
    <header className="flex flex-col gap-2 border-b border-line bg-surface px-4 py-3 md:flex-row md:items-center md:gap-6">
      <h1 className="text-xl font-bold tracking-tight">Voltr</h1>
      <div className="w-full md:max-w-xl">
        <LocationSearch />
      </div>
    </header>
  );
}
