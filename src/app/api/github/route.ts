import { NextResponse } from "next/server";

export interface GitHubRepo {
  id: string;
  name: string;
  description: string | null;
  url: string;
  homepageUrl: string | null;
  language: string | null;
  languageColor: string | null;
  stars: number;
  forks: number;
  topics: string[];
  updatedAt: string;
  isPinned: boolean;
}

const USERNAME = process.env.GITHUB_USERNAME || "tellapallyakhil";

const GRAPHQL_QUERY = `
  query ($login: String!) {
    user(login: $login) {
      pinnedItems(first: 6, types: REPOSITORY) {
        nodes {
          ... on Repository {
            id
            name
            description
            url
            homepageUrl
            stargazerCount
            forkCount
            updatedAt
            primaryLanguage {
              name
              color
            }
            repositoryTopics(first: 4) {
              nodes {
                topic {
                  name
                }
              }
            }
          }
        }
      }
      repositories(
        first: 10
        ownerAffiliations: OWNER
        isFork: false
        privacy: PUBLIC
        orderBy: { field: UPDATED_AT, direction: DESC }
      ) {
        nodes {
          id
          name
          description
          url
          homepageUrl
          stargazerCount
          forkCount
          updatedAt
          primaryLanguage {
            name
            color
          }
          repositoryTopics(first: 4) {
            nodes {
              topic {
                name
              }
            }
          }
        }
      }
    }
  }
`;

interface GraphQLRepoNode {
  id: string;
  name: string;
  description: string | null;
  url: string;
  homepageUrl: string | null;
  stargazerCount: number;
  forkCount: number;
  updatedAt: string;
  primaryLanguage: { name: string; color: string | null } | null;
  repositoryTopics: { nodes: { topic: { name: string } }[] };
}

function mapGraphQLNode(node: GraphQLRepoNode, isPinned: boolean): GitHubRepo {
  return {
    id: node.id,
    name: node.name,
    description: node.description,
    url: node.url,
    homepageUrl: node.homepageUrl || null,
    language: node.primaryLanguage?.name || null,
    languageColor: node.primaryLanguage?.color || null,
    stars: node.stargazerCount,
    forks: node.forkCount,
    topics: node.repositoryTopics?.nodes.map((t) => t.topic.name) || [],
    updatedAt: node.updatedAt,
    isPinned,
  };
}

interface RestRepo {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  topics?: string[];
  updated_at: string;
  fork: boolean;
}

async function fetchViaRest(token?: string): Promise<GitHubRepo[]> {
  const headers: HeadersInit = {
    Accept: "application/vnd.github+json",
    "User-Agent": "portfolio-app",
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(
    `https://api.github.com/users/${encodeURIComponent(USERNAME)}/repos?sort=updated&per_page=10&type=owner`,
    { headers, next: { revalidate: 3600 } }
  );

  if (!res.ok) {
    throw new Error(`GitHub REST API failed with status ${res.status}`);
  }

  const data: RestRepo[] = await res.json();
  return data
    .filter((r) => !r.fork)
    .slice(0, 6)
    .map((r) => ({
      id: String(r.id),
      name: r.name,
      description: r.description,
      url: r.html_url,
      homepageUrl: r.homepage || null,
      language: r.language,
      languageColor: null,
      stars: r.stargazers_count,
      forks: r.forks_count,
      topics: (r.topics || []).slice(0, 4),
      updatedAt: r.updated_at,
      isPinned: false,
    }));
}

export async function GET() {
  const token = process.env.GITHUB_TOKEN;

  try {
    if (token) {
      const gqlRes = await fetch("https://api.github.com/graphql", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          "User-Agent": "portfolio-app",
        },
        body: JSON.stringify({
          query: GRAPHQL_QUERY,
          variables: { login: USERNAME },
        }),
        next: { revalidate: 3600 },
      });

      if (gqlRes.ok) {
        const json = await gqlRes.json();
        const user = json?.data?.user;
        if (user) {
          const pinned: GitHubRepo[] = (user.pinnedItems?.nodes || [])
            .filter(Boolean)
            .map((n: GraphQLRepoNode) => mapGraphQLNode(n, true));

          const pinnedIds = new Set(pinned.map((r) => r.id));
          const recent: GitHubRepo[] = (user.repositories?.nodes || [])
            .filter((n: GraphQLRepoNode | null): n is GraphQLRepoNode => Boolean(n && !pinnedIds.has(n.id)))
            .map((n: GraphQLRepoNode) => mapGraphQLNode(n, false));

          const combined = [...pinned, ...recent].slice(0, 6);
          return NextResponse.json({ repos: combined, username: USERNAME });
        }
      }
    }

    const repos = await fetchViaRest(token);
    return NextResponse.json({ repos, username: USERNAME });
  } catch (err) {
    console.error("GitHub API error:", err);
    return NextResponse.json(
      { repos: [], username: USERNAME, error: "Unable to load GitHub repositories right now." },
      { status: 500 }
    );
  }
}
