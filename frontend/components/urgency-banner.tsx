export function UrgencyBanner() {
  return (
    <div className="w-full bg-foreground px-4 py-2.5 text-center">
      <p className="text-xs font-medium tracking-widest uppercase text-background">
        🔥 Late Summer Drop: Back to School Collection is Live —{" "}
        <a
          href="/collection/back-to-school"
          className="underline underline-offset-2 transition-opacity hover:opacity-70"
        >
          Shop now
        </a>
        <span className="mx-3 opacity-40">·</span>
        4th of July products are officially archived.
      </p>
    </div>
  )
}
