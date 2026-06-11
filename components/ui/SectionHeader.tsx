"use client";

export function SectionHeader({
  title,
  subtitle,
  right,
}: {
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex items-end justify-between">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-cream">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-cream/50">{subtitle}</p>}
      </div>
      {right}
    </div>
  );
}
