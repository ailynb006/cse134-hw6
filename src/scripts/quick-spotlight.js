const STORAGE_KEY = "recruiter-spotlight-mode";
const EXCLUDED_PATTERNS = [/cse/i,/\bhw[-_0-9]?/i,/^hw/i,/\blab[-_0-9]?/i,/^lab/i,/\bexercise/i,];

function isExcludedRepo(repo) {
  if (!repo || repo.fork || repo.archived) return true;
  const target = `${repo.name || ""} ${repo.description || ""}`;
  return EXCLUDED_PATTERNS.some((pattern) => pattern.test(target));
}

function isSafeUrl(url) {
  if (typeof url !== "string") return false;
  return url.startsWith("https://") || url.startsWith("http://");
}

function formatMonthYear(isoDate) {
  if (!isoDate) return "";
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleDateString("en-US", { month: "short", year: "numeric" });
}

class RecruiterSpotlight extends HTMLElement {
  static get observedAttributes() {
    return ["mode", "username"];
  }

  constructor() {
    super();
    this.state = {
      status: "idle", // "idle" | "loading" | "loaded" | "error"
      errorMessage: "",
      profile: null,
      repos: [],
    };
    this._rendered = false;
  }

  connectedCallback() {
    if (!this._rendered) {
      this._buildShell();
      this._rendered = true;
    }

    const savedMode = this._readSavedMode();
    const currentMode = this.getAttribute("mode");
    if (savedMode && currentMode !== savedMode) {
      this.setAttribute("mode", savedMode);
    } else if (!currentMode) {
      this.setAttribute("mode", "compact");
    }

    this._syncModeUI();
    this.loadSpotlightData();
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (oldValue === newValue || !this._rendered) return;

    if (name === "mode") {
      const normalized = newValue === "detailed" ? "detailed" : "compact";
      if (newValue !== normalized) {
        this.setAttribute("mode", normalized);
        return;
      }
      this._saveMode(normalized);
      this._syncModeUI();
      this._renderContent();
    } else if (name === "username") {
      this.loadSpotlightData();
    }
  }

  _readSavedMode() {
    try {
      const value = window.localStorage.getItem(STORAGE_KEY);
      return value === "detailed" || value === "compact" ? value : null;
    } catch {
      return null;
    }
  }

  _saveMode(mode) {
    try {
      window.localStorage.setItem(STORAGE_KEY, mode);
    } catch {
      // Ignore storage quota or privacy-mode errors
    }
  }

  _getUsername() {
    return (this.getAttribute("username") || "").trim() || "ailynb006";
  }

  _buildShell() {
    this.innerHTML = "";

    const container = document.createElement("div");
    container.className = "spotlight-card";

    const header = document.createElement("div");
    header.className = "spotlight-header";

    const titleGroup = document.createElement("div");
    const heading = document.createElement("h3");
    heading.className = "spotlight-heading";
    heading.textContent = "Recruiter Quick-Scan Spotlight";

    const subtitle = document.createElement("p");
    subtitle.className = "spotlight-subtitle";
    subtitle.textContent = "Live profile status and filtered project highlights (excludes forks, CSE, hw, lab, and exercise repos).";

    titleGroup.append(heading, subtitle);

    const statusBadge = document.createElement("span");
    statusBadge.className = "spotlight-badge";
    statusBadge.setAttribute("aria-live", "polite");

    header.append(titleGroup, statusBadge);

    const body = document.createElement("div");
    body.className = "spotlight-body";
    body.setAttribute("aria-live", "polite");

    container.append(header, body);
    this.appendChild(container);

    this._statusBadge = statusBadge;
    this._bodyEl = body;
  }

  _syncModeUI() {
    const mode = this.getAttribute("mode") === "detailed" ? "detailed" : "compact";
    this.dataset.mode = mode;

    const control = document.querySelector(`[data-spotlight-control][data-target-id="${this.id}"]`);
    if (control instanceof HTMLSelectElement) {
      control.value = mode;
    } else if (control instanceof HTMLButtonElement) {
      control.setAttribute("aria-pressed", String(mode === "detailed"));
      control.textContent = mode === "detailed" ? "View: Detailed" : "View: Compact";
    }
  }

