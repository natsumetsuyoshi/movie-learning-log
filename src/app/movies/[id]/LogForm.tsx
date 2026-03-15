'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  LOGS_STORAGE_KEY,
  loadLogsFromStorage,
  makeId,
  saveLogsToStorage,
  todayYYYYMMDD,
  type MovieLog,
} from '@/lib/logs';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

type Props = {
  movieId: number;
  movieTitle: string;
};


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

    const next = [newLog, ...logs];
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
    <Paper variant="outlined" sx={{ p: 3 }}>
      <Stack spacing={2}>
        <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
          <Typography variant="h6" fontWeight="bold">
            学びログ
          </Typography>
          <Typography variant="caption" color="text.secondary">
            この映画のログ: {savedCountForMovie}件
          </Typography>
        </Box>

        <TextField
          label="評価（1〜5）"
          type="number"
          inputProps={{ min: 1, max: 5 }}
          value={rating}
          onChange={(e) => setRating(Number(e.target.value))}
          size="small"
          sx={{ width: 140 }}
        />

        <TextField
          label="視聴日"
          type="date"
          value={watchedAt}
          onChange={(e) => setWatchedAt(e.target.value)}
          size="small"
          sx={{ width: 200 }}
          slotProps={{ inputLabel: { shrink: true } }}
        />

        <Stack spacing={1}>
          <TextField
            label="タグ（カンマ区切り）"
            value={tagsText}
            onChange={(e) => setTagsText(e.target.value)}
            placeholder="例：哲学, 集中, キャリア"
            size="small"
            fullWidth
          />
          {tags.length > 0 && (
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {tags.map((t) => (
                <Chip key={t} label={t} size="small" variant="outlined" />
              ))}
            </Box>
          )}
        </Stack>

        <TextField
          label="感想・学び"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="学び/気づき/引用したい台詞など"
          multiline
          rows={4}
          fullWidth
        />

        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button variant="contained" color="primary" onClick={onSave}>
            保存
          </Button>
          <Button variant="outlined" onClick={onClearAll}>
            全ログ削除（開発用）
          </Button>
        </Box>

        <Typography variant="caption" color="text.secondary">
          ※ 保存先はブラウザのLocalStorageです（端末/ブラウザごとに別）。
        </Typography>
      </Stack>
    </Paper>
  );
}
