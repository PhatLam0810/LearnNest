'use client';
import type { CSSProperties } from 'react';
import { useLang } from '@/i18n/LangProvider';

// Nút VI/EN trong header dashboard; lưu cookie `lang` dùng chung với trang chủ.
const btn = (on: boolean): CSSProperties => ({
  minWidth: 40,
  minHeight: 36,
  paddingLeft: 8,
  paddingRight: 8,
  border: 0,
  borderRadius: 999,
  background: on ? 'var(--color-vhu-primary)' : 'transparent',
  color: on ? 'var(--color-text-on-primary)' : 'var(--color-text-muted)',
  fontWeight: 700,
  fontSize: 13,
  cursor: 'pointer',
});

const LangToggle = () => {
  const { lang, setLang } = useLang();
  return (
    <div
      role="group"
      aria-label={lang === 'vi' ? 'Ngôn ngữ' : 'Language'}
      style={{
        display: 'flex',
        padding: 3,
        borderRadius: 999,
        borderWidth: 1,
        borderStyle: 'solid',
        borderColor: 'var(--color-border)',
        background: 'var(--color-surface)',
      }}>
      {(['vi', 'en'] as const).map(l => (
        <button
          key={l}
          type="button"
          aria-pressed={l === lang}
          onClick={() => setLang(l)}
          style={btn(l === lang)}>
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
};

export default LangToggle;
