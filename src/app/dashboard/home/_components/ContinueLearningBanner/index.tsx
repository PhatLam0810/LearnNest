import React, { useMemo } from 'react';
import { Text, View } from 'react-native-web';
import { useRouter } from 'next/navigation';
import { AppButton } from '@components';
import { PlayCircleOutlined, BookOpenOutlined } from '@components/AppIcon';
import { MyCourseItem } from '~mdDashboard/redux/RTKQuery/types';
import styles from './styles';

import { useT } from '@/i18n/LangProvider';
type ContinueLearningBannerProps = {
  courses: MyCourseItem[];
  loading: boolean;
};

// Khối 'Tiếp tục bài học gần nhất' (Resume Learning):
// Thiết kế dạng thẻ Card nổi bật (bóng đổ mềm, bo góc 16px) với thanh tiến
// trình % gradient, nút bấm 'Học tiếp' có icon Play biến hình morphicon.
const ContinueLearningBanner: React.FC<ContinueLearningBannerProps> = ({
  courses,
  loading,
}) => {
  const router = useRouter();
  const t = useT();

  const latestCourse = useMemo(() => {
    if (!courses?.length) return null;
    return [...courses].sort(
      (a, b) =>
        new Date(b.lastStudiedAt).getTime() -
        new Date(a.lastStudiedAt).getTime(),
    )[0];
  }, [courses]);

  if (loading) {
    return <View style={styles.bannerSkeleton} />;
  }

  if (!latestCourse) {
    return (
      <View style={styles.banner} aria-label={t('home.continueAria')}>
        <View style={styles.textCol}>
          <View style={styles.cardTag}>
            <BookOpenOutlined size={14} color="var(--color-vhu-secondary)" />
            <Text style={styles.cardTagText}>{t('home.startPath')}</Text>
          </View>
          <Text style={styles.headline}>{t('home.readyHeadline')}</Text>
          <Text style={styles.subtitle}>{t('home.readySub')}</Text>
          <View style={styles.actionsRow}>
            <AppButton
              style={styles.ctaButton}
              onClick={() => router.push('/dashboard/lesson')}>
              <PlayCircleOutlined size={16} color="var(--color-text-primary)" />
              {t('home.exploreCourses')}
            </AppButton>
          </View>
        </View>
      </View>
    );
  }

  const progress = Math.round(latestCourse.progress || 0);
  const remainingMinutes = latestCourse.lastSubLessonRemainingSeconds
    ? Math.ceil(latestCourse.lastSubLessonRemainingSeconds / 60)
    : 0;

  const headline =
    remainingMinutes > 0 && latestCourse.lastSubLessonTitle
      ? t('home.minutesLeft', {
          n: remainingMinutes,
          title: latestCourse.lastSubLessonTitle,
        })
      : t('home.continueCourse', { title: latestCourse.lessonName });

  const hasLessonCount =
    !!latestCourse.totalItems && latestCourse.totalItems > 0;

  return (
    <View style={styles.banner} aria-label={t('home.continueLatestAria')}>
      <View style={styles.textCol}>
        <View style={styles.cardTag}>
          <Text style={styles.cardTagText}>{t('home.continueLatest')}</Text>
        </View>
        <Text style={styles.headline}>{headline}</Text>
        {hasLessonCount && (
          <Text style={styles.subtitle}>
            {t('home.completedOf', {
              name: latestCourse.lessonName,
              done: latestCourse.completedItems || 0,
              total: latestCourse.totalItems,
            })}
          </Text>
        )}
        <View style={styles.actionsRow}>
          <AppButton
            style={styles.ctaButton}
            onClick={() =>
              router.push(
                `/dashboard/home/lesson/moduleDetail?lessonId=${latestCourse.lessonId}&subLessonId=${latestCourse.lastSubLessonId || 'first-lesson'}`,
              )
            }>
            <PlayCircleOutlined size={18} color="var(--color-text-primary)" />
            {t('home.resume')}
          </AppButton>
          <AppButton
            style={styles.secondaryButton}
            onClick={() => router.push('/dashboard/lesson')}>
            {t('home.allCourses')}
          </AppButton>
        </View>
      </View>
      <View style={styles.rightCol}>
        <Text style={styles.progressPercent}>{progress}%</Text>
        <View
          style={styles.progressTrack}
          {...({
            role: 'progressbar',
            'aria-label': t('home.progressAria'),
            'aria-valuemin': 0,
            'aria-valuemax': 100,
            'aria-valuenow': progress,
          } as object)}>
          <View style={[styles.progressFill, { width: `${progress}%` }]} />
        </View>
        <Text style={styles.progressCaption}>{t('home.courseProgress')}</Text>
      </View>
    </View>
  );
};

export default ContinueLearningBanner;