  async loadSpotlightData() {
    if (!this._rendered) return;
    const username = this._getUsername();

    if (!username || username === "YOUR_GITHUB_USERNAME") {
      this.state = {
        status: "error",
        errorMessage: "Set your GitHub username on the spotlight element to load live profile and project data.",
        profile: null,
        repos: [],
      };
      this._renderContent();
      return;
    }

    this.state = { ...this.state, status: "loading", errorMessage: "" };
    this._renderContent();

    const headers = { Accept: "application/vnd.github+json" };

    try {
      const [profileRes, reposRes] = await Promise.all([
        fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, { headers }),
        fetch(`https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&sort=updated`, { headers }),
      ]);

      if (!profileRes.ok || !reposRes.ok) {
        const statusCode = !profileRes.ok ? profileRes.status : reposRes.status;
        throw new Error(`GitHub returned status ${statusCode}.`);
      }

      const [profileData, reposData] = await Promise.all([profileRes.json(), reposRes.json()]);

      const filteredRepos = (Array.isArray(reposData) ? reposData : [])
        .filter((repo) => !isExcludedRepo(repo))
        .sort((a, b) => {
          const starDiff = (b.stargazers_count || 0) - (a.stargazers_count || 0);
          if (starDiff !== 0) return starDiff;
          return new Date(b.pushed_at || b.updated_at || 0) - new Date(a.pushed_at || a.updated_at || 0);
        })
        .slice(0, 4);

      this.state = {
        status: "loaded",
        errorMessage: "",
        profile: profileData,
        repos: filteredRepos,
      };
    } catch (err) {
      this.state = {
        status: "error",
        errorMessage:
          err instanceof Error && err.message
            ? `Could not load GitHub spotlight (${err.message})`
            : "Could not load GitHub spotlight due to a network or API issue.",
        profile: null,
        repos: [],
      };
    }

