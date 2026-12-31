export interface Project {
  title: string;
  description: string;
  link?: string;
  github?: string;
  image?: string;
  tags: Tag[];
  extraLinks?: { label: string; href: string }[];
}

interface Tag {
  name: string;
}

interface GitHubRepository {
  name: string;
  nameWithOwner: string;
  isPrivate: boolean;
  description: string | null;
  url: string;
  homepageUrl: string | null;
  openGraphImageUrl: string | null;
  languages?: {
    nodes: (Tag | null)[] | null;
  } | null;
}

interface GitHubPinnedReposResponse {
  data?: {
    user?: {
      pinnedItems?: {
        nodes?: Array<GitHubRepository | null>;
      };
    };
  };
}

const pinnedReposQuery = `
  query PortfolioPinnedRepos($login: String!, $first: Int!) {
    user(login: $login) {
      pinnedItems(first: $first, types: REPOSITORY) {
        nodes {
          ... on Repository {
            name
            nameWithOwner
            isPrivate
            description
            url
            homepageUrl
            openGraphImageUrl
            languages(first: 4, orderBy: { field: SIZE, direction: DESC }) {
              nodes {
                name
              }
            }
          }
        }
      }
    }
  }
`;

const EXTRA_LINKS: Record<string, { label: string; href: string }[]> = {
  "mikeldev0/swiss-open-data-mcp": [
    {
      label: "ChatGPT",
      href: "https://chatgpt.com/plugins/plugin_asdk_app_6b21b648c2f081918189de875c7e7d74",
    },
    { label: "Claude", href: "https://claude.ai/directory/connectors/swiss-open-data-mcp" },
  ],
};

const SHORT_LINKS: Record<string, string> = {
  "mikeldev0/proyectosJS": "https://m.mikeldev.com/proyectos",
  "mikeldev0/woofandwork": "https://m.mikeldev.com/woofandwork",
  "mikeldev0/WebLLM-local": "https://m.mikeldev.com/chat",
};

function webUrl(value: string | null) {
  if (!value) return undefined;
  const url = URL.parse(value);
  return url?.protocol === "https:" || url?.protocol === "http:" ? value : undefined;
}

const DESCRIPTIONS: Record<string, string> = {
  "mikeldev0/swiss-open-data-mcp":
    "Datos públicos suizos en vivo para agentes de IA, con fuentes citadas. Publicado en ChatGPT y en el directorio de conectores de Claude.",
};

function normalizeRepository(repo: GitHubRepository): Project {
  return {
    title: repo.name,
    description: DESCRIPTIONS[repo.nameWithOwner] ?? repo.description ?? repo.nameWithOwner,
    github: repo.url,
    link: SHORT_LINKS[repo.nameWithOwner] ?? webUrl(repo.homepageUrl),
    image: webUrl(repo.openGraphImageUrl),
    tags: (repo.languages?.nodes ?? []).filter((tag): tag is Tag => Boolean(tag?.name)),
    extraLinks: EXTRA_LINKS[repo.nameWithOwner],
  };
}

export async function fetchPinnedRepos(
  login: string,
  token: string,
  endpoint: string
): Promise<Project[]> {
  if (!token) return [];

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        "User-Agent": "mikeldev.com",
      },
      body: JSON.stringify({ query: pinnedReposQuery, variables: { login, first: 6 } }),
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return [];

    // GraphQL can return valid pins alongside field-level errors.
    const { data } = (await response.json()) as GitHubPinnedReposResponse;
    return (data?.user?.pinnedItems?.nodes ?? [])
      .filter((repo): repo is GitHubRepository =>
        Boolean(repo?.name && webUrl(repo.url) && !repo.isPrivate)
      )
      .map(normalizeRepository);
  } catch {
    return [];
  }
}
