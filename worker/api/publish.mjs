import {
  ALLOWED_JSON_FILES,
  MAX_IMAGES_PER_PUBLISH,
  SITE_DIR,
  getEnv,
  getSessionCookie,
  getSigningSecret,
  isSameOrigin,
  jsonResponse,
  validateImageUpload,
  verifySession,
} from "./_lib/security.mjs";

async function ghRequest(token, repo, endpoint, options = {}) {
  const url = `https://api.github.com/repos/${repo}${endpoint}`;
  const res = await fetch(url, {
    ...options,
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      "X-GitHub-Api-Version": "2022-11-28",
      "Content-Type": "application/json",
      "User-Agent": "aava-floristi-owner-editor",
      ...(options.headers || {}),
    },
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`GitHub API ${res.status}: ${errText.slice(0, 220)}`);
  }
  return res.json();
}

export default async (req, context) => {
  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  if (!isSameOrigin(req)) {
    return jsonResponse({ error: "Cross-origin requests are not allowed." }, 403);
  }

  const env = context && context.env;
  const signingSecret = getSigningSecret(env);
  const token = getSessionCookie(req);
  if (!signingSecret || !verifySession(token, signingSecret)) {
    return jsonResponse({ error: "Session expired. Please sign in again." }, 401);
  }

  const ghToken = getEnv("GITHUB_TOKEN", env).trim();
  const ghRepo = getEnv("GITHUB_REPO", env).trim().replace(/^https?:\/\/github\.com\//i, "").replace(/\.git$/i, "");
  const ghBranch = (getEnv("GITHUB_BRANCH", env) || "main").trim();

  if (!ghToken || !/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(ghRepo)) {
    return jsonResponse(
      { error: "GitHub publish settings (GITHUB_TOKEN / GITHUB_REPO) are not configured in Cloudflare yet." },
      503
    );
  }

  let payload;
  try {
    payload = await req.json();
  } catch {
    return jsonResponse({ error: "Invalid JSON payload." }, 400);
  }

  const filesObj = payload && typeof payload.files === "object" && payload.files !== null ? payload.files : {};
  const imagesArr = Array.isArray(payload && payload.images) ? payload.images : [];

  if (imagesArr.length > MAX_IMAGES_PER_PUBLISH) {
    return jsonResponse({ error: `You can upload up to ${MAX_IMAGES_PER_PUBLISH} photos per publish.` }, 400);
  }

  const blobsToCreate = [];

  for (const [filePath, data] of Object.entries(filesObj)) {
    if (!ALLOWED_JSON_FILES.has(filePath)) {
      return jsonResponse({ error: `Editing '${filePath}' is not allowed.` }, 400);
    }
    if (!data || typeof data !== "object" || Array.isArray(data)) {
      return jsonResponse({ error: `Invalid content structure for '${filePath}'.` }, 400);
    }
    const serialized = JSON.stringify(data, null, 2) + "\n";
    if (serialized.length > 250_000) {
      return jsonResponse({ error: `Content file '${filePath}' is too large.` }, 400);
    }
    blobsToCreate.push({
      path: SITE_DIR + filePath,
      content: serialized,
      encoding: "utf-8",
    });
  }

  try {
    for (const img of imagesArr) {
      const validated = validateImageUpload(img && img.filename, img && img.dataUrl);
      blobsToCreate.push({
        path: validated.repoPath,
        content: validated.base64,
        encoding: "base64",
      });
    }
  } catch (err) {
    return jsonResponse({ error: err.message }, 400);
  }

  if (blobsToCreate.length === 0) {
    return jsonResponse({ error: "No changes to publish." }, 400);
  }

  try {
    const encodedBranch = encodeURIComponent(ghBranch);
    const refData = await ghRequest(ghToken, ghRepo, `/git/ref/heads/${encodedBranch}`);
    const latestCommitSha = refData.object.sha;

    const latestCommit = await ghRequest(ghToken, ghRepo, `/git/commits/${latestCommitSha}`);
    const baseTreeSha = latestCommit.tree.sha;

    const treeEntries = [];
    for (const item of blobsToCreate) {
      const blob = await ghRequest(ghToken, ghRepo, "/git/blobs", {
        method: "POST",
        body: JSON.stringify({
          content: item.content,
          encoding: item.encoding,
        }),
      });
      treeEntries.push({
        path: item.path,
        mode: "100644",
        type: "blob",
        sha: blob.sha,
      });
    }

    const newTree = await ghRequest(ghToken, ghRepo, "/git/trees", {
      method: "POST",
      body: JSON.stringify({
        base_tree: baseTreeSha,
        tree: treeEntries,
      }),
    });

    const summaryNote =
      typeof payload.commitNote === "string" && payload.commitNote.trim()
        ? payload.commitNote.trim().slice(0, 80)
        : "Update boutique content via On-Page Editor";

    const newCommit = await ghRequest(ghToken, ghRepo, "/git/commits", {
      method: "POST",
      body: JSON.stringify({
        message: summaryNote,
        tree: newTree.sha,
        parents: [latestCommitSha],
      }),
    });

    await ghRequest(ghToken, ghRepo, `/git/refs/heads/${encodedBranch}`, {
      method: "PATCH",
      body: JSON.stringify({ sha: newCommit.sha }),
    });

    return jsonResponse({
      ok: true,
      commitSha: newCommit.sha.slice(0, 7),
      committedFiles: blobsToCreate.map((b) => b.path),
    });
  } catch (err) {
    console.error("Publish error:", err);
    const msg = String((err && err.message) || "");
    let hint = "Could not save changes to GitHub. Check Cloudflare secrets and try again.";
    if (msg.includes("GitHub API 401")) {
      hint = "GitHub rejected GITHUB_TOKEN (401). Please generate a fresh token and update GITHUB_TOKEN in Cloudflare.";
    } else if (msg.includes("GitHub API 403")) {
      hint = "GitHub token lacks write permission (403). Make sure Repository permissions -> Contents is set to Read and write for Notahuman1998/aava-floristi-web.";
    } else if (msg.includes("GitHub API 404")) {
      hint = "GitHub repo or branch not found (404). Check GITHUB_REPO, GITHUB_BRANCH, and that the token includes this repository.";
    } else if (msg.includes("GitHub API 422")) {
      hint = "GitHub rejected the branch update (422). Check if branch protection is enabled on this branch.";
    }
    return jsonResponse({ error: hint }, 502);
  }
};
