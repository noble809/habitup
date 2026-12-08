import { ImageResponse } from "next/og";
import { getCurrentProfile } from "@/lib/auth";
import { brand } from "@/lib/brand-colors";
import { formatWeekRange } from "@/lib/dates";
import { t } from "@/lib/i18n";
import { getWrapPageData } from "@/lib/weekly-wrap";

const w = t.wrap;

type Font = { name: string; data: ArrayBuffer; weight: 400 | 700 | 800; style: "normal" };

/**
 * Google Fonts serves TTF (which next/og needs) when the request has no
 * browser user agent. Cached across requests; if it fails, the image falls
 * back to the built-in font rather than erroring.
 */
async function loadFont(family: string, weight: 400 | 700 | 800): Promise<Font | null> {
  try {
    const css = await fetch(
      `https://fonts.googleapis.com/css2?family=${family.replace(/ /g, "+")}:wght@${weight}`,
      { cache: "force-cache" },
    ).then((r) => r.text());
    const url = /src: url\((.+?)\) format\('(?:truetype|opentype)'\)/.exec(css)?.[1];
    if (!url) return null;
    const data = await fetch(url, { cache: "force-cache" }).then((r) => r.arrayBuffer());
    return { name: family, data, weight, style: "normal" };
  } catch {
    return null;
  }
}

/** Story-sized PNG (1080×1920) of your own wrap for sharing. No friends' data. */
export async function GET(request: Request) {
  const profile = await getCurrentProfile();
  const week = new URL(request.url).searchParams.get("week") ?? undefined;
  const { wrap } = await getWrapPageData(profile, week);
  const delta = wrap.checkIns - wrap.lastWeek;

  const fonts = (
    await Promise.all([
      loadFont("Bricolage Grotesque", 800),
      loadFont("DM Sans", 400),
      loadFont("DM Sans", 700),
    ])
  ).filter((f): f is Font => f !== null);

  const display = { fontFamily: "Bricolage Grotesque", fontWeight: 800 } as const;
  const caps = { fontSize: 30, fontWeight: 700, letterSpacing: 3, textTransform: "uppercase" } as const;

  const stat = (label: string, emoji: string, value: string, text: string, bg: string, fg: string) => (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 32,
        padding: "32px 40px",
        background: bg,
        color: fg,
        border: `5px solid ${brand.ink}`,
        borderRadius: 40,
        boxShadow: `12px 12px 0 ${brand.ink}`,
      }}
    >
      <div style={{ display: "flex", fontSize: 88 }}>{emoji}</div>
      <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
        <div style={{ display: "flex", ...caps, fontSize: 26 }}>{label}</div>
        <div style={{ display: "flex", ...display, fontSize: 72, lineHeight: 1.05 }}>{value}</div>
        <div style={{ display: "flex", fontSize: 30 }}>{text}</div>
      </div>
    </div>
  );

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          padding: "96px 80px",
          background: brand.violet,
          color: brand.white,
          fontFamily: "DM Sans",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 36 }}>
          <div style={{ display: "flex", ...display, fontSize: 48 }}>HabitUp</div>
          <div style={{ display: "flex" }}>🎁 {formatWeekRange(wrap.start, wrap.end)}</div>
        </div>

        <div style={{ display: "flex", ...caps, marginTop: 120 }}>{w.story.checkedIn}</div>
        <div style={{ display: "flex", alignItems: "center", gap: 48 }}>
          <div style={{ display: "flex", ...display, fontSize: 340, lineHeight: 1, letterSpacing: -12 }}>
            {wrap.checkIns}
          </div>
          {wrap.lastWeek > 0 && delta !== 0 && (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                padding: "20px 36px",
                background: brand.flame,
                border: `5px solid ${brand.ink}`,
                borderRadius: 28,
                boxShadow: `10px 10px 0 ${brand.ink}`,
                transform: "rotate(-6deg)",
              }}
            >
              <div style={{ display: "flex", ...display, fontSize: 80 }}>{delta > 0 ? `+${delta}` : `${delta}`}</div>
              <div style={{ display: "flex", ...caps, fontSize: 22 }}>{w.checkIns.vsLastWeek}</div>
            </div>
          )}
        </div>
        <div style={{ display: "flex", ...display, fontSize: 64, lineHeight: 1.1 }}>
          {w.story.times()}
        </div>

        {/* Day by day */}
        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            gap: 20,
            height: 240,
            marginTop: 72,
            padding: 28,
            background: brand.white,
            border: `5px solid ${brand.ink}`,
            borderRadius: 32,
            boxShadow: `12px 12px 0 ${brand.ink}`,
          }}
        >
          {wrap.days.map((d) => {
            const pct = d.due === 0 ? 0 : d.done / d.due;
            const filled = d.level === "all" || d.level === "some";
            return (
              <div
                key={d.date}
                style={{
                  display: "flex",
                  flex: 1,
                  height: filled ? `${Math.max(pct, 0.15) * 100}%` : 12,
                  background: d.level === "all" ? brand.lime : d.level === "some" ? brand.sky : brand.lineSoft,
                  border: filled ? `5px solid ${brand.ink}` : "none",
                  borderRadius: 14,
                }}
              />
            );
          })}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 36, marginTop: "auto" }}>
          {wrap.longestStreak &&
            stat(
              w.streak.label,
              "🔥",
              w.streak.value(wrap.longestStreak.count, wrap.longestStreak.weekly),
              `${wrap.longestStreak.emoji} ${wrap.longestStreak.name}`,
              brand.flame,
              brand.white,
            )}
          {wrap.mostConsistent &&
            stat(
              w.consistent.label,
              wrap.mostConsistent.emoji,
              `${wrap.mostConsistent.done} / ${wrap.mostConsistent.due}`,
              wrap.mostConsistent.name,
              brand.lime,
              brand.ink,
            )}
        </div>
      </div>
    ),
    {
      width: 1080,
      height: 1920,
      fonts: fonts.length ? fonts : undefined,
      headers: { "Cache-Control": "private, no-store" },
    },
  );
}
