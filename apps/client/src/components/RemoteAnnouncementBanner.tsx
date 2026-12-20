import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  fetchAnnouncementConfig,
  type AnnouncementConfig,
} from "../lib/announcement";

const DISMISS_KEY_PREFIX = "veil:announcement-dismissed:";

export function RemoteAnnouncementBanner({
  variant,
  className = "",
}: {
  variant: "landing" | "inbox" | "chat";
  className?: string;
}) {
  const [config, setConfig] = useState<AnnouncementConfig | null>(null);
  const [dismissedId, setDismissedId] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    void fetchAnnouncementConfig(controller.signal)
      .then(setConfig)
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          console.error("Could not load the VeilChat announcement.", error);
        }
      });

    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!config) return;
    try {
      const key = `${DISMISS_KEY_PREFIX}${config.banner.id}`;
      setDismissedId(localStorage.getItem(key) === "1" ? config.banner.id : null);
    } catch (error) {
      console.error("Could not read the announcement dismissal state.", error);
      setDismissedId(null);
    }
  }, [config]);

  if (
    !config?.banner.enabled ||
    dismissedId === config.banner.id
  ) {
    return null;
  }

  const dismiss = () => {
    try {
      localStorage.setItem(`${DISMISS_KEY_PREFIX}${config.banner.id}`, "1");
    } catch (error) {
      console.error("Could not save the announcement dismissal state.", error);
    }
    setDismissedId(config.banner.id);
  };

  const isLanding = variant === "landing";
  const isChat = variant === "chat";
  const surface = isLanding
    ? "border-[#68BA7F]/35 bg-gradient-to-r from-[#E5F3E7] via-[#F1FAF2] to-white text-[#253D2C]"
    : isChat
      ? "border-white/10 bg-[#111B21] text-white"
      : "border-wa-green/25 bg-panel text-text";

  return (
    <aside
      role="status"
      aria-live="polite"
      className={[
        "relative z-20 mx-auto flex w-full max-w-7xl items-center gap-3 border px-4 py-2.5",
        isLanding
          ? "sm:mx-5 sm:w-auto sm:rounded-2xl lg:mx-auto lg:w-[calc(100%-4rem)]"
          : "rounded-xl",
        surface,
        className,
      ].join(" ")}
    >
      <span
        aria-hidden="true"
        className={[
          "grid size-8 shrink-0 place-items-center rounded-full text-sm",
          isLanding
            ? "bg-[#CFFFDC] text-[#2E6F40]"
            : isChat
              ? "bg-white/10 text-[#9AE6B4]"
              : "bg-wa-green/15 text-wa-green",
        ].join(" ")}
      >
        ✦
      </span>
      <p className="min-w-0 flex-1 text-[13px] leading-snug">{config.banner.message}</p>
      <Link
        to="/updates"
        className={[
          "shrink-0 rounded-full px-3.5 py-1.5 text-[12px] font-bold transition-colors",
          isLanding
            ? "bg-[#2E6F40] text-white hover:bg-[#253D2C]"
            : isChat
              ? "bg-[#9AE6B4] text-[#0B141A] hover:bg-white"
              : "bg-wa-green text-text-oncolor hover:bg-wa-green-dark",
        ].join(" ")}
      >
        Read Updates
      </Link>
      <button
        type="button"
        onClick={dismiss}
        aria-label="Dismiss announcement"
        className={[
          "grid size-7 shrink-0 place-items-center rounded-full text-lg leading-none transition-colors",
          isLanding
            ? "text-[#3C5A47]/60 hover:bg-[#253D2C]/10 hover:text-[#253D2C]"
            : isChat
              ? "text-white/60 hover:bg-white/10 hover:text-white"
              : "text-text-muted hover:bg-elevated hover:text-text",
        ].join(" ")}
      >
        ×
      </button>
    </aside>
  );
}
