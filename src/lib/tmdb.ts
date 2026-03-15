type TmdbFetchOptions = {
  path: string; // 例: "/search/movie" や `/movie/${id}`
  query?: Record<string, string | number | boolean | undefined>;
};

function buildUrl(baseUrl: string, { path, query }: TmdbFetchOptions) {
  const url = new URL(`${baseUrl}${path}`);
  for (const [paramKey, paramValue] of Object.entries(query ?? {})) {
    if (paramValue === undefined) continue;
    url.searchParams.set(paramKey, String(paramValue));
  }
  return url;
}

async function tmdbFetch<T>({ path, query }: TmdbFetchOptions): Promise<T> {
  const token = process.env.TMDB_READ_ACCESS_TOKEN;
  const baseUrl = process.env.TMDB_BASE_URL;

  if (!token || !baseUrl) {
    throw new Error('Missing TMDB config (TMDB_READ_ACCESS_TOKEN / TMDB_BASE_URL)');
  }

  const url = buildUrl(baseUrl, { path, query });
  const res = await fetch(url.toString(), {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
    },
    cache: 'no-store',
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`TMDB failed: ${res.status} ${text.slice(0, 200)}`);
  }

  return res.json();
}

// --- 公開API ---
// 検索API
export type MovieSummary = {
  id: number;
  title: string;
  release_date?: string;
  overview?: string;
  vote_average?: number;
  poster_path?: string | null;
};

export async function searchMovies(queryText: string) {
  const normalizedQuery = queryText.trim();
  if (normalizedQuery.length < 2) return { results: [] as MovieSummary[] };

  return tmdbFetch<{ results: MovieSummary[] }>({
    path: '/search/movie',
    query: {
      query: normalizedQuery,
      language: 'ja-JP',
      include_adult: false,
      page: 1,
    },
  });
}

// 詳細API
export type MovieDetail = {
  id: number;
  title: string;
  overview?: string;
  release_date?: string;
  vote_average?: number;
  runtime?: number;
  genres?: { id: number; name: string }[];
  poster_path?: string | null;
};

export async function getMovie(id: string) {
  return tmdbFetch<MovieDetail>({
    path: `/movie/${id}`,
    query: { language: 'ja-JP' },
  });
}

// リコメンドAPI
export type TmdbGenre = { id: number; name: string };

export async function getMovieGenres() {
  return tmdbFetch<{ genres: TmdbGenre[] }>({
    path: "/genre/movie/list",
    query: { language: "en-US" }, // IDが目的なので英語でOK
  });
}

export type DiscoverMovie = {
  id: number;
  title: string;
  overview?: string;
  release_date?: string;
  vote_average?: number;
  vote_count?: number;
  popularity?: number;
  genre_ids?: number[];
  poster_path?: string | null;
};

export async function discoverMovies(opts: {
  withGenres?: number[];
  withoutGenres?: number[];
  page?: number;
  sortBy?: string; // 例: "popularity.desc"
  voteCountGte?: number;
  includeAdult?: boolean;
}) {
  const with_genres = opts.withGenres?.join(",");
  const without_genres = opts.withoutGenres?.join(",");

  return tmdbFetch<{ results: DiscoverMovie[] }>({
    path: "/discover/movie",
    query: {
      language: "ja-JP",
      include_adult: opts.includeAdult ?? false,
      page: opts.page ?? 1,
      sort_by: opts.sortBy ?? "popularity.desc",
      with_genres,
      without_genres,
      "vote_count.gte": opts.voteCountGte ?? 500, // ハズレ減らす（好みで調整）
    },
  });
}