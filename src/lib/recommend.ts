// src/lib/recommend.ts を新規作成
import { getMovieGenres, discoverMovies, type DiscoverMovie } from "@/lib/tmdb";

export type Mood = "light" | "cry" | "think" | "hype";

export const MOOD_LABEL: Record<Mood, string> = {
  light: "軽め・気楽",
  cry: "泣ける",
  think: "考察したい",
  hype: "アガる・爽快",
};

const moodRules: Record<
  Mood,
  { includeNames: string[]; excludeNames: string[]; tagline: string }
> = {
  light: {
    includeNames: ["Comedy", "Family"],
    excludeNames: ["Horror"],
    tagline: "気楽に見やすいテイストを優先",
  },
  cry: {
    includeNames: ["Drama", "Romance"],
    excludeNames: ["Horror"],
    tagline: "感情を揺さぶる系を優先",
  },
  think: {
    includeNames: ["Mystery", "Science Fiction", "Thriller"],
    excludeNames: ["Family"],
    tagline: "考察・伏線回収が楽しめる系を優先",
  },
  hype: {
    includeNames: ["Action", "Adventure"],
    excludeNames: ["Drama"],
    tagline: "テンポ良くアガれる系を優先",
  },
};

function scoreMovie(m: DiscoverMovie, mood: Mood) {
  // ルールベースの基本スコア（シンプルでOK）
  const voteAvg = m.vote_average ?? 0;
  const voteCount = m.vote_count ?? 0;
  const popularity = m.popularity ?? 0;

  // 評価と信頼性（投票数）を優先、人気も少し加点
  const base = voteAvg * 10 + Math.log10(voteCount + 1) * 8 + Math.log10(popularity + 1) * 6;

  // ジャンル一致の加点/減点
  // ※ genre_idsはdiscover結果に付く想定
  const g = new Set<number>(m.genre_ids ?? []);
  return (ids: number[], weight: number) => ids.filter((id) => g.has(id)).length * weight;

  // ↑この関数は後で使うので一旦返しにせず、下で使う
}

function buildReason(mood: Mood, m: DiscoverMovie, tagline: string) {
  const year = m.release_date?.slice(0, 4);
  const r = (m.vote_average ?? 0).toFixed(1);
  return `${tagline}。評価${r}${year ? `（${year}）` : ""}。`;
}

export async function recommendByMood(mood: Mood) {
  const { genres } = await getMovieGenres(); // :contentReference[oaicite:3]{index=3}
  const byName = new Map(genres.map((g) => [g.name, g.id]));

  const rule = moodRules[mood];
  const includeIds = rule.includeNames.map((n) => byName.get(n)).filter(Boolean) as number[];
  const excludeIds = rule.excludeNames.map((n) => byName.get(n)).filter(Boolean) as number[];

  // 候補取得（2ページ分）
  const p1 = await discoverMovies({
    withGenres: includeIds,
    withoutGenres: excludeIds,
    page: 1,
    sortBy: "popularity.desc",
    voteCountGte: 800,
  }); // :contentReference[oaicite:4]{index=4}
  const p2 = await discoverMovies({
    withGenres: includeIds,
    withoutGenres: excludeIds,
    page: 2,
    sortBy: "popularity.desc",
    voteCountGte: 800,
  });

  const candidates = [...(p1.results ?? []), ...(p2.results ?? [])];

  // スコアリング（includeは加点、excludeは強め減点）
  const ranked = candidates
    .map((m) => {
      const g = new Set<number>(m.genre_ids ?? []);
      const includeBonus = includeIds.filter((id) => g.has(id)).length * 6;
      const excludePenalty = excludeIds.filter((id) => g.has(id)).length * 12;

      const voteAvg = m.vote_average ?? 0;
      const voteCount = m.vote_count ?? 0;
      const popularity = m.popularity ?? 0;

      const base =
        voteAvg * 10 +
        Math.log10(voteCount + 1) * 8 +
        Math.log10(popularity + 1) * 6;

      return { m, score: base + includeBonus - excludePenalty };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 10)
    .map(({ m }) => ({
      id: m.id,
      title: m.title,
      overview: m.overview ?? "",
      year: m.release_date?.slice(0, 4) ?? "----",
      rating: m.vote_average ?? 0,
      reason: buildReason(mood, m, rule.tagline),
    }));

  return { mood, results: ranked };
}