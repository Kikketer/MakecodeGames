import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const requiredEnv = [
  "SUPABASE_URL",
  "SUPABASE_SERVICE_ROLE_KEY",
  "SMTP_USERNAME",
  "SMTP_PASSWORD",
];

for (const name of requiredEnv) {
  if (!process.env[name]) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
}

const supabaseUrl = process.env.SUPABASE_URL.replace(/\/$/, "");
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const smtpUsername = process.env.SMTP_USERNAME;
const smtpPassword = process.env.SMTP_PASSWORD;
const notifyEmail = process.env.NOTIFY_EMAIL || smtpUsername;

function supabaseHeaders(extra = {}) {
  const headers = {
    apikey: serviceKey,
    ...extra,
  };
  // Supabase's sb_* secret keys are not JWTs and must only be sent in apikey.
  if (!serviceKey.startsWith("sb_")) headers.Authorization = `Bearer ${serviceKey}`;
  return headers;
}

async function fetchPendingAlerts() {
  const url = new URL(`${supabaseUrl}/rest/v1/click_guard_alerts`);
  url.searchParams.set(
    "select",
    "id,triggered_at,window_start,window_count,limit_count,disabled_until,reason",
  );
  url.searchParams.set("notified_at", "is.null");
  url.searchParams.set("order", "triggered_at.asc");
  url.searchParams.set("limit", "20");

  const response = await fetch(url, { headers: supabaseHeaders() });
  if (!response.ok) {
    throw new Error(`Could not read click guard alerts: HTTP ${response.status} ${await response.text()}`);
  }
  return response.json();
}

function formatAlert(alert, index) {
  return [
    `${index + 1}. ${alert.reason}`,
    `   Triggered: ${alert.triggered_at}`,
    `   Window started: ${alert.window_start}`,
    `   Clicks seen: ${alert.window_count} (limit ${alert.limit_count})`,
    `   Click tracking disabled until: ${alert.disabled_until}`,
  ].join("\n");
}

function writeEmail(alerts) {
  const body = [
    "makecode.games click tracking was automatically shut down after the click-rate guard tripped.",
    "Game pages and links still work; only click metrics are being discarded while the guard is disabled.",
    "",
    ...alerts.map(formatAlert),
    "",
    "The guard re-enables click tracking after the disabled-until time. If abuse continues it can trip again.",
    "Optional runtime tuning is available through CLICK_IP_LIMIT, CLICK_GLOBAL_LIMIT, CLICK_WINDOW_SECONDS, and CLICK_SHUTDOWN_SECONDS on the Cloudflare Pages project.",
  ].join("\n");

  return [
    `From: MakecodeGames Alerts <${smtpUsername}>`,
    `To: ${notifyEmail}`,
    `Subject: [makecode.games] click tracking shut down after abuse`,
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=utf-8",
    "",
    body,
    "",
  ].join("\r\n");
}

function sendEmail(message) {
  const directory = mkdtempSync(path.join(tmpdir(), "click-abuse-mail-"));
  try {
    const file = path.join(directory, "mail.txt");
    writeFileSync(file, message);
    const result = spawnSync(
      "curl",
      [
        "-sS",
        "--fail-with-body",
        "smtp://smtp.mail.me.com:587",
        "--ssl-reqd",
        "--user",
        `${smtpUsername}:${smtpPassword}`,
        "--mail-from",
        smtpUsername,
        "--mail-rcpt",
        notifyEmail,
        "--upload-file",
        file,
      ],
      { encoding: "utf8" },
    );
    if (result.error) throw result.error;
    if (result.status !== 0) {
      throw new Error(`SMTP send failed: ${result.stderr || result.stdout || `exit ${result.status}`}`);
    }
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}

async function markNotified(alerts) {
  const ids = alerts.map((alert) => alert.id).join(",");
  const url = new URL(`${supabaseUrl}/rest/v1/click_guard_alerts`);
  url.searchParams.set("id", `in.(${ids})`);

  const response = await fetch(url, {
    method: "PATCH",
    headers: supabaseHeaders({
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    }),
    body: JSON.stringify({ notified_at: new Date().toISOString() }),
  });
  if (!response.ok) {
    throw new Error(`Could not mark click guard alerts notified: HTTP ${response.status} ${await response.text()}`);
  }
}

const alerts = await fetchPendingAlerts();
if (alerts.length === 0) {
  console.log("No pending click guard alerts.");
} else {
  sendEmail(writeEmail(alerts));
  await markNotified(alerts);
  console.log(`Sent and marked ${alerts.length} click guard alert(s).`);
}
