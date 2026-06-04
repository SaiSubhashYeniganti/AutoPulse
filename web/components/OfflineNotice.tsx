const message = [
  "AI-first is not a job post. It is an operating culture. Your LinkedIn post spoke clearly about the kind of builders you wanted, but the process did not reflect the culture needed to back that ambition.",
  "Asking candidates to build real products and then disappearing is not builder culture.",
  "This build was kept live for over a month. I took it down on June 4, 2026.",
  "All the best to you and the Cars24 team.",
];

export function OfflineNotice() {
  return (
    <main className="min-h-screen bg-white text-apple-800">
      <div className="mx-auto flex min-h-screen max-w-prose flex-col px-5 py-10 sm:px-6 sm:py-14">
        <header className="animate-fade-in-up border-b border-apple-300 pb-6">
          <p className="font-sans text-[12px] font-bold uppercase tracking-widest text-apple-400">
            Auto Pulse
          </p>
          <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-apple-900 sm:text-5xl">
            Offline
          </h1>
        </header>

        <section className="flex flex-1 items-center py-12 sm:py-16">
          <article className="w-full animate-fade-in-up opacity-0 stagger-1">
            <p className="font-sans text-[15px] font-semibold text-apple-500">
              Dear Vikram and Cars24 team,
            </p>

            <p className="mt-8 border-b border-apple-300 pb-6 font-display text-[30px] font-bold leading-tight tracking-tight text-apple-900 sm:text-[44px]">
              Auto Pulse is offline.
            </p>

            <div className="mt-8 space-y-6 font-sans text-[17px] leading-[1.65] text-apple-500 sm:text-[19px]">
              {message.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>

            <footer className="mt-12 border-t border-apple-300 pt-6">
              <p className="font-display text-[18px] font-semibold text-apple-800">
                — Sai
              </p>
            </footer>
          </article>
        </section>
      </div>
    </main>
  );
}
