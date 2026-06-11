import Link from "next/link";

export default function NotFound() {
  return (
    <div className="grid min-h-screen place-items-center text-center">
      <div>
        <div className="text-5xl font-bold text-mint">404</div>
        <p className="mt-2 text-cream/60">This corner of the YetiVerse is empty.</p>
        <Link href="/" className="btn-primary mt-6 inline-flex">
          Back to base
        </Link>
      </div>
    </div>
  );
}
