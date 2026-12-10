"use client";

import { useEffect, useState } from "react";
import type { GitHubRepo } from "@/app/api/github/route";

export default function GitHubRepos() {
  const [repos, setRepos] = useState<GitHubRepo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/github")
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        if (Array.isArray(data.repos) && data.repos.length > 0) {
          setRepos(data.repos);
        } else if (data.error) {
          setError(data.error);
        }
      })
      .catch(() => {
        if (active) setError("Could not load repositories.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="gh-grid">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="gh-card gh-skeleton" aria-hidden="true">
            <div className="gh-skel-line short" />
            <div className="gh-skel-line" />
            <div className="gh-skel-line mid" />
          </div>
        ))}
      </div>
    );
  }

  if (error || repos.length === 0) {
    return (
      <div className="gh-empty">
        <p>{error || "No public repositories found."}</p>
        <a
          href="https://github.com/tellapallyakhil"
          target="_blank"
          rel="noopener noreferrer"
          className="btn-ghost"
        >
          Visit GitHub Profile
        </a>
      </div>
    );
  }

  return (
    <>
      <div className="gh-grid">
        {repos.map((repo) => (
          <a
            key={repo.id}
            href={repo.url}
            target="_blank"
            rel="noopener noreferrer"
            className="gh-card"
          >
            <div className="gh-card-top">
              <div className="gh-title-row">
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="gh-repo-icon"
                  aria-hidden="true"
                >
                  <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
                  <path d="M9 18c-4.51 2-5-2-7-2" />
                </svg>
                <h3 className="gh-name">{repo.name}</h3>
              </div>
              {repo.isPinned && <span className="gh-pinned">Pinned</span>}
            </div>

            <p className="gh-desc">
              {repo.description || "Open-source repository on GitHub."}
            </p>

            {repo.topics.length > 0 && (
              <div className="gh-topics">
                {repo.topics.slice(0, 3).map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </div>
            )}

            <div className="gh-meta">
              <div className="gh-meta-left">
                {repo.language && (
                  <span className="gh-lang">
                    <span
                      className="gh-lang-dot"
                      style={{
                        background: repo.languageColor || "var(--accent)",
                      }}
                    />
                    {repo.language}
                  </span>
                )}
                <span className="gh-stat" title="Stars">
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                  >
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                  </svg>
                  {repo.stars}
                </span>
                <span className="gh-stat" title="Forks">
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="18" r="3" />
                    <circle cx="6" cy="6" r="3" />
                    <circle cx="18" cy="6" r="3" />
                    <path d="M18 9v2c0 .6-.4 1-1 1H7c-.6 0-1-.4-1-1V9" />
                    <path d="M12 12v3" />
                  </svg>
                  {repo.forks}
                </span>
              </div>
              <span className="gh-arrow">View →</span>
            </div>
          </a>
        ))}
      </div>

      <div className="gh-footer">
        <a
          href="https://github.com/tellapallyakhil"
          target="_blank"
          rel="noopener noreferrer"
          className="btn-ghost"
        >
          View All Repositories on GitHub
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            aria-hidden="true"
          >
            <path d="M5 12h14" />
            <path d="m12 5 7 7-7 7" />
          </svg>
        </a>
      </div>
    </>
  );
}
