'use client';

import React, { useMemo } from 'react';
import { View, Text } from 'react-native-web';
import { FireOutlined, TrophyOutlined } from '@components/AppIcon';
import { asButton } from '@/utils/asButton';
import { fireConfetti } from '@/utils/confetti';
import { HeroWelcomeBannerProps } from './types';
import styles from './styles';

import { useT } from '@/i18n/LangProvider';
import { tNow } from '@/i18n';
const quotes = () => tNow('home.quotes', { returnObjects: true }) as string[];

const greetingByHour = () => {
  const hour = new Date().getHours();
  if (hour < 11) return tNow('home.morning');
  if (hour < 18) return tNow('home.afternoon');
  return tNow('home.evening');
};

const getLevelInfo = (xp: number) => {
  if (xp < 300) {
    return {
      level: 1,
      title: tNow('home.level1'),
      currentXp: xp,
      nextLevelXp: 300,
      progress: Math.min(100, Math.round((xp / 300) * 100)),
    };
  }
  if (xp < 800) {
    return {
      level: 2,
      title: tNow('home.level2'),
      currentXp: xp - 300,
      nextLevelXp: 500,
      progress: Math.min(100, Math.round(((xp - 300) / 500) * 100)),
    };
  }
  if (xp < 1600) {
    return {
      level: 3,
      title: tNow('home.level3'),
      currentXp: xp - 800,
      nextLevelXp: 800,
      progress: Math.min(100, Math.round(((xp - 800) / 800) * 100)),
    };
  }
  return {
    level: 4,
    title: tNow('home.level4'),
    currentXp: xp,
    nextLevelXp: xp,
    progress: 100,
  };
};

export const HeroWelcomeBanner: React.FC<HeroWelcomeBannerProps> = ({
  fullName = '',
  streakDays = 0,
  completedLessonsCount = 0,
  weeklyMinutes = 0,
}) => {
  const t = useT();
  const firstName = useMemo(() => {
    return fullName.trim().split(' ').slice(-1)[0] || t('home.student');
  }, [fullName, t]);

  const randomQuote = useMemo(() => {
    const dayOfYear = Math.floor(
      (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) /
        (1000 * 60 * 60 * 24),
    );
    const list = quotes();
    return list[dayOfYear % list.length];
  }, []);

  // Tính toán Gamification: XP & Level
  const totalXp = useMemo(() => {
    return (
      completedLessonsCount * 100 +
      Math.round(weeklyMinutes * 1.5) +
      streakDays * 50
    );
  }, [completedLessonsCount, weeklyMinutes, streakDays]);

  const levelInfo = useMemo(() => getLevelInfo(totalXp), [totalXp]);

  // Mục tiêu học tập ngày: ví dụ 30 phút hoặc 2 bài học
  const dailyGoalPercent = useMemo(() => {
    const timeRatio = (weeklyMinutes % 60) / 30;
    return Math.min(100, Math.max(15, Math.round(timeRatio * 100)));
  }, [weeklyMinutes]);

  const isExpFull = levelInfo.progress >= 100;

  const handleCelebrate = () => {
    if (!isExpFull) return;
    fireConfetti(0.5, 0.4);
  };

  return (
    <View
      style={styles.container}
      aria-label="Hero Welcome & Gamification Banner">
      <View style={styles.topRow}>
        <View style={styles.leftCol}>
          <View style={styles.greetingRow}>
            <Text style={styles.greetingText}>
              {greetingByHour()}, {firstName}! 👋
            </Text>
          </View>
          <Text style={styles.quoteText}>"{randomQuote}"</Text>
        </View>

        <View style={styles.badgeRow}>
          {/* Streak Flame Badge with Morphicon */}
          <View
            style={styles.streakBadge}
            {...({
              role: 'img',
              'aria-label': t('home.streakAria', { n: streakDays }),
            } as object)}>
            <FireOutlined size={20} color="#ea580c" />
            <Text style={styles.streakText}>
              {t('home.days', { n: streakDays })}
            </Text>
            <Text style={styles.streakSubText}>Streak 🔥</Text>
          </View>

          {/* Level Badge */}
          <View
            style={styles.levelBadge}
            {...({
              role: 'img',
              'aria-label': t('home.levelAria', {
                level: levelInfo.level,
                title: levelInfo.title,
              }),
            } as object)}>
            <TrophyOutlined size={18} color="var(--color-vhu-primary)" />
            <Text style={[styles.levelText, { flexShrink: 1, minWidth: 0 }]}>
              Lv.{levelInfo.level} · {levelInfo.title}
            </Text>
          </View>
        </View>
      </View>

      {/* Gamification Progress & Daily Goal */}
      <View style={styles.gamificationSection}>
        <View style={styles.gamificationHeader}>
          <View style={styles.levelInfoCol}>
            <Text style={styles.levelRankLabel}>
              {t('home.levelProgress', { level: levelInfo.level })}
            </Text>
            <Text style={styles.xpCountText}>
              {levelInfo.progress === 100
                ? t('home.xpMax', { xp: totalXp })
                : `${levelInfo.currentXp}/${levelInfo.nextLevelXp} XP`}
            </Text>
          </View>
          <Text style={styles.xpCountText}>
            {t('home.xpTotal', { xp: totalXp })}
          </Text>
        </View>

        <View
          style={styles.progressBarWrapper}
          {...({
            role: 'progressbar',
            'aria-label': t('home.xpBar'),
            'aria-valuemin': 0,
            'aria-valuemax': 100,
            'aria-valuenow': levelInfo.progress,
          } as object)}>
          <View
            style={[
              styles.progressBarFill,
              { width: `${levelInfo.progress}%` },
            ]}
          />
        </View>

        <View style={styles.dailyGoalRow}>
          <Text style={styles.dailyGoalText}>
            {t('home.dailyGoal', {
              pct: dailyGoalPercent,
              done: Math.min(30, Math.round((dailyGoalPercent * 30) / 100)),
            })}
          </Text>

          <View
            style={[
              styles.celebrateBtn,
              !isExpFull && styles.celebrateBtnDisabled,
            ]}
            {...(isExpFull
              ? asButton(handleCelebrate, t('home.celebrateAria'))
              : { 'aria-disabled': true })}
            onClick={isExpFull ? handleCelebrate : undefined}>
            <Text
              style={[
                styles.celebrateBtnText,
                !isExpFull && styles.celebrateBtnTextDisabled,
              ]}>
              {isExpFull ? t('home.celebrate') : t('home.needXp')}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
};

export default HeroWelcomeBanner;
