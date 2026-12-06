import { afterEach, describe, expect, it, vi } from "vitest";
import { languageName } from "./languageName";

const LOCALES = ["zh-CN", "zh-TW", "en-US", "ja-JP", "ko-KR", "es-ES", "fr-FR", "ru-RU"] as const;
const DISPLAYS: readonly (string | undefined)[] = ["zh-CN", "en-US", "ja-JP", "ko-KR", undefined];

// Forbidden territory/region fragments that appear when region subtags are left intact.
const FORBIDDEN_REGIONS = /台湾|台灣|Taiwan|中国）|中国\)|\(China\)|대만|\(중국\)|\(미국\)|\(일본\)|\(대한민국\)|\(유럽\)|\(프랑스\)|\(러시아\)/i;
// Korean CLDR uses script qualifiers "(간체)" / "(번체)" for zh-Hans / zh-Hant; no other parenthesized qualifiers should appear.
const ALLOWED_KO_SCRIPT_PARENS = new Set(["(간체)", "(번체)"]);

afterEach(() => {
  vi.restoreAllMocks();
});

describe("languageName", () => {
  it("strips regions for all 8 locales across zh-CN, en-US, ja-JP, ko-KR and self-name", () => {
    for (const display of DISPLAYS) {
      for (const id of LOCALES) {
        const out = languageName(id, display);
        expect(out.length).toBeGreaterThan(0);
        expect(out).not.toMatch(FORBIDDEN_REGIONS);

        const parens = out.match(/[（(][^）)]+[）)]/g) ?? [];
        for (const group of parens) {
          expect(display === "ko-KR" && ALLOWED_KO_SCRIPT_PARENS.has(group)).toBe(true);
        }
      }
    }
  });

  it("matches expected localized names in zh-CN, en-US, ja-JP, ko-KR and self-name", () => {
    expect(LOCALES.map((id) => languageName(id, "zh-CN"))).toEqual([
      "简体中文",
      "繁体中文",
      "英语",
      "日语",
      "韩语",
      "西班牙语",
      "法语",
      "俄语",
    ]);

    expect(LOCALES.map((id) => languageName(id, "en-US"))).toEqual([
      "Simplified Chinese",
      "Traditional Chinese",
      "English",
      "Japanese",
      "Korean",
      "Spanish",
      "French",
      "Russian",
    ]);

    expect(LOCALES.map((id) => languageName(id, "ja-JP"))).toEqual([
      "簡体中国語",
      "繁体中国語",
      "英語",
      "日本語",
      "韓国語",
      "スペイン語",
      "フランス語",
      "ロシア語",
    ]);

    expect(LOCALES.map((id) => languageName(id, "ko-KR"))).toEqual([
      "중국어(간체)",
      "중국어(번체)",
      "영어",
      "일본어",
      "한국어",
      "스페인어",
      "프랑스어",
      "러시아어",
    ]);

    expect(LOCALES.map((id) => languageName(id))).toEqual([
      "简体中文",
      "繁體中文",
      "English",
      "日本語",
      "한국어",
      "español",
      "français",
      "русский",
    ]);
  });

  it("normalizes Chinese script/region variants and other xx-YY tags in both id and display", () => {
    for (const hans of ["zh-CN", "zh-SG", "zh-Hans", "zh-Hans-CN", "zh-Hans-SG", "zh_CN"]) {
      expect(languageName(hans, "zh-SG")).toBe("简体中文");
      expect(languageName(hans, "en-GB")).toBe("Simplified Chinese");
    }

    for (const hant of ["zh-TW", "zh-HK", "zh-MO", "zh-Hant", "zh-Hant-TW", "zh-Hant-HK", "zh_TW"]) {
      expect(languageName(hant, "zh-CN")).toBe("繁体中文");
      expect(languageName(hant, "zh-HK")).toBe("繁體中文");
      expect(languageName(hant, "en-GB")).toBe("Traditional Chinese");
    }

    expect(languageName("en-GB", "zh-CN")).toBe("英语");
    expect(languageName("es-419", "zh-CN")).toBe("西班牙语");
    expect(languageName("fr-CA", "en-US")).toBe("French");
  });

  it("falls back to the original id when normalization or Intl.DisplayNames fails or returns empty", () => {
    expect(languageName("")).toBe("");
    expect(languageName("   ")).toBe("   ");
    expect(languageName("123", "en-US")).toBe("123");
    expect(languageName("en-US", "")).toBe("en-US");
    expect(languageName("en-US", "123")).toBe("en-US");

    vi.spyOn(Intl, "DisplayNames").mockImplementation(function () {
      throw new RangeError("unsupported");
    });
    expect(languageName("zh-CN", "en-US")).toBe("zh-CN");

    vi.spyOn(Intl, "DisplayNames").mockImplementation(function () {
      return { of: () => "" } as unknown as Intl.DisplayNames;
    });
    expect(languageName("ja-JP", "zh-CN")).toBe("ja-JP");
  });
});
