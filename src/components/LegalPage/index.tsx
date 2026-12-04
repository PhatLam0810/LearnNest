'use client';
import React from 'react';
import Link from 'next/link';
import { Text, View } from 'react-native-web';
import { useAppSelector } from '@redux';
import { useLang } from '@/i18n/LangProvider';
import LangToggle from '@components/LangToggle';
import styles from './styles';

type LegalPageProps = {
  title: string;
  titleEn: string;
  updatedAt: string;
  // children: bản tiếng Việt (bản gốc có giá trị); en: bản dịch tham khảo
  children: React.ReactNode;
  en: React.ReactNode;
};

const TEXT = {
  vi: {
    home: 'Về trang chủ',
    updated: 'Cập nhật lần cuối:',
    footer:
      'Trung Tâm Tin Học - Đại Học Văn Hiến · info@vhu.edu.vn · Hotline 18001568',
    note: '',
  },
  en: {
    home: 'Back to home',
    updated: 'Last updated:',
    footer:
      'IT Center - Van Hien University · info@vhu.edu.vn · Hotline 18001568',
    note: 'This English translation is provided for reference. If it differs from the Vietnamese version, the Vietnamese version prevails.',
  },
};

const LegalPage: React.FC<LegalPageProps> = ({
  title,
  titleEn,
  updatedAt,
  children,
  en,
}) => {
  const { lang } = useLang();
  const tx = TEXT[lang];
  // Trang này mở ở tab mới (target="_blank") từ trang đã đăng nhập - "về
  // trang chủ" phải về dashboard, không phải trang "/" công khai (sẽ bắt
  // đăng nhập lại).
  const accessToken = useAppSelector(state => state.authReducer.tokenInfo);
  const homeHref = accessToken ? '/dashboard/home' : '/';

  return (
    <View style={styles.page}>
      <View style={styles.header}>
        <Link href={homeHref} style={styles.logoLink}>
          <Text style={styles.logoText}>LearnNest</Text>
        </Link>
        <View style={styles.headerActions}>
          <Link href={homeHref} style={styles.homeLink}>
            <Text style={styles.homeLinkText}>{tx.home}</Text>
          </Link>
          <LangToggle />
        </View>
      </View>

      <View style={styles.body}>
        <View style={styles.container}>
          <Text role="heading" aria-level={1} style={styles.h1}>
            {lang === 'vi' ? title : titleEn}
          </Text>
          <Text style={styles.updatedAt}>
            {tx.updated} {updatedAt}
          </Text>
          {tx.note ? <Text style={styles.updatedAt}>{tx.note}</Text> : null}
          <View style={styles.content}>{lang === 'vi' ? children : en}</View>
        </View>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>{tx.footer}</Text>
      </View>
    </View>
  );
};

export default LegalPage;

export const Section: React.FC<{
  heading: string;
  children: React.ReactNode;
}> = ({ heading, children }) => (
  <View style={styles.section}>
    <Text role="heading" aria-level={2} style={styles.h2}>
      {heading}
    </Text>
    {children}
  </View>
);

export const P: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <Text style={styles.p}>{children}</Text>
);

export const Li: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <View style={styles.liRow}>
    <Text style={styles.liBullet}>•</Text>
    <Text style={styles.liText}>{children}</Text>
  </View>
);
