import i18next, { type TFunction } from 'i18next';
import { resources } from './resources';

// i18n cho khu học viên + trang đăng nhập. Ngôn ngữ: cookie `lang` (nút VI/EN,
// dùng chung với trang chủ) thắng; chưa chọn thì theo ngôn ngữ trình duyệt:
// vi thì tiếng Việt, ngôn ngữ khác thì tiếng Anh. Khu admin giữ tiếng Việt.
export type Lang = 'vi' | 'en';

const cache = new Map<Lang, TFunction>();

/** t() đồng bộ, resources nằm sẵn trong bundle nên init chạy ngay. */
export function getT(lng: Lang): TFunction {
  let t = cache.get(lng);
  if (!t) {
    const inst = i18next.createInstance();
    inst.init({
      lng,
      fallbackLng: 'vi',
      initAsync: false,
      interpolation: { escapeValue: false },
      resources: {
        vi: { translation: resources.vi },
        en: { translation: resources.en },
      },
    });
    t = inst.t;
    cache.set(lng, t);
  }
  return t;
}

let current: Lang = 'vi';
/** LangProvider gọi mỗi lần render để code ngoài component (utils, helper
 * cấp module) dịch được qua tNow(). */
export function setCurrentLang(lang: Lang) {
  current = lang;
}
export const currentLang = () => current;
/** t() theo ngôn ngữ hiện tại, dùng ngoài component (utils, toast, helper). */
export const tNow: TFunction = ((...args: Parameters<TFunction>) =>
  getT(current)(...args)) as TFunction;

/** Chỉ gọi ở trình duyệt. */
export function detectClientLang(): Lang {
  const m = document.cookie.match(/(?:^|;\s*)lang=(vi|en)\b/);
  if (m) return m[1] as Lang;
  return (navigator.language || '').toLowerCase().startsWith('vi')
    ? 'vi'
    : 'en';
}

export function saveLang(lang: Lang) {
  document.cookie = `lang=${lang}; path=/; max-age=31536000; samesite=lax`;
}
