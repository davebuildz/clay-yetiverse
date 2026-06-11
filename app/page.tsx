import ClientPage from "./client-page";

// Opt out of static prerendering — the whole app is wallet/browser driven.
export const dynamic = "force-dynamic";

export default function Page() {
  return <ClientPage />;
}
