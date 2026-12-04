'use client';
import { useEffect, useRef, useState } from 'react';
import { Play } from 'lucide-react';
import { getLandingT, type Lang } from '../_i18n/landing';

// Chương ghim: khung bên phải đứng yên, cuộn tới bước nào thì đổi sang môn đó
// (MOS → TOEIC → AI). Mỗi bước là một khối cao 1 màn hình trong luồng trang;
// IntersectionObserver bắt bước đang ở giữa màn hình. Không có JS hoặc bật
// "giảm chuyển động" thì CSS cho cả 3 khung hiện xếp chồng bình thường.
const KEYS = ['mos', 'toeic', 'ai'] as const;

export const ChapterVisual = ({ k, lang }: { k: string; lang: Lang }) => {
  const t = getLandingT(lang);
  if (k === 'mos')
    return (
      <div className="chap-win">
        <div className="chap-win__bar">
          <i />
          <i />
          <i />
          <span>{t('chapters.mosBar')}</span>
        </div>
        <div className="chap-win__body">
          <div className="chap-fx">
            =VLOOKUP(D5, RateTable!$A$2:$C$18, 2, FALSE)
          </div>
          <div className="chap-row">
            <span>{t('chapters.task1')}</span>
            <b className="is-ok">{t('chapters.ok')}</b>
          </div>
          <div className="chap-row">
            <span>{t('chapters.task2')}</span>
            <b className="is-ok">{t('chapters.ok')}</b>
          </div>
          <div className="chap-row chap-row--now">
            <span>{t('chapters.task3')}</span>
            <b>{t('chapters.doing')}</b>
          </div>
        </div>
      </div>
    );
  if (k === 'toeic')
    return (
      <div className="chap-win">
        <div className="chap-win__bar">
          <i />
          <i />
          <i />
          <span>{t('chapters.toeicBar')}</span>
        </div>
        <div className="chap-win__body">
          <div className="chap-audio" aria-hidden="true">
            <b>
              <Play size={12} fill="currentColor" />
            </b>
            <i />
            <span>1:24</span>
          </div>
          <p className="chap-q">32. What will the man probably do next?</p>
          <div className="chap-row">(A) Call the supplier</div>
          <div className="chap-row chap-row--now">(B) Update the schedule</div>
          <div className="chap-row">(C) Book a meeting room</div>
        </div>
      </div>
    );
  return (
    <div className="chap-win">
      <div className="chap-win__bar">
        <i />
        <i />
        <i />
        <span>{t('chapters.aiBar')}</span>
      </div>
      <div className="chap-win__body chap-chat">
        <span className="chap-chat__me">{t('chapters.me1')}</span>
        <span className="chap-chat__ai">{t('chapters.ai1')}</span>
        <span className="chap-chat__me">{t('chapters.me2')}</span>
        <span className="chap-chat__ai">{t('chapters.ai2')}</span>
      </div>
    </div>
  );
};

const SubjectChapters = ({ lang }: { lang: Lang }) => {
  const t = getLandingT(lang);
  const chapters = t('chapters.items', { returnObjects: true }) as {
    label: string;
    title: string;
    text: string;
  }[];
  const [active, setActive] = useState(0);
  const stepRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      entries => {
        entries.forEach(e => {
          if (e.isIntersecting)
            setActive(Number((e.target as HTMLElement).dataset.i));
        });
      },
      // chỉ tính bước đang cắt đường giữa màn hình
      { rootMargin: '-50% 0px -50% 0px' },
    );
    stepRefs.current.forEach(el => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <section className="chapters" aria-labelledby="chap-h">
      <div className="landing__container chapters__grid">
        <div className="chapters__steps">
          <h2 id="chap-h" className="chapters__h">
            {t('chapters.heading')}
          </h2>
          {chapters.map((c, i) => (
            <div
              key={KEYS[i]}
              ref={el => {
                stepRefs.current[i] = el;
              }}
              data-i={i}
              className={`chapters__step${active === i ? ' is-active' : ''}`}>
              <span className="chapters__label">{c.label}</span>
              <h3>{c.title}</h3>
              <p>{c.text}</p>
              {/* điện thoại: không ghim, mỗi bước kèm khung của nó */}
              <div className="chapters__inline">
                <ChapterVisual k={KEYS[i]} lang={lang} />
              </div>
            </div>
          ))}
        </div>
        <div className="chapters__stage" aria-hidden="true">
          <div className="chapters__pin">
            {KEYS.map((k, i) => (
              <div
                key={k}
                className={`chapters__frame${active === i ? ' is-active' : ''}`}>
                <ChapterVisual k={k} lang={lang} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default SubjectChapters;
