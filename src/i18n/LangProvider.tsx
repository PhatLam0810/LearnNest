'use client';
import {
  Fragment,
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';
import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { ConfigProvider } from 'antd';
import viVN from 'antd/locale/vi_VN';
import enUS from 'antd/locale/en_US';
import dayjs from 'dayjs';
import 'dayjs/locale/vi';
import {
  detectClientLang,
  getT,
  saveLang,
  setCurrentLang,
  type Lang,
} from './index';

type Ctx = { lang: Lang; setLang: (l: Lang) => void };
const LangContext = createContext<Ctx>({ lang: 'vi', setLang: () => {} });

// Chỉ mount bên trong PersistGate (render ở trình duyệt), nên đọc cookie /
// navigator ngay trong useState không gây lệch hydration.
export function LangProvider({ children }: { children: ReactNode }) {
  const [chosen, setLangState] = useState<Lang>(() =>
    typeof window === 'undefined' ? 'vi' : detectClientLang(),
  );
  // Khu quản trị chỉ có tiếng Việt, bất kể ngôn ngữ học viên đã chọn
  const lang: Lang = usePathname()?.startsWith('/dashboard/admin')
    ? 'vi'
    : chosen;

  // Đặt ngay trong render (không chờ effect) để con render lần đầu đã đúng
  setCurrentLang(lang);
  dayjs.locale(lang);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = (l: Lang) => {
    saveLang(l);
    setLangState(l);
  };

  return (
    <LangContext.Provider value={{ lang, setLang }}>
      {/* Lồng trong ConfigProvider gốc: chỉ đổi locale, giữ theme */}
      <ConfigProvider locale={lang === 'vi' ? viVN : enUS}>
        {/* key={lang}: đổi ngôn ngữ thì remount cả cây, mọi chữ (kể cả chữ
            tính sẵn trong useMemo/helper) cập nhật; đổi ngôn ngữ hiếm nên
            mất state tạm thời của form là chấp nhận được. */}
        <Fragment key={lang}>{children}</Fragment>
      </ConfigProvider>
    </LangContext.Provider>
  );
}

export const useLang = () => useContext(LangContext);

/** t() theo ngôn ngữ hiện tại. */
export const useT = () => getT(useContext(LangContext).lang);
