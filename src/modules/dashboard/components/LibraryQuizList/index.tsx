'use client';
import React from 'react';
import { Text, View } from 'react-native-web';
import { Tag } from 'antd';
import { useRouter } from 'next/navigation';
import AppButton from '@components/AppButton';
import { dashboardQuery } from '~mdDashboard/redux';
import type { PlayQuizSummary } from '~mdDashboard/redux/RTKQuery/types';
import styles from './styles';
import { tNow } from '@/i18n';

// Các bài tập trắc nghiệm (admin tạo ở "Ngân Hàng Câu Hỏi / Bài tập") gắn với
// bài học đang xem. Không có bài nào thì không hiện gì.
export const QuizSummaryItems: React.FC<{ quizzes: PlayQuizSummary[] }> = ({
  quizzes,
}) => {
  const router = useRouter();
  return (
    <>
      {quizzes.map(q => {
        const left = q.maxAttempts ? q.maxAttempts - q.attemptsUsed : null;
        const exhausted = left !== null && left <= 0;
        return (
          <View key={q._id} style={styles.item}>
            <View style={styles.info}>
              <Text style={styles.title}>{q.title}</Text>
              <Text style={styles.meta}>
                {q.questionCount} {tNow('study.cau2')}
                {q.timeLimitMinutes
                  ? tNow('study.phut', { p0: q.timeLimitMinutes })
                  : ''}{' '}
                {tNow('study.datTu')} {q.passThresholdPercent}%
                {left !== null
                  ? tNow('study.conLuot', { p0: Math.max(left, 0) })
                  : ''}
              </Text>
            </View>
            {q.passed ? (
              <Tag color="green">
                {tNow('study.daDat')} {q.bestPercent}%
              </Tag>
            ) : q.bestPercent !== null ? (
              <Tag color="orange">
                {tNow('study.caoNhat')} {q.bestPercent}%
              </Tag>
            ) : null}
            <AppButton
              type="primary"
              style={styles.button}
              disabled={exhausted}
              onClick={() => router.push(`/dashboard/quiz/${q._id}`)}>
              {exhausted
                ? tNow('study.hetLuot')
                : q.attemptsUsed
                  ? tNow('study.lamLai')
                  : tNow('study.lamBai')}
            </AppButton>
          </View>
        );
      })}
    </>
  );
};

const LibraryQuizList: React.FC<{ libraryId?: string }> = ({ libraryId }) => {
  const { data } = dashboardQuery.useGetLibraryQuizzesQuery(libraryId ?? '', {
    skip: !libraryId,
    refetchOnMountOrArgChange: true,
  });
  if (!data?.length) return null;

  return (
    <View style={styles.wrap}>
      <Text role="heading" aria-level={2} style={styles.heading}>
        {tNow('study.baiTapTracNghiem')}
      </Text>
      <QuizSummaryItems quizzes={data} />
    </View>
  );
};

export default LibraryQuizList;
