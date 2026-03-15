'use client';

import { useRouter } from 'next/navigation';
import Button from '@mui/material/Button';

export default function BackButton() {
  const router = useRouter();
  return (
    <Button variant="text" size="small" onClick={() => router.back()} sx={{ alignSelf: 'flex-start', px: 0 }}>
      ← 戻る
    </Button>
  );
}
