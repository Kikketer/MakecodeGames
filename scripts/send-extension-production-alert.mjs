import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const requiredEnv = ["GITHUB_EVENT_PATH", "GITHUB_REPOSITORY", "GITHUB_TOKEN", "SMTP_USERNAME", "SMTP_PASSWORD"];
for (const name of requiredEnv) {
  if (!process.env[name]) throw new Error(`Missing required environment variable: ${name}`);
}

const event = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, "utf8"));
const workflowRun = event.workflow_run;
const testMode = process.env.EXTENSION_ALERT_TEST === "true";
if (!workflowRun && !testMode) throw new Error("This script must run from a workflow_run event or explicit test mode");

if (
  !testMode &&
  (workflowRun.conclusion !== "success" ||
    workflowRun.head_branch !== "main" ||
    workflowRun.event !== "push")
) {
  console.log("No production push deployment; skipping extension alert.");
  process.exit(0);
}

const repository = process.env.GITHUB_REPOSITORY;
const token = process.env.GITHUB_TOKEN;
const smtpUsername = process.env.SMTP_USERNAME;
const smtpPassword = process.env.SMTP_PASSWORD;
const notifyEmail = process.env.NOTIFY_EMAIL || smtpUsername;

async function githubJson(url) {
  const response = await fetch(url, {
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      "X-GitHub-Api-Version": "2022-11-28",
    },
  });
  if (!response.ok) {
    throw new Error(`GitHub API ${response.status} for ${url}: ${await response.text()}`);
  }
  return response.json();
}

function addedExtensionDocs(commit) {
  const found = new Map();
  for (const file of commit.files ?? []) {
    if (file.status !== "added") continue;
    const match = /^content\/extensions\/([^/]+)\/([^/]+)\.ts$/.exec(file.filename ?? "");
    if (!match) continue;
    const owner = match[1];
    const repo = match[2];
    found.set(`${owner}/${repo}`.toLowerCase(), { owner, repo });
  }
  return [...found.values()];
}

function formatExtension(extension, index) {
  return [
    `${index + 1}. ${extension.owner}/${extension.repo}`,
    `   Docs: https://makecode.games/extensions/${extension.owner}/${extension.repo}`,
    `   Source: https://github.com/${extension.owner}/${extension.repo}`,
  ].join("\n");
}

function writeEmail(extensions) {
  const subject = extensions.length === 1
    ? `[makecode.games] new extension live: ${extensions[0].owner}/${extensions[0].repo}`
    : `[makecode.games] ${extensions.length} new extensions live`;
  const intro = extensions.length === 1
    ? "A new MakeCode Arcade extension has been deployed to production on makecode.games."
    : `${extensions.length} new MakeCode Arcade extensions have been deployed to production on makecode.games.`;
  const body = [
    intro,
    "",
    ...extensions.map(formatExtension),
    "",
    `Production deploy: ${workflowRun.html_url}`,
    `Commit: ${workflowRun.head_sha}`,
    "",
    "Cover-art reminder: create a small game using the extension, capture a GIF, and replace the generated block art.",
  ].join("\n");

  return [
    `From: MakecodeGames Alerts <${smtpUsername}>`,
    `To: ${notifyEmail}`,
    `Subject: ${subject}`,
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=utf-8",
    "",
    body,
    "",
  ].join("\r\n");
}

function sendEmail(message) {
  const directory = mkdtempSync(path.join(tmpdir(), "extension-production-mail-"));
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

if (testMode) {
  const body = [
    "This is a test email for the MakecodeGames production extension alert path.",
    "",
    "It verifies only SMTP delivery; no extension deployment is attached.",
  ].join("\n");
  sendEmail([
    `From: MakecodeGames Alerts <${smtpUsername}>`,
    `To: ${notifyEmail}`,
    "Subject: [makecode.games] extension alert test",
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=utf-8",
    "",
    body,
    "",
  ].join("\r\n"));
  console.log("Sent extension production alert test email.");
  process.exit(0);
}

const commit = await githubJson(`https://api.github.com/repos/${repository}/commits/${workflowRun.head_sha}`);

// Production deploys cancel superseded in-progress runs. During a direct
// documentation batch, several pushes can therefore be represented only by
// the final successful deployment. Compare that deployment back to the prior
// successful production deployment instead of merely to the commit parent so
// every newly live extension is included in the email.
const deploymentRuns = await githubJson(
  `https://api.github.com/repos/${repository}/actions/workflows/deploy-cloudflare-pages.yml/runs?branch=main&event=push&status=success&per_page=10`,
);
const currentCreatedAt = Date.parse(workflowRun.created_at ?? "");
const previousSuccessfulDeploy = (deploymentRuns.workflow_runs ?? []).find(
  (run) =>
    run.id !== workflowRun.id &&
    run.head_sha !== workflowRun.head_sha &&
    (!Number.isFinite(currentCreatedAt) || Date.parse(run.created_at ?? "") < currentCreatedAt),
);
const baseSha = previousSuccessfulDeploy?.head_sha ?? commit.parents?.[0]?.sha;
const diff = baseSha
  ? await githubJson(`https://api.github.com/repos/${repository}/compare/${baseSha}...${workflowRun.head_sha}`)
  : commit;
// The compare endpoint can truncate its aggregate file list at 300 files,
// while generated extension documentation often adds many SVG placeholder
// files. Inspect each commit instead so a batch with hundreds of aggregate
// placeholder files still reports every extension.
const comparedCommits = diff.commits ?? [];
let extensions = [];
if (comparedCommits.length > 0) {
  const detailedCommits = await Promise.all(
    comparedCommits.map((entry) => githubJson(entry.url)),
  );
  const byExtension = new Map();
  for (const detailedCommit of detailedCommits) {
    for (const extension of addedExtensionDocs(detailedCommit)) {
      byExtension.set(`${extension.owner}/${extension.repo}`.toLowerCase(), extension);
    }
  }
  extensions = [...byExtension.values()];
} else {
  extensions = addedExtensionDocs(diff);
}

if (extensions.length === 0) {
  console.log("Production deploy did not add an extension doc; skipping email.");
} else {
  sendEmail(writeEmail(extensions));
  console.log(`Sent production alert for ${extensions.map((extension) => `${extension.owner}/${extension.repo}`).join(", ")}`);
}
