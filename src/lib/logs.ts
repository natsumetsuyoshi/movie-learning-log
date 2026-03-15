export type MovieLog = {
  id: string; // log id
  movieId: number;
  movieTitle: string;
  rating: number; // 1-5
  tags: string[];
  note: string;
  watchedAt: string; // YYYY-MM-DD
  createdAt: string; // ISO
};

export const LOGS_STORAGE_KEY = 'movie-learning-log.logs';

// LocalStorageはブラウザにしかないので、呼び出し側はクライアント限定で使う
export function loadLogsFromStorage(): MovieLog[] {
  try {
    const raw = localStorage.getItem(LOGS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as MovieLog[];
  } catch {
    return [];
  }
}

export function saveLogsToStorage(logs: MovieLog[]) {
  localStorage.setItem(LOGS_STORAGE_KEY, JSON.stringify(logs));
}

export function todayYYYYMMDD() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function makeId() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}
