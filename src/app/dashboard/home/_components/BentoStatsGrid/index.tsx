'use client';

import React from 'react';
import { View, Text } from 'react-native-web';
import { useRouter } from 'next/navigation';
import {
  ClockCircleOutlined,
  CheckCircleOutlined,
  BarChartOutlined,
  TrophyOutlined,
  RightOutlined,
} from '@components/AppIcon';
import { asButton } from '@/utils/asButton';
import { useResponsive } from '@/styles/responsive';
import { BentoStatsGridProps } from './types';
import styles from './styles';

import { useT } from '@/i18n/LangProvider';
export const BentoStatsGrid: React.FC<BentoStatsGridProps> = ({
  weeklyMinutes = 0,
  weeklyMinutesLastWeek = 0,
  completedLessonsCount = 0,
  retryQueueCount = 0,
  leaderboardRank,
  unlockedAchievementsCount = 0,
  totalAchievementsCount = 0,
}) => {
  const router = useRouter();
  const t = useT();
  const { isMobile } = useResponsive();

  const weeklyHours = weeklyMinutes / 60;
  const weeklyHoursLastWeek = weeklyMinutesLastWeek / 60;
  const weeklyDelta = weeklyHours - weeklyHoursLastWeek;

  const gridStyle = [
    styles.grid,
    isMobile ? { flexDirection: 'column' as const } : null,
  ];

  return (
    <View style={styles.container} aria-label={t('home.statsAria')}>
      <View style={styles.sectionTitleRow}>
        <Text style={styles.sectionTitle}>{t('home.statsTitle')}</Text>
      </View>

      <View style={gridStyle}>
        {/* Card 1: Giờ học tuần này */}
        <View
          style={[styles.card, styles.cardHighlight]}
          {...asButton(
            () => router.push('/dashboard/my-courses'),
            t('home.weeklyAria'),
          )}
          onClick={() => router.push('/dashboard/my-courses')}>
          <View style={styles.cardTopRow}>
            <View style={styles.iconWrapper}>
              <ClockCircleOutlined size={22} color="var(--color-vhu-primary)" />
            </View>
            {weeklyDelta !== 0 && (
              <View
                style={[
                  styles.tagBadge,
                  weeklyDelta >= 0
                    ? styles.tagBadgeSuccess
                    : styles.tagBadgeWarning,
                ]}>
                <Text
                  style={
                    weeklyDelta >= 0
                      ? styles.tagBadgeTextSuccess
                      : styles.tagBadgeTextWarning
                  }>
                  {weeklyDelta >= 0
                    ? `+${weeklyDelta.toFixed(1)}h`
                    : `${weeklyDelta.toFixed(1)}h`}
                </Text>
              </View>
            )}
          </View>

          <View style={styles.cardContent}>
            <Text style={styles.cardLabel}>{t('home.weeklyLabel')}</Text>
            <Text style={styles.cardValue}>
              {t('home.hours', { n: weeklyHours.toFixed(1) })}
            </Text>
            <Text style={styles.cardCaption}>
              {weeklyDelta >= 0 ? t('home.faster') : t('home.keepGoing')}
            </Text>
          </View>

          <View style={styles.cardFooterRow}>
            <Text style={styles.cardActionLink}>{t('home.courseDetail')}</Text>
            <RightOutlined size={14} color="var(--color-vhu-primary)" />
          </View>
        </View>

        {/* Card 2: Bài đã hoàn thành */}
        <View
          style={styles.card}
          {...asButton(
            () => router.push('/dashboard/lesson'),
            t('home.doneAria'),
          )}
          onClick={() => router.push('/dashboard/lesson')}>
          <View style={styles.cardTopRow}>
            <View style={styles.iconWrapperSuccess}>
              <CheckCircleOutlined size={22} color="var(--color-success)" />
            </View>
            <View style={[styles.tagBadge, styles.tagBadgeSuccess]}>
              <Text style={styles.tagBadgeTextSuccess}>
                {t('home.accumulated')}
              </Text>
            </View>
          </View>

          <View style={styles.cardContent}>
            <Text style={styles.cardLabel}>{t('home.doneLabel')}</Text>
            <Text style={styles.cardValue}>
              {t('home.lessons', { n: completedLessonsCount })}
            </Text>
            <Text style={styles.cardCaption}>{t('home.doneCaption')}</Text>
          </View>

          <View style={styles.cardFooterRow}>
            <Text style={styles.cardActionLink}>{t('home.library')}</Text>
            <RightOutlined size={14} color="var(--color-vhu-primary)" />
          </View>
        </View>

        {/* Card 3: Thực hành MOS */}
        <View
          style={styles.card}
          {...asButton(
            () => router.push('/dashboard/practice'),
            t('home.mosAria'),
          )}
          onClick={() => router.push('/dashboard/practice')}>
          <View style={styles.cardTopRow}>
            <View
              style={
                retryQueueCount > 0
                  ? styles.iconWrapperWarning
                  : styles.iconWrapperSuccess
              }>
              <BarChartOutlined
                size={22}
                color={
                  retryQueueCount > 0
                    ? 'var(--color-warning)'
                    : 'var(--color-success)'
                }
              />
            </View>
            {retryQueueCount > 0 ? (
              <View style={[styles.tagBadge, styles.tagBadgeWarning]}>
                <Text style={styles.tagBadgeTextWarning}>{t('home.redo')}</Text>
              </View>
            ) : (
              <View style={[styles.tagBadge, styles.tagBadgeSuccess]}>
                <Text style={styles.tagBadgeTextSuccess}>
                  {t('home.ready')}
                </Text>
              </View>
            )}
          </View>

          <View style={styles.cardContent}>
            <Text style={styles.cardLabel}>{t('home.mosLabel')}</Text>
            <Text style={styles.cardValue}>
              {retryQueueCount > 0
                ? t('home.toFix', { n: retryQueueCount })
                : t('home.allPass')}
            </Text>
            <Text style={styles.cardCaption}>
              {retryQueueCount > 0 ? t('home.redoHint') : t('home.greatHint')}
            </Text>
          </View>

          <View style={styles.cardFooterRow}>
            <Text style={styles.cardActionLink}>{t('home.practiceRoom')}</Text>
            <RightOutlined size={14} color="var(--color-vhu-primary)" />
          </View>
        </View>

        {/* Card 4: Thành tích & Bảng xếp hạng */}
        <View
          style={styles.card}
          {...asButton(
            () => router.push('/dashboard/leaderboard'),
            t('home.rankAria'),
          )}
          onClick={() => router.push('/dashboard/leaderboard')}>
          <View style={styles.cardTopRow}>
            <View style={styles.iconWrapper}>
              <TrophyOutlined
                size={22}
                color="var(--color-vhu-accent, #f0c356)"
              />
            </View>
            <View style={[styles.tagBadge, styles.tagBadgeSuccess]}>
              <Text style={styles.tagBadgeTextSuccess}>
                {leaderboardRank
                  ? `#${leaderboardRank}`
                  : t('home.topStudents')}
              </Text>
            </View>
          </View>

          <View style={styles.cardContent}>
            <Text style={styles.cardLabel}>{t('home.rankLabel')}</Text>
            <Text style={styles.cardValue}>
              {totalAchievementsCount > 0
                ? t('home.badges', {
                    n: unlockedAchievementsCount,
                    total: totalAchievementsCount,
                  })
                : 'Top VHU'}
            </Text>
            <Text style={styles.cardCaption}>
              {leaderboardRank
                ? t('home.currentRank', { rank: leaderboardRank })
                : t('home.earnXp')}
            </Text>
          </View>

          <View style={styles.cardFooterRow}>
            <Text style={styles.cardActionLink}>{t('home.leaderboard')}</Text>
            <RightOutlined size={14} color="var(--color-vhu-primary)" />
          </View>
        </View>
      </View>
    </View>
  );
};

export default BentoStatsGrid;
