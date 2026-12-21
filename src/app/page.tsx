import { AppShell } from "@/components/layout/AppShell";
import { sampleChargers } from "@/lib/fixtures/sample-chargers";

export default function Home() {
  // Sample stations are for development only. Production must never show them.
  const isSample = process.env.NODE_ENV === "development";

  return (
    <AppShell
      isSample={isSample}
      initialResults={
        isSample
          ? { status: "success", chargers: sampleChargers }
          : { status: "not-connected" }
      }
    />
  );
}
