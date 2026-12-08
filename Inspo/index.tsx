import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { MembershipCard } from "@/components/wallet/MembershipCard";
import { member, memberships, type Membership } from "@/lib/wallet-data";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Mi cartera · Kizuna" },
      {
        name: "description",
        content:
          "Todas tus membresías y recompensas de tus lugares favoritos en un solo tarjetero.",
      },
      { property: "og:title", content: "Mi cartera · Kizuna" },
      {
        property: "og:description",
        content: "Todas tus membresías y recompensas en un solo tarjetero.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Wallet,
});

function Wallet() {
  const [open, setOpen] = useState<Membership | null>(null);
  const sorted = [...memberships].sort(
    (a, b) => b.points / b.goal - a.points / a.goal,
  );
  const next = sorted[0];

  return (
    <main className="mx-auto min-h-screen max-w-md px-5 pb-16 pt-8">
      <header className="flex items-center justify-between">
        <div>
          <p className="font-display text-2xl font-bold tracking-tight">
            kizuna<span className="text-primary">.</span>
          </p>
          <p className="text-sm text-muted-foreground">
            Hola, {member.name.split(" ")[0]} 👋
          </p>
        </div>
        <div className="grid size-10 place-items-center rounded-full bg-secondary font-semibold text-secondary-foreground">
          {member.name
            .split(" ")
            .map((w) => w[0])
            .join("")}
        </div>
      </header>

      {next && (
        <section className="mt-6 rounded-2xl border border-border bg-card p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            Casi lo logras
          </p>
          <p className="mt-1 font-display text-lg font-semibold leading-snug">
            {next.goal - next.points === 1
              ? "1 visita más"
              : `${next.goal - next.points} visitas más`}{" "}
            en {next.business} y te llevas: {next.reward.toLowerCase()}
          </p>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary"
              style={{ width: `${(next.points / next.goal) * 100}%` }}
            />
          </div>
        </section>
      )}

      <div className="mt-8 flex items-baseline justify-between">
        <h1 className="font-display text-xl font-bold">Mis membresías</h1>
        <span className="text-sm text-muted-foreground">
          {memberships.length} activas
        </span>
      </div>

      <div className="mt-4">
        {memberships.map((m, i) => (
          <button
            key={m.id}
            onClick={() => setOpen(m)}
            aria-label={`Abrir ${m.business}`}
            className="wallet-card block w-full text-left"
            style={{ marginTop: i === 0 ? 0 : "-38%", zIndex: i }}
          >
            <MembershipCard m={m} />
          </button>
        ))}
      </div>

      <p className="mt-6 text-center text-xs text-muted-foreground">
        Escanea el QR de un negocio para sumar una nueva tarjeta
      </p>

      {open && <CardSheet m={open} onClose={() => setOpen(null)} />}
    </main>
  );
}

function CardSheet({ m, onClose }: { m: Membership; onClose: () => void }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  const pct = Math.min(100, (m.points / m.goal) * 100);
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={m.business}
      className="fixed inset-0 z-50 flex items-end justify-center bg-overlay backdrop-blur-sm sm:items-center"
      onClick={onClose}
    >
      <div
        className="sheet-in w-full max-w-md rounded-t-3xl bg-background p-5 pb-8 sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-muted" />
        <MembershipCard m={m} compact />
        <div className="mt-5 flex flex-col items-center rounded-2xl bg-card p-5 text-card-foreground">
          <div className="rounded-xl bg-qr p-3">
            <QRCodeSVG value={`kizuna:${member.id}:${m.id}`} size={176} />
          </div>
          <p className="mt-3 font-mono text-xs tracking-widest text-muted-foreground">
            {member.id}
          </p>
          <p className="mt-4 font-display text-4xl font-bold">
            {m.points}
            <span className="text-lg text-muted-foreground">
              {" "}
              / {m.goal} puntos
            </span>
          </p>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full"
              style={{
                width: `${pct}%`,
                background: m.accent === "#ffffff" ? "#e07a9b" : m.accent,
              }}
            />
          </div>
          <p className="mt-3 text-center text-sm">
            🎁 <span className="font-semibold">{m.reward}</span> al llegar a{" "}
            {m.goal}
          </p>
          <p className="mt-1 text-center text-xs text-muted-foreground">
            Muestra este código en caja para sumar tu visita
          </p>
        </div>
        <button
          onClick={onClose}
          className="mt-4 w-full rounded-xl bg-primary py-3 font-semibold text-primary-foreground"
        >
          Listo
        </button>
      </div>
    </div>
  );
}
