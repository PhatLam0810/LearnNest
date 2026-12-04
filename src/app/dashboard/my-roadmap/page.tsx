'use client';

import React from 'react';
import { Tag } from 'antd';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { useAppSelector } from '@redux';
import { useGetMyRoadmapQuery } from '~mdDashboard/redux';
import { LearningInsight } from '~mdDashboard/redux/RTKQuery/types';
import AppButton from '@components/AppButton';
import { messageApi } from '@hooks';
import { useRegenerateRoadmapMutation } from '@/modules/premium/redux/RTKQuery';
import './styles.scss';
import { tNow } from '@/i18n';

dayjs.extend(relativeTime);

interface InsightCardProps {
  insight: LearningInsight;
  isLatest: boolean;
}

const InsightCard: React.FC<InsightCardProps> = ({ insight, isLatest }) => {
  return (
    <div className={`roadmap-card ${isLatest ? 'roadmap-card--latest' : ''}`}>
      <div className="roadmap-card__header">
        {isLatest && <Tag color="green">{tNow('page.moiNhat')}</Tag>}
        <span className="roadmap-card__date">
          {dayjs(insight.generatedAt).fromNow()}
        </span>
      </div>

      <p className="roadmap-card__summary">{insight.summary}</p>

      {insight.roadmap?.length > 0 && (
        <ul className="roadmap-card__steps">
          {insight.roadmap.map((step, idx) => (
            <li key={idx}>
              <strong>{step.lessonName}</strong>: {step.action}
              {step.suggestedDeadline && (
                <span className="roadmap-card__deadline">
                  {' '}
                  {tNow('page.goiY')} {step.suggestedDeadline})
                </span>
              )}
            </li>
          ))}
        </ul>
      )}

      <p className="roadmap-card__reminder">{insight.reminderBody}</p>
    </div>
  );
};

const MyRoadmapPage = () => {
  const userProfile = useAppSelector(
    state => state.authReducer.tokenInfo?.userProfile,
  );
  const userId = userProfile?._id || '';
  const {
    data: insights,
    isFetching,
    refetch,
  } = useGetMyRoadmapQuery(userId, {
    skip: !userId,
  });
  const [regenerate, { isLoading: regenerating }] =
    useRegenerateRoadmapMutation();
  // Hết lượt free -> BE trả PREMIUM_REQUIRED, modal nâng cấp tự mở ở baseQuery.
  const handleRegenerate = async () => {
    try {
      const r = await regenerate().unwrap();
      if (r?.skipped) {
        messageApi.info(tNow('page.banChuaCoKhoaHoc'));
        return;
      }
      await refetch();
      messageApi.success(tNow('page.daLamMoiLoTrinh'));
    } catch {
      /* lỗi PREMIUM_REQUIRED đã hiện modal */
    }
  };
  const regenButton = (
    <AppButton
      type="primary"
      loading={regenerating}
      onClick={handleRegenerate}
      style={{ width: 'auto' }}>
      {tNow('page.lamMoiLoTrinh')}
    </AppButton>
  );

  if (isFetching) {
    return (
      <div className="roadmap-empty-state">{tNow('page.dangTaiDuLieu')}</div>
    );
  }

  if (!Array.isArray(insights) || insights.length === 0) {
    return (
      <div className="roadmap-empty-state">
        {tNow('page.chuaCoLoTrinhHoc')}
        <div>{regenButton}</div>
      </div>
    );
  }

  return (
    <div className="my-roadmap-page">
      <h1 className="my-roadmap-heading">{tNow('page.loTrinhHocTapCua')}</h1>
      {regenButton}
      <div className="my-roadmap-list">
        {insights.map((insight, idx) => (
          <InsightCard
            key={insight._id}
            insight={insight}
            isLatest={idx === 0}
          />
        ))}
      </div>
    </div>
  );
};

export default MyRoadmapPage;
