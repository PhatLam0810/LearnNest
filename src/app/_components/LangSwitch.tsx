'use client';
import { useRouter } from 'next/navigation';
import type { Lang } from '../_i18n/landing';
import { useLang } from '@/i18n/LangProvider';

// Đổi ngôn ngữ trang chủ: lưu cookie `lang` (ưu tiên hơn ngôn ngữ trình duyệt)
// rồi refresh để server render lại bằng ngôn ngữ mới.
const LangSwitch = ({ lang }: { lang: Lang }) => {
  const router = useRouter();
  // setLang ghi cookie và đổi luôn phần client (footer) ngay, không chờ refresh
  const { setLang } = useLang();
  const choose = (next: Lang) => {
    if (next === lang) return;
    setLang(next);
    router.refresh();
  };
  return (
    <div
      className="landing__lang"
      role="group"
      aria-label={lang === 'vi' ? 'Ngôn ngữ' : 'Language'}>
      {(['vi', 'en'] as const).map(l => (
        <button
          key={l}
          type="button"
          aria-pressed={l === lang}
          onClick={() => choose(l)}>
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
};

export default LangSwitch;
