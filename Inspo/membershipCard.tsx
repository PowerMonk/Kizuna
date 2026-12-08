import type { Membership } from "@/lib/wallet-data";

export function MembershipCard({
  m,
  compact = false,
}: {
  m: Membership;
  compact?: boolean;
}) {
  const left = m.goal - m.points;
  return (
    <div
      className="relative aspect-[1.586] w-full overflow-hidden rounded-2xl p-5 shadow-card"
      style={{ background: m.bg, color: m.fg }}
    >
      <div
        className="pointer-events-none absolute -right-10 -top-16 size-48 rounded-full opacity-15"
        style={{ background: m.accent }}
      />
      <div className="pointer-events-none absolute inset-0 card-sheen" />
      <div className="relative grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] opacity-70">
            {m.category}
          </p>
          <h3 className="truncate font-display text-xl font-bold">
            {m.business}
          </h3>
        </div>
        <span
          className="grid size-9 shrink-0 place-items-center rounded-full text-base"
          style={{
            background: m.accent,
            color: m.bg.includes("#e07a9b") ? "#3d1424" : "#111",
          }}
        >
          {m.mark}
        </span>
      </div>
      {!compact && (
        <div className="relative mt-4">
          <div className="flex flex-wrap gap-1.5">
            {Array.from({ length: m.goal }).map((_, i) => (
              <span
                key={i}
                className="size-4 rounded-full border"
                style={{
                  borderColor: m.accent,
                  background: i < m.points ? m.accent : "transparent",
                }}
              />
            ))}
          </div>
          <p className="mt-2 text-xs opacity-85">
            {left <= 0
              ? "¡Recompensa lista!"
              : `Te ${left === 1 ? "falta 1 visita" : `faltan ${left} visitas`} · ${m.reward}`}
          </p>
        </div>
      )}
      <div className="absolute inset-x-5 bottom-4 flex items-end justify-between text-[10px] uppercase tracking-[0.18em] opacity-75">
        <span>{m.tier}</span>
        <span>Desde {m.memberSince}</span>
      </div>
    </div>
  );
}
