export type RoadmapStatus = "planned" | "in_progress" | "done";

export type RoadmapItem = {
  id: string;
  title: string;
  description: string;
  status: RoadmapStatus;
};

export type AnnouncementNotice = {
  title: string;
  message: string;
};

export type AnnouncementConfig = {
  banner: {
    enabled: boolean;
    id: string;
    message: string;
  };
  updates: {
    title: string;
    intro: string;
    notice?: AnnouncementNotice;
    items: RoadmapItem[];
  };
};

export const ANNOUNCEMENT_CONFIG_URL =
  "https://raw.githubusercontent.com/enrupesh/chats/main/banner.json";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readText(value: unknown, field: string, maxLength: number): string {
  if (
    typeof value !== "string" ||
    value.trim().length === 0 ||
    value.length > maxLength
  ) {
    throw new Error(`Announcement config has an invalid ${field}.`);
  }
  return value;
}

function parseRoadmapItem(value: unknown, index: number): RoadmapItem {
  if (!isRecord(value)) {
    throw new Error(`Announcement config has an invalid roadmap item at ${index}.`);
  }
  const status = value.status;
  if (status !== "planned" && status !== "in_progress" && status !== "done") {
    throw new Error(`Announcement config has an invalid status at item ${index}.`);
  }
  return {
    id: readText(value.id, `item ${index} id`, 80),
    title: readText(value.title, `item ${index} title`, 160),
    description: readText(value.description, `item ${index} description`, 1000),
    status,
  };
}

function parseNotice(value: unknown): AnnouncementNotice | undefined {
  if (value === undefined || value === null) return undefined;
  if (!isRecord(value)) {
    throw new Error("Announcement config has an invalid notice.");
  }
  return {
    title: readText(value.title, "notice title", 160),
    message: readText(value.message, "notice message", 600),
  };
}

function parseAnnouncementConfig(value: unknown): AnnouncementConfig {
  if (!isRecord(value) || !isRecord(value.banner) || !isRecord(value.updates)) {
    throw new Error("Announcement config is missing required sections.");
  }
  const { banner, updates } = value;
  if (typeof banner.enabled !== "boolean") {
    throw new Error("Announcement config has an invalid banner enabled flag.");
  }
  if (!Array.isArray(updates.items) || updates.items.length > 30) {
    throw new Error("Announcement config has an invalid roadmap.");
  }
  return {
    banner: {
      enabled: banner.enabled,
      id: readText(banner.id, "banner id", 80),
      message: readText(banner.message, "banner message", 280),
    },
    updates: {
      title: readText(updates.title, "updates title", 160),
      intro: readText(updates.intro, "updates intro", 1200),
      notice: parseNotice(updates.notice),
      items: updates.items.map(parseRoadmapItem),
    },
  };
}

export async function fetchAnnouncementConfig(
  signal?: AbortSignal,
): Promise<AnnouncementConfig> {
  const response = await fetch(ANNOUNCEMENT_CONFIG_URL, {
    cache: "no-store",
    signal,
  });
  if (!response.ok) {
    throw new Error(`Announcement config request failed (${response.status}).`);
  }
  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new Error("Announcement config is not valid JSON.");
  }
  return parseAnnouncementConfig(payload);
}
