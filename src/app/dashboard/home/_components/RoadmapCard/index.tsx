'use client';

import React from 'react';
import { Text, View } from 'react-native-web';
import { useRouter } from 'next/navigation';
import { useAppSelector } from '@redux';
import { useGetMyRoadmapQuery } from '~mdDashboard/redux';
import { RobotOutlined, RightOutlined } from '@components/AppIcon';
import { asButton } from '@/utils/asButton';
import styles from './styles';

import { useT } from '@/i18n/LangProvider';
interface RecommendedItem {
  id: string;
  title: string;
  difficulty: 'basic' | 'advanced';
  duration: string;
  isHot?: boolean;
}

const DEFAULT_AI_RECOMMENDATIONS: RecommendedItem[] = [
  {
    id: 'mos-word',
    title: 'recWord',
    difficulty: 'basic',
    duration: '4.5',
    isHot: true,
  },
  {
    id: 'mos-excel',
    title: 'recExcel',
    difficulty: 'advanced',
    duration: '6.0',
    isHot: true,
  },
  {
    id: 'ai-tools',
    title: 'recAi',
    difficulty: 'basic',
    duration: '2.5',
  },
];

// Khối Khóa học gợi ý theo lộ trình AI:
// Danh sách thẻ bài học có tag độ khó, huy hiệu hot và thời lượng rõ ràng,
// dùng token màu VHU, tích hợp icon morphicons.
const RoadmapCard: React.FC = () => {
  const router = useRouter();
  const t = useT();
  const userId = useAppSelector(
    state => state.authReducer.tokenInfo?.userProfile?._id,
  );
  const { data: insights, isFetching } = useGetMyRoadmapQuery(userId || '', {
    skip: !userId,
  });

  const latest = Array.isArray(insights) ? insights[0] : null;

  if (isFetching) return null;

  const summaryText = latest?.summary || t('home.roadmapSummary');

  return (
    <View style={styles.card} aria-label={t('home.roadmapAria')}>
      <View style={styles.headerRow}>
        <View style={styles.titleCol}>
          <View style={styles.robotIconWrapper}>
            <RobotOutlined size={20} color="var(--color-vhu-primary)" />
          </View>
          <Text style={styles.title}>{t('home.roadmapTitle')}</Text>
        </View>

        <View style={styles.aiBadge}>
          <Text style={styles.aiBadgeText}>{t('home.aiPick')}</Text>
        </View>
      </View>

      <View style={styles.summaryBox}>
        <Text style={styles.summary} numberOfLines={3}>
          {summaryText}
        </Text>
      </View>

      <View style={styles.suggestedList}>
        {DEFAULT_AI_RECOMMENDATIONS.map(course => (
          <View
            key={course.id}
            style={styles.suggestedItem}
            {...asButton(
              () => router.push('/dashboard/lesson'),
              t('home.viewCourse', { title: t(`home.${course.title}`) }),
            )}
            onClick={() => router.push('/dashboard/lesson')}>
            <View style={styles.suggestedLeft}>
              <Text style={styles.courseName}>{t(`home.${course.title}`)}</Text>
              <View style={styles.tagsRow}>
                <View style={styles.levelTag}>
                  <Text style={styles.levelTagText}>
                    {t(`home.${course.difficulty}`)}
                  </Text>
                </View>
                {course.isHot && (
                  <View style={styles.hotBadge}>
                    <Text style={styles.hotBadgeText}>HOT</Text>
                  </View>
                )}
                <Text style={styles.durationText}>
                  ⏱ {t('home.hours', { n: course.duration })}
                </Text>
              </View>
            </View>

            <RightOutlined size={16} color="var(--color-vhu-primary)" />
          </View>
        ))}
      </View>

      <View
        style={styles.footerRow}
        {...asButton(
          () => router.push('/dashboard/my-roadmap'),
          t('home.roadmapDetailAria'),
        )}
        onClick={() => router.push('/dashboard/my-roadmap')}>
        <Text style={styles.link}>{t('home.roadmapDetail')}</Text>
        <RightOutlined size={16} color="var(--color-vhu-primary)" />
      </View>
    </View>
  );
};

export default RoadmapCard;
