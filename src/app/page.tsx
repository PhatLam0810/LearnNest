import Link from 'next/link';
import { cookies, headers } from 'next/headers';
import Footer from '@components/Footer';
import { lexend } from '@/styles/typography';
import LandingProductShowcase from './_components/LandingProductShowcase';
import LangSwitch from './_components/LangSwitch';
import SubjectChapters, { ChapterVisual } from './_components/SubjectChapters';
import {
  ArrowRight,
  Bot,
  Check,
  FileSpreadsheet,
  FileText,
  Headphones,
  Code2,
} from 'lucide-react';
import { getLandingT, pickLang } from './_i18n/landing';
import './landing.css';

const COURSE_ICONS = [FileSpreadsheet, Headphones, Bot, FileText, Code2];

type PublicStats = {
  totalLessons: number;
  totalPracticeTasks: number;
  totalUsers: number;
  totalVideos: number;
};

async function getPublicStats(): Promise<PublicStats | null> {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_BASE_URL}/lesson/publicStats`,
      { next: { revalidate: 3600 } },
    );
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export default async function HomePage() {
  // Ngôn ngữ trình duyệt: vi thì tiếng Việt, ngôn ngữ khác thì tiếng Anh
  const lang = pickLang(
    (await cookies()).get('lang')?.value,
    (await headers()).get('accept-language'),
  );
  const t = getLandingT(lang);
  const stats = await getPublicStats();

  return (
    <div className={`landing ${lexend.className}`} lang={lang}>
      <header className="landing__header">
        <Link href="/" className="landing__brand">
          <img src="/images/LogoVhu.png" alt={t('header.logoAlt')} />
          <div className="landing__brand-text">
            <span className="brand-name">LearnNest</span>
            <span className="brand-sub">{t('header.school')}</span>
          </div>
        </Link>
        <div className="landing__header-actions">
          <LangSwitch lang={lang} />
          <Link href="/login" className="landing__btn landing__btn--outline">
            {t('header.login')}
          </Link>
          <Link href="/signup" className="landing__btn landing__btn--primary">
            {t('header.signup')}
          </Link>
        </div>
      </header>

      <main>
        {/* Hero: tiêu đề giữa, ba cửa sổ sản phẩm thu nhỏ của ba môn */}
        <section className="landing__hero" aria-labelledby="hero-h">
          <div className="landing__container landing__hero-in">
            <h1 id="hero-h">{t('hero.title')}</h1>
            <p className="landing__hero-lead">{t('hero.lead')}</p>
            <Link
              href="/signup"
              className="landing__btn landing__btn--primary landing__btn--large">
              {t('hero.cta')} <ArrowRight size={18} />
            </Link>
            <div className="landing__hero-row" aria-hidden="true">
              <ChapterVisual k="mos" lang={lang} />
              <ChapterVisual k="toeic" lang={lang} />
              <ChapterVisual k="ai" lang={lang} />
            </div>
          </div>
        </section>

        <SubjectChapters lang={lang} />

        <section
          className="landing__block landing__block--tint"
          aria-labelledby="pt-h">
          <div className="landing__container">
            <div className="landing__block-head">
              <h2 id="pt-h">
                {t('showcase.heading')} <span>{t('showcase.headingSub')}</span>
              </h2>
            </div>
            <LandingProductShowcase lang={lang} />
          </div>
        </section>

        <section className="landing__block" aria-labelledby="tn-h">
          <div className="landing__container">
            <div className="landing__block-head">
              <h2 id="tn-h">
                {t('features.heading')} <span>{t('features.headingSub')}</span>
              </h2>
            </div>
            <div className="landing__features">
              <article className="landing__feature">
                <h3>{t('features.roadTitle')}</h3>
                <p>{t('features.roadText')}</p>
                <div className="landing__feature-panel">
                  <div className="panel-row">
                    <span>{t('features.ready')}</span>
                    <em>78%</em>
                  </div>
                  <div className="panel-bar">
                    <i />
                  </div>
                  <div className="panel-row">
                    <span>{t('features.needMore')}</span>
                    <em>{t('features.lessons3')}</em>
                  </div>
                </div>
              </article>
              <article className="landing__feature">
                <h3>{t('features.streakTitle')}</h3>
                <p>{t('features.streakText')}</p>
                <div className="landing__feature-panel">
                  <div className="panel-row">
                    <span>{t('features.streakDays')}</span>
                    <em>+350 XP</em>
                  </div>
                  <div className="panel-row">
                    <span>{t('features.rank')}</span>
                    <em>#4</em>
                  </div>
                </div>
              </article>
            </div>
          </div>
        </section>

        <section
          className="landing__block landing__band"
          id="sinh-vien"
          aria-labelledby="sv-h">
          <div className="landing__container">
            <div className="landing__block-head">
              <h2 id="sv-h">{t('band.heading')}</h2>
            </div>
            {/* Chỉ số thật từ /lesson/publicStats; API lỗi thì ẩn cả hàng */}
            {stats && (
              <div className="landing__band-stats">
                <div>
                  <strong>{stats.totalLessons}</strong>
                  <span>{t('band.lessons')}</span>
                </div>
                <div>
                  <strong>{stats.totalVideos}</strong>
                  <span>{t('band.videos')}</span>
                </div>
                <div>
                  <strong>{stats.totalPracticeTasks}</strong>
                  <span>{t('band.tasks')}</span>
                </div>
                <div>
                  <strong>{stats.totalUsers}</strong>
                  <span>{t('band.users')}</span>
                </div>
              </div>
            )}
            {/* preload="none": file ~13MB chỉ tải khi người xem bấm phát. */}
            <video
              controls
              playsInline
              preload="none"
              poster="/videos/phong-van-sinh-vien.jpg"
              aria-label={t('band.video')}>
              <source src="/videos/phong-van-sinh-vien.mp4" type="video/mp4" />
            </video>
          </div>
        </section>

        <section className="landing__block" aria-labelledby="kh-h">
          <div className="landing__container landing__courses">
            <div>
              <div className="landing__block-head">
                <h2 id="kh-h">
                  {t('courses.heading')} <span>{t('courses.headingSub')}</span>
                </h2>
              </div>
              <ul className="landing__course-list">
                {(
                  t('courses.list', { returnObjects: true }) as {
                    t: string;
                    s: string;
                  }[]
                ).map((c, i) => {
                  const Icon = COURSE_ICONS[i];
                  return (
                    <li key={c.t}>
                      <span className="course-icon">
                        <Icon size={20} />
                      </span>
                      <div>
                        <strong>{c.t}</strong>
                        <small>{c.s}</small>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
            <div className="landing__plans">
              <div className="landing__plan">
                <h3>{t('courses.free')}</h3>
                <ul>
                  {(
                    t('courses.freeItems', { returnObjects: true }) as string[]
                  ).map(item => (
                    <li key={item}>
                      <Check size={16} /> {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="landing__plan landing__plan--pro">
                <h3>{t('courses.premium')}</h3>
                <ul>
                  {(
                    t('courses.premiumItems', {
                      returnObjects: true,
                    }) as string[]
                  ).map(item => (
                    <li key={item}>
                      <Check size={16} /> {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section className="landing__close" aria-labelledby="close-h">
          <div className="landing__container landing__close-inner">
            <div>
              <h2 id="close-h">{t('close.title')}</h2>
              <p>{t('close.text')}</p>
            </div>
            <Link
              href="/signup"
              className="landing__btn landing__btn--primary landing__btn--large">
              {t('close.cta')} <ArrowRight size={18} />
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