    this._renderContent();
  }

  _renderContent() {
    if (!this._bodyEl || !this._statusBadge) return;
    const mode = this.getAttribute("mode") === "detailed" ? "detailed" : "compact";
    const { status, errorMessage, profile, repos } = this.state;

    this._bodyEl.innerHTML = "";

    if (status === "loading") {
      this._statusBadge.textContent = "Loading…";
      const loadingMsg = document.createElement("p");
      loadingMsg.className = "spotlight-status";
      loadingMsg.textContent = "Fetching GitHub profile status and filtered repositories…";
      this._bodyEl.appendChild(loadingMsg);
      return;
    }

    if (status === "error") {
      this._statusBadge.textContent = "Unavailable";
      const errorBox = document.createElement("div");
      errorBox.className = "spotlight-error";
      errorBox.setAttribute("role", "alert");

      const msg = document.createElement("p");
      msg.textContent = errorMessage;

      const retryBtn = document.createElement("button");
      retryBtn.type = "button";
      retryBtn.className = "spotlight-retry-btn";
      retryBtn.textContent = "Retry";
      retryBtn.addEventListener("click", () => {
        this.loadSpotlightData();
      });

      errorBox.append(msg, retryBtn);
      this._bodyEl.appendChild(errorBox);
      return;
    }

    this._statusBadge.textContent = mode === "detailed" ? "Detailed View" : "Compact View";

    if (profile) {
      const profileStrip = document.createElement("div");
      profileStrip.className = "spotlight-profile";

      const identity = document.createElement("p");
      identity.className = "spotlight-identity";
      const displayName = profile.name || profile.login;
      identity.textContent = `${displayName} (@${profile.login})`;

      if (profile.bio) {
        const bio = document.createElement("p");
        bio.className = "spotlight-bio";
        bio.textContent = profile.bio;
        profileStrip.append(identity, bio);
      } else {
        profileStrip.append(identity);
      }

      const metaLine = document.createElement("p");
      metaLine.className = "spotlight-meta";
      const metaParts = [];
      if (profile.company) metaParts.push(profile.company);
      if (profile.location) metaParts.push(profile.location);
      if (typeof profile.public_repos === "number") {
        metaParts.push(`${profile.public_repos} public repos`);
      }
      metaLine.textContent = metaParts.join(" · ");
      if (metaParts.length > 0) {
        profileStrip.appendChild(metaLine);
      }

      if (isSafeUrl(profile.html_url)) {
        const profileLink = document.createElement("a");
        profileLink.href = profile.html_url;
        profileLink.target = "_blank";
        profileLink.rel = "noopener noreferrer";
        profileLink.textContent = "GitHub Profile";
        profileStrip.appendChild(profileLink);
      }

      this._bodyEl.appendChild(profileStrip);
    }

    if (!repos.length) {
      const emptyMsg = document.createElement("p");
      emptyMsg.className = "spotlight-status";
      emptyMsg.textContent = "No non-coursework public repositories matched the spotlight filter.";
      this._bodyEl.appendChild(emptyMsg);
      return;
    }

    const list = document.createElement("ul");
    list.className = "spotlight-list";

    repos.forEach((repo) => {
      const item = document.createElement("li");
      item.className = "spotlight-item";

      const topRow = document.createElement("div");
      topRow.className = "spotlight-item-top";

      if (isSafeUrl(repo.html_url)) {
        const repoLink = document.createElement("a");
        repoLink.href = repo.html_url;
        repoLink.target = "_blank";
        repoLink.rel = "noopener noreferrer";
        repoLink.className = "spotlight-repo-link";
        repoLink.textContent = repo.name;
        topRow.appendChild(repoLink);
      } else {
        const repoName = document.createElement("span");
        repoName.className = "spotlight-repo-name";
        repoName.textContent = repo.name;
        topRow.appendChild(repoName);
      }

      if (repo.language) {
        const langTag = document.createElement("span");
        langTag.className = "spotlight-tag";
        langTag.textContent = repo.language;
        topRow.appendChild(langTag);
      }

      item.appendChild(topRow);

      if (repo.description) {
        const desc = document.createElement("p");
        desc.className = "spotlight-desc";
        desc.textContent = repo.description;
        item.appendChild(desc);
      }

      if (mode === "detailed") {
        const detailMeta = document.createElement("p");
        detailMeta.className = "spotlight-detail-meta";
        const parts = [];
        const updatedLabel = formatMonthYear(repo.pushed_at || repo.updated_at);
        if (updatedLabel) parts.push(`Updated ${updatedLabel}`);
        if (typeof repo.stargazers_count === "number") parts.push(`★ ${repo.stargazers_count}`);
        if (Array.isArray(repo.topics) && repo.topics.length > 0) {
          parts.push(`Topics: ${repo.topics.slice(0, 4).join(", ")}`);
        }
        detailMeta.textContent = parts.join(" · ");
        if (parts.length > 0) {
          item.appendChild(detailMeta);
        }

        if (isSafeUrl(repo.homepage)) {
          const demoLink = document.createElement("a");
          demoLink.href = repo.homepage;
          demoLink.target = "_blank";
          demoLink.rel = "noopener noreferrer";
          demoLink.className = "spotlight-demo-link";
          demoLink.textContent = "Live Demo";
          item.appendChild(demoLink);
        }
      }

      list.appendChild(item);
    });

    this._bodyEl.appendChild(list);
  }
}

function wireSpotlightControls() {
  document.querySelectorAll("[data-spotlight-control]").forEach((control) => {
    const targetId = control.getAttribute("data-target-id");
    const targetEl = targetId ? document.getElementById(targetId) : document.querySelector("recruiter-spotlight");
    if (!targetEl) return;

    if (control instanceof HTMLSelectElement) {
      control.addEventListener("change", () => {
        targetEl.setAttribute("mode", control.value);
      });
    } else if (control instanceof HTMLButtonElement) {
      control.addEventListener("click", () => {
        const nextMode = targetEl.getAttribute("mode") === "detailed" ? "compact" : "detailed";
        targetEl.setAttribute("mode", nextMode);
      });
    }
  });
}

if (!customElements.get("recruiter-spotlight")) {
  customElements.define("recruiter-spotlight", RecruiterSpotlight);
}

wireSpotlightControls();