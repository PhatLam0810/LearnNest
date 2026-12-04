'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import FeedbackFormModal from '@components/FeedbackWidget/FeedbackFormModal';
import { CommentOutlined } from '@components/AppIcon';
import { useAppSelector } from '@redux';
import './styles.scss';

import { useT } from '@/i18n/LangProvider';
const Footer: React.FC = () => {
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  const t = useT();
  // Phản hồi gắn với tài khoản: khách chưa đăng nhập (trang chủ) không thấy nút.
  const { userProfile } =
    useAppSelector(state => state.authReducer.tokenInfo) || {};

  return (
    <footer className="app-footer">
      <div className="app-footer__inner">
        <div className="app-footer__brand">
          <img
            src="https://ttth.vhu.edu.vn/wp-content/uploads/2020/02/logo-ttthvhu.png"
            alt={t('shell.footerLogoAlt')}
            className="app-footer__logo"
          />
        </div>

        <div className="app-footer__info">
          <p className="app-footer__line app-footer__line--strong">
            {t('shell.headOffice')}
          </p>
          <p className="app-footer__line">• {t('shell.addrHq')}</p>
          <p className="app-footer__line app-footer__line--strong">
            {t('shell.campuses')}
          </p>
          {(t('shell.addrCampuses', { returnObjects: true }) as string[]).map(
            a => (
              <p key={a} className="app-footer__line">
                • {a}
              </p>
            ),
          )}
          <p className="app-footer__line app-footer__link">
            Email: info@vhu.edu.vn
          </p>
          <p className="app-footer__line">{t('shell.schoolCode')}</p>
        </div>

        {userProfile && (
          <div className="app-footer__actions">
            <button
              type="button"
              className="app-footer__feedback-btn"
              onClick={() => setIsFeedbackOpen(true)}>
              <CommentOutlined /> {t('shell.sendFeedback')}
            </button>
          </div>
        )}
      </div>

      <div className="app-footer__legal">
        <Link className="app-footer__legal-link" href="/chinh-sach-bao-mat">
          {t('shell.privacy')}
        </Link>
        <Link className="app-footer__legal-link" href="/dieu-khoan-su-dung">
          {t('shell.terms')}
        </Link>
        <Link className="app-footer__legal-link" href="/chinh-sach-doi-tra">
          {t('shell.refund')}
        </Link>
      </div>

      {userProfile && (
        <FeedbackFormModal
          open={isFeedbackOpen}
          onOpenChange={setIsFeedbackOpen}
        />
      )}
    </footer>
  );
};

export default Footer;
