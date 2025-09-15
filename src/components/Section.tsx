export function Section({ id, title, subtitle, children }: { id?: string; title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="w-full py-16 sm:py-24">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="mb-8 sm:mb-12">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-[#0ea5e9] to-[#22d3ee]">
            {title}
          </h2>
          {subtitle ? (
            <p className="mt-2 text-sm/6 sm:text-base/7 text-foreground/70">{subtitle}</p>
          ) : null}
        </div>
        <div className="reveal" data-reveal>{children}</div>
      </div>
    </section>
  );
}
