'use client';

import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Sparkles,
  FileSpreadsheet,
  Cpu,
  Trophy,
  ArrowRight,
} from 'lucide-react';
import { getLandingT, type Lang } from '../_i18n/landing';

// `x` trong bản dịch thành <code>x</code>
const withCode = (text: string) =>
  text
    .split('`')
    .map((part, i) => (i % 2 ? <code key={i}>{part}</code> : part));

export default function LandingProductShowcase({ lang }: { lang: Lang }) {
  const t = getLandingT(lang);
  const [activeTab, setActiveTab] = useState<'exam' | 'ai'>('exam');

  return (
    <div className="showcase">
      {/* Thanh tiêu đề cửa sổ mô phỏng ứng dụng web (App Window Bar) */}
      <div className="showcase__window-bar">
        <div className="showcase__window-dots">
          <span className="dot dot--red" />
          <span className="dot dot--yellow" />
          <span className="dot dot--green" />
        </div>
        <div className="showcase__window-address">
          <span className="showcase__lock-icon">🔒</span>
          learnnest.vhu.edu.vn/exam/mos-excel-specialist-2019
        </div>
        <div className="showcase__window-badge">
          <span className="live-indicator" /> {t('showcase.badge')}
        </div>
      </div>

      {/* Header bên trong phòng thi */}
      <div className="showcase__inner-header">
        <div className="showcase__exam-info">
          <div className="showcase__exam-icon">
            <FileSpreadsheet size={22} color="#107c41" />
          </div>
          <div>
            <div className="showcase__exam-name">
              MOS Excel Associate 2019 - Practice Exam 01
            </div>
            <div className="showcase__exam-sub">{t('showcase.project')}</div>
          </div>
        </div>

        <div className="showcase__timer-box">
          <Clock size={16} className="showcase__timer-icon" />
          <span className="showcase__timer-text">38:45</span>
          <span className="showcase__timer-sub">/ 50:00</span>
        </div>

        <div className="showcase__tab-controls">
          <button
            type="button"
            className={`showcase__tab-btn ${activeTab === 'exam' ? 'showcase__tab-btn--active' : ''}`}
            onClick={() => setActiveTab('exam')}>
            {t('showcase.tabExam')}
          </button>
          <button
            type="button"
            className={`showcase__tab-btn ${activeTab === 'ai' ? 'showcase__tab-btn--active' : ''}`}
            onClick={() => setActiveTab('ai')}>
            <Sparkles size={14} /> {t('showcase.tabAi')}
          </button>
        </div>
      </div>

      {/* Nội dung bên trong phòng thi */}
      <div className="showcase__body">
        {activeTab === 'exam' ? (
          <div className="showcase__grid">
            {/* Cột trái: Danh sách Task đề thi MOS */}
            <div className="showcase__tasks-col">
              <div className="showcase__section-title">
                <span>{t('showcase.tasksTitle')}</span>
                <span className="showcase__task-counter">
                  {t('showcase.tasksDone')}
                </span>
              </div>

              <div className="showcase__task-item showcase__task-item--done">
                <div className="showcase__task-check">
                  <CheckCircle2 size={18} color="#15803d" />
                </div>
                <div className="showcase__task-content">
                  <div className="showcase__task-header">
                    <strong>{t('showcase.t1')}</strong>
                    <span className="badge badge--success">
                      {t('showcase.done')}
                    </span>
                  </div>
                  <p>{withCode(t('showcase.t1d'))}</p>
                </div>
              </div>

              <div className="showcase__task-item showcase__task-item--done">
                <div className="showcase__task-check">
                  <CheckCircle2 size={18} color="#15803d" />
                </div>
                <div className="showcase__task-content">
                  <div className="showcase__task-header">
                    <strong>{t('showcase.t2')}</strong>
                    <span className="badge badge--success">
                      {t('showcase.done')}
                    </span>
                  </div>
                  <p>{withCode(t('showcase.t2d'))}</p>
                </div>
              </div>

              <div className="showcase__task-item showcase__task-item--active">
                <div className="showcase__task-check">
                  <span className="task-number">3</span>
                </div>
                <div className="showcase__task-content">
                  <div className="showcase__task-header">
                    <strong>{t('showcase.t3')}</strong>
                    <span className="badge badge--primary">
                      {t('showcase.doing')}
                    </span>
                  </div>
                  <p>{withCode(t('showcase.t3d'))}</p>
                </div>
              </div>
            </div>

            {/* Cột phải: Khung mô phỏng bảng tính Excel & Trợ lý */}
            <div className="showcase__preview-col">
              <div className="showcase__excel-card">
                <div className="showcase__excel-bar">
                  <span className="fx-label">fx</span>
                  <div className="fx-input">
                    =VLOOKUP(D5, RateTable!$A$2:$C$10, 2, FALSE)
                  </div>
                </div>
                <div className="showcase__sheet-mock">
                  <div className="sheet-row sheet-row--head">
                    <span className="col-idx">#</span>
                    <span>{t('showcase.colId')}</span>
                    <span>{t('showcase.colName')}</span>
                    <span>{t('showcase.colRevenue')}</span>
                    <span>{t('showcase.colDiscount')}</span>
                  </div>
                  <div className="sheet-row">
                    <span className="col-idx">5</span>
                    <span>KH-0192</span>
                    <span>Nguyễn Văn An</span>
                    <span className="num">24,500,000 đ</span>
                    <span className="tag-pct">15%</span>
                  </div>
                  <div className="sheet-row sheet-row--highlight">
                    <span className="col-idx">6</span>
                    <span>KH-0418</span>
                    <span>Trần Thị Mai</span>
                    <span className="num">38,200,000 đ</span>
                    <span className="tag-pct">20%</span>
                  </div>
                  <div className="sheet-row">
                    <span className="col-idx">7</span>
                    <span>KH-0891</span>
                    <span>Lê Hoàng Nam</span>
                    <span className="num">12,800,000 đ</span>
                    <span className="tag-pct">10%</span>
                  </div>
                </div>
              </div>

              {/* Hộp gợi ý thông minh của AI */}
              <div className="showcase__ai-tip">
                <div className="ai-tip-icon">
                  <Cpu size={18} color="#1d418a" />
                </div>
                <div className="ai-tip-text">
                  <strong>LearnNest AI Coach:</strong>{' '}
                  {withCode(t('showcase.coach'))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Màn hình kết quả chấm điểm AI */
          <div className="showcase__grading-view">
            <div className="grading-score-card">
              <div className="grading-score-header">
                <div className="trophy-badge">
                  <Trophy size={28} color="#f0c356" />
                </div>
                <div>
                  <div className="grading-verdict">{t('showcase.verdict')}</div>
                  <div className="grading-title">{t('showcase.certTitle')}</div>
                </div>
              </div>

              <div className="grading-score-stat">
                <div className="score-num">
                  965<span>/1000</span>
                </div>
                <div className="score-desc">{t('showcase.scoreDesc')}</div>
              </div>
            </div>

            <div className="grading-criteria-list">
              <div className="criteria-item">
                <CheckCircle2 size={18} color="#15803d" />
                <span className="criteria-name">{t('showcase.c1')}</span>
                <span className="criteria-pts">+200 pts</span>
              </div>
              <div className="criteria-item">
                <CheckCircle2 size={18} color="#15803d" />
                <span className="criteria-name">{t('showcase.c2')}</span>
                <span className="criteria-pts">+250 pts</span>
              </div>
              <div className="criteria-item">
                <CheckCircle2 size={18} color="#15803d" />
                <span className="criteria-name">{t('showcase.c3')}</span>
                <span className="criteria-pts">+215 pts</span>
              </div>
              <div className="criteria-item">
                <CheckCircle2 size={18} color="#15803d" />
                <span className="criteria-name">{t('showcase.c4')}</span>
                <span className="criteria-pts">+300 pts</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer bar của mockup */}
      <div className="showcase__footer">
        <div className="showcase__footer-info">{t('showcase.footer')}</div>
        <a href="/login" className="showcase__cta-link">
          {t('showcase.cta')} <ArrowRight size={16} />
        </a>
      </div>
    </div>
  );
}
