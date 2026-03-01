'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  LOGS_STORAGE_KEY,
  loadLogsFromStorage,
  saveLogsToStorage,
  type MovieLog,
} from '@/lib/logs';

type Props = {
  movieId: number;
  movieTitle: string;
};

function todayYYYYMMDD() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function makeId() {
  // 依存なしで十分ユニークなID
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export default function LogForm({ movieId, movieTitle }: Props) {
  const [rating, setRating] = useState(5);
  const [tagsText, setTagsText] = useState('');
  const [note, setNote] = useState('');
  const [watchedAt, setWatchedAt] = useState(todayYYYYMMDD());

  const [savedCountForMovie, setSavedCountForMovie] = useState(0);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);

  const tags = useMemo(
    () =>
      tagsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    [tagsText],
  );

  // この映画のログ件数を表示する（保存できているかのフィードバック）
  useEffect(() => {
    const logs = loadLogsFromStorage();
    setSavedCountForMovie(logs.filter((l) => l.movieId === movieId).length);
  }, [movieId, lastSavedAt]);

  function onSave() {
    if (note.trim().length === 0) {
      alert('感想を1文字以上入れてください');
      return;
    }
    if (rating < 1 || rating > 5) {
      alert('評価は1〜5で入力してください');
      return;
    }

    const logs = loadLogsFromStorage();
    const newLog: MovieLog = {
      id: makeId(),
      movieId,
      movieTitle,
      rating,
      tags,
      note: note.trim(),
      watchedAt,
      createdAt: new Date().toISOString(),
    };

    const next = [newLog, ...logs]; // 新しい順
    saveLogsToStorage(next);

    setLastSavedAt(new Date().toISOString());
    alert('保存しました');
  }

  function onClearAll() {
    if (!confirm('全ログを削除します。よろしいですか？')) return;
    localStorage.removeItem(LOGS_STORAGE_KEY);
    setLastSavedAt(new Date().toISOString());
  }

  return (
    <section className="rounded-lg border p-4 space-y-3">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-lg font-semibold">学びログ</h2>
        <div className="text-xs text-gray-500">この映画のログ: {savedCountForMovie}件</div>
      </div>

      <div className="grid gap-3">
        <label className="grid gap-1">
          <span className="text-sm text-gray-600">評価（1〜5）</span>
          <input
            type="number"
            min={1}
            max={5}
            value={rating}
            onChange={(e) => setRating(Number(e.target.value))}
            className="w-24 rounded-md border p-2"
          />
        </label>

        <label className="grid gap-1">
          <span className="text-sm text-gray-600">視聴日</span>
          <input
            type="date"
            value={watchedAt}
            onChange={(e) => setWatchedAt(e.target.value)}
            className="w-48 rounded-md border p-2"
          />
        </label>

        <label className="grid gap-1">
          <span className="text-sm text-gray-600">タグ（カンマ区切り）</span>
          <input
            value={tagsText}
            onChange={(e) => setTagsText(e.target.value)}
            placeholder="例：哲学, 集中, キャリア"
            className="w-full rounded-md border p-2"
          />
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {tags.map((t) => (
                <span key={t} className="text-xs rounded-full border px-2 py-1">
                  {t}
                </span>
              ))}
            </div>
          )}
        </label>

        <label className="grid gap-1">
          <span className="text-sm text-gray-600">感想・学び</span>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={4}
            placeholder="学び/気づき/引用したい台詞など"
            className="w-full rounded-md border p-2"
          />
        </label>

        <div className="flex gap-2">
          <button onClick={onSave} className="rounded-md bg-black text-white px-4 py-2">
            保存
          </button>
          <button onClick={onClearAll} className="rounded-md border px-4 py-2">
            全ログ削除（開発用）
          </button>
        </div>

        <p className="text-xs text-gray-500">
          ※ 保存先はブラウザのLocalStorageです（端末/ブラウザごとに別）。
        </p>
      </div>
    </section>
  );
}
