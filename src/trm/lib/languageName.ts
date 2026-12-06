const HANS_REGIONS = new Set(["cn", "sg"]);
const HANT_REGIONS = new Set(["tw", "hk", "mo"]);

/**
 * Strip region subtags so Intl.DisplayNames returns clean language names
 * without territory qualifiers (e.g. zh-CN -> zh-Hans, zh-TW -> zh-Hant, en-US -> en).
 */
function normalizeLanguageTag(tag: string): string {
  const cleaned = tag.trim().replace(/_/g, "-");
  if (!cleaned) return "";
  const parts = cleaned.split("-").filter(Boolean);
  if (parts.length === 0) return "";
  const primary = parts[0].toLowerCase();
  if (primary === "zh") {
    const subtags = parts.slice(1).map((part) => part.toLowerCase());
    if (subtags.includes("hant")) return "zh-Hant";
    if (subtags.includes("hans")) return "zh-Hans";
    if (subtags.some((part) => HANT_REGIONS.has(part))) return "zh-Hant";
    if (subtags.some((part) => HANS_REGIONS.has(part))) return "zh-Hans";
    return "zh";
  }
  return primary;
}

/**
 * Return the localized display name of a language tag with regions normalized away.
 * When `display` is omitted, the language is rendered in its own script/language.
 */
export function languageName(id: string, display?: string): string {
  const normalizedId = normalizeLanguageTag(id);
  if (!normalizedId) return id;
  const normalizedDisplay = display === undefined ? normalizedId : normalizeLanguageTag(display);
  if (!normalizedDisplay) return id;
  try {
    const name = new Intl.DisplayNames([normalizedDisplay], { type: "language" }).of(normalizedId);
    return name || id;
  } catch {
    return id;
  }
}
