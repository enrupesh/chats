import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDocumentMeta } from "../lib/useDocumentMeta";
import {
  fetchAnnouncementConfig,
  type AnnouncementConfig,
  type RoadmapStatus,
} from "../lib/announcement";

const STATUS_LABELS: Record<RoadmapStatus, string> = {
  planned: "Planned",
  in_progress: "In progress",
  done: "Complete",
};

const STATUS_STYLES: Record<RoadmapStatus, string> = {
  planned: "border-white/10 bg-white/5 text-white/60",
  in_progress: "border-[#9AE6B4]/20 bg-[#9AE6B4]/10 text-[#9AE6B4]",
  done: "border-sky-300/20 bg-sky-300/10 text-sky-200",
};

export function UpdatesPage() {
  const [config, setConfig] = useState<AnnouncementConfig | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useDocumentMeta({
    title: "March 2027 updates · VeilChat",
    description: "VeilChat's public product roadmap and update status.",
    canonical: "/updates",
  });

  useEffect(() => {
    const controller = new AbortController();
    setConfig(null);
    setError(false);
    void fetchAnnouncementConfig(controller.signal)
      .then(setConfig)
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) {
          console.error("Could not load the VeilChat updates.", cause);
          setError(true);
        }
      });
    return () => controller.abort();
  }, [attempt]);

  return (
    <main className="min-h-screen bg-[#0B141A] px-5 py-10 text-[#E9EDEF] sm:px-8 sm:py-16">
      <div className="mx-auto max-w-3xl">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#9AE6B4] transition-colors hover:text-white"
        >
          <span aria-hidden="true">←</span> Back to VeilChat
        </Link>

        {config ? (
          <>
            <header className="mt-12 border-b border-white/10 pb-8 sm:mt-16 sm:pb-10">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9AE6B4]">
                Product roadmap
              </p>
              <h1 className="mt-3 text-4xl font-semibold tracking-tight text-white sm:text-5xl">
                {config.updates.title}
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/65 sm:text-lg">
                {config.updates.intro}
              </p>
            </header>

            {config.updates.notice && (
              <aside
                role="note"
                className="mt-8 rounded-2xl border border-[#9AE6B4]/30 bg-[#9AE6B4]/10 p-5 sm:p-6"
              >
                <h2 className="text-lg font-semibold text-[#9AE6B4] sm:text-xl">
                  {config.updates.notice.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-white/75 sm:text-base">
                  {config.updates.notice.message}
                </p>
              </aside>
            )}

            <ol className="mt-8 space-y-3 sm:mt-10">
              {config.updates.items.map((item) => (
                <li
                  key={item.id}
                  className="rounded-2xl border border-white/10 bg-white/[0.035] p-5 sm:p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-lg font-semibold text-white sm:text-xl">
                      {item.title}
                    </h2>
                    <span
                      className={`rounded-full border px-3 py-1 text-xs font-medium ${STATUS_STYLES[item.status]}`}
                    >
                      {STATUS_LABELS[item.status]}
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-white/60 sm:text-base">
                    {item.description}
                  </p>
                </li>
              ))}
            </ol>

            <p className="mt-10 text-center text-sm text-white/45">
              Thank you for being early. veilchat.me
            </p>
          </>
        ) : (
          <section className="mt-16 rounded-2xl border border-white/10 bg-white/[0.035] p-6 sm:mt-20 sm:p-8">
            <h1 className="text-2xl font-semibold text-white">
              {error ? "Updates are temporarily unavailable" : "Loading updates…"}
            </h1>
            {error && (
              <>
                <p className="mt-3 text-sm leading-relaxed text-white/60">
                  We couldn’t load the live roadmap. Please try again in a moment.
                </p>
                <button
                  type="button"
                  onClick={() => setAttempt((value) => value + 1)}
                  className="mt-5 rounded-full bg-[#9AE6B4] px-5 py-2.5 text-sm font-semibold text-[#0B141A] transition-colors hover:bg-white"
                >
                  Try again
                </button>
              </>
            )}
          </section>
        )}
      </div>
    </main>
  );
}
