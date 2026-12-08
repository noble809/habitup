/**
 * Reminder email content (pure, unit tested). Plain inline-styled HTML so it
 * renders in every mail client, plus a text version.
 */
import { brand } from "./brand-colors";
import { formatTime } from "./dates";
import { t } from "./i18n";

const m = t.reminderEmail;

const escape = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c);

export interface ReminderEmailInput {
  name: string;
  habits: { name: string; emoji: string; reminderTime: string }[];
  appUrl: string;
  unsubscribeUrl: string;
  test?: boolean;
}

export function reminderEmail({ name, habits, appUrl, unsubscribeUrl, test = false }: ReminderEmailInput) {
  const subject = test
    ? m.testSubject
    : habits.length === 1
      ? m.subjectOne(habits[0].emoji, habits[0].name)
      : m.subjectMany(habits.length);
  const intro = test ? m.testIntro : m.intro(habits.length);

  const text = [
    m.greeting(name),
    "",
    intro,
    ...habits.map((h) => `• ${h.emoji} ${h.name} (${formatTime(h.reminderTime)})`),
    "",
    `${m.cta} : ${appUrl}`,
    "",
    m.why,
    `${m.unsubscribe} : ${unsubscribeUrl}`,
  ].join("\n");

  const rows = habits
    .map(
      (h) => `<tr><td style="padding:10px 14px;border:2px solid ${brand.ink};border-radius:14px;background:${brand.white};font-size:16px;">
        <span style="font-size:20px;">${escape(h.emoji)}</span>&nbsp; <strong>${escape(h.name)}</strong>
        <span style="color:${brand.inkSoft};">&nbsp;· ${escape(formatTime(h.reminderTime))}</span></td></tr>
        <tr><td style="height:8px;"></td></tr>`,
    )
    .join("");

  const html = `<!doctype html><html lang="fr"><body style="margin:0;background:${brand.cream};font-family:'DM Sans',Arial,sans-serif;color:${brand.ink};">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${brand.cream};padding:32px 16px;"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;">
<tr><td style="font-size:22px;font-weight:800;padding-bottom:20px;">HabitUp</td></tr>
<tr><td style="background:${brand.violet};color:${brand.white};border:2px solid ${brand.ink};border-radius:22px;padding:24px;">
  <p style="margin:0 0 6px;font-size:14px;">${escape(m.greeting(name))}</p>
  <p style="margin:0;font-size:22px;font-weight:800;line-height:1.2;">${escape(intro)}</p>
</td></tr>
<tr><td style="height:16px;"></td></tr>
<tr><td><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}</table></td></tr>
<tr><td style="padding-top:8px;"><a href="${escape(appUrl)}" style="display:inline-block;background:${brand.lime};color:${brand.ink};border:2px solid ${brand.ink};border-radius:999px;padding:14px 24px;font-weight:700;text-decoration:none;">${escape(m.cta)} →</a></td></tr>
<tr><td style="padding-top:28px;font-size:13px;color:${brand.inkSoft};">${escape(m.why)}<br><a href="${escape(unsubscribeUrl)}" style="color:${brand.inkSoft};">${escape(m.unsubscribe)}</a></td></tr>
</table></td></tr></table></body></html>`;

  return { subject, text, html };
}
