'use client';

import React from 'react';
import { View, Text } from 'react-native-web';
import { useRouter } from 'next/navigation';
import dayjs from 'dayjs';
import dynamic from 'next/dynamic';
import { useAppSelector } from '@redux';
import { formatRelativeTime } from '@/utils/time';
import { dashboardQuery } from '~mdDashboard/redux';
import { RecentTestResult } from '~mdDashboard/redux/RTKQuery/types';
import { AppButton } from '@components';
import styles from './styles';
import { tNow } from '@/i18n';

// recharts chỉ hiện khi > 1 kết quả (điều kiện bên dưới) - tách khỏi bundle
// chính của trang.
const ScoreHistoryChart = dynamic(() => import('./ScoreHistoryChart'), {
  ssr: false,
});

// Trang "Tổng Quan" - theo design mới: biểu đồ giờ học từng ngày trong tuần
// này (Thứ 2 - Chủ nhật), kết quả bài kiểm tra gần đây, gợi ý từ Lộ Trình AI
// (dùng lại đúng dữ liệu của RoadmapCard ở Trang Chủ, không tạo insight
// riêng), và bảng "Khóa học của tôi" (thay cho danh sách card đơn giản
// trước đây).
const scoreStyle = (score: number) => {
  if (score >= 8) return styles.scoreGood;
  if (score >= 5) return styles.scoreOk;
  return styles.scoreBad;
};

const MyCoursesPage = () => {
  const router = useRouter();
  const userId = useAppSelector(
    state => state.authReducer.tokenInfo?.userProfile?._id,
  );

  const { data: myCoursesData, isFetching: loadingCourses } =
    dashboardQuery.useGetMyCoursesQuery(userId || '', { skip: !userId });
  const myCourses = myCoursesData || [];
  const { data: overview } = dashboardQuery.useGetMyOverviewQuery(
    userId || '',
    { skip: !userId },
  );
  const { data: insights } = dashboardQuery.useGetMyRoadmapQuery(userId || '', {
    skip: !userId,
  });
  const { data: scoreHistory } = dashboardQuery.useGetMyScoreHistoryQuery(
    { userId: userId || '', limit: 10 },
    { skip: !userId },
  );

  const latestInsight = Array.isArray(insights) ? insights[0] : null;
  const weeklyHours = overview?.weeklyHours || [];
  const maxHours = Math.max(1, ...weeklyHours.map(w => w.hours));
  const scoreChartData = (scoreHistory || []).map(r => ({
    label: dayjs(r.createdAt).format('DD/MM'),
    score: r.score,
    name: r.name,
  }));

  const handleOpenCourse = (course: (typeof myCourses)[number]) => {
    router.push(
      `/dashboard/home/lesson/moduleDetail?lessonId=${course.lessonId}&subLessonId=${course.lastSubLessonId || 'first-lesson'}`,
    );
  };

  const handleOpenResult = (result: RecentTestResult) => {
    if (result.link) router.push(result.link);
  };

  return (
    <View style={styles.container}>
      <View>
        <Text style={styles.pageTitle}>{tNow('page.tongQuan')}</Text>
        <Text style={styles.pageSubtitle}>{tNow('page.tienDoHocTapCua')}</Text>
      </View>

      <View style={styles.topRow}>
        <View style={styles.chartCard}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardTitle}>{tNow('page.gioHocTheoTuan')}</Text>
            <Text style={styles.cardMeta}>
              {tNow('page.tong')} {overview?.totalHours ?? 0} {tNow('page.gio')}
            </Text>
          </View>
          <View style={styles.barsRow}>
            {weeklyHours.map((w, idx) => {
              const isLast = idx === weeklyHours.length - 1;
              const pct = Math.max((w.hours / maxHours) * 100, 3);
              return (
                <View key={w.label} style={styles.barCol}>
                  <View style={styles.barTrack}>
                    <View
                      style={[
                        styles.barFill,
                        isLast && styles.barFillActive,
                        { height: `${pct}%` },
                      ]}
                    />
                  </View>
                  <Text style={styles.barLabel}>{w.label}</Text>
                </View>
              );
            })}
          </View>
        </View>

        <View style={styles.resultsCard}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardTitle}>
              {tNow('page.ketQuaBaiKiemTra')}
            </Text>
            <Text
              style={styles.viewAllLink}
              onClick={() => router.push('/dashboard/results')}>
              {tNow('page.xemTatCa')}
            </Text>
          </View>
          {!overview?.recentResults?.length && (
            <Text style={styles.emptyText}>
              {tNow('page.chuaCoBaiKiemTra')}
            </Text>
          )}
          {overview?.recentResults?.map(r => (
            <View
              key={r._id}
              style={[styles.resultRow, r.link && { cursor: 'pointer' }]}
              onClick={() => handleOpenResult(r)}>
              <View style={styles.resultInfo}>
                <View style={styles.resultNameRow}>
                  <Text style={styles.resultName}>{r.name}</Text>
                  <Text
                    style={[
                      styles.resultTypeTag,
                      r.type === 'practice'
                        ? styles.resultTypeTagPractice
                        : r.type === 'mock_exam'
                          ? styles.resultTypeTagMockExam
                          : styles.resultTypeTagQuiz,
                    ]}>
                    {r.type === 'practice'
                      ? tNow('page.baiTap')
                      : r.type === 'mock_exam'
                        ? tNow('page.thiThu')
                        : tNow('page.tracNghiem')}
                  </Text>
                </View>
                <Text style={styles.resultDate}>
                  {dayjs(r.createdAt).format('DD/MM/YYYY')}
                </Text>
              </View>
              <Text style={[styles.resultScore, scoreStyle(r.score)]}>
                {r.score.toFixed(1)}
              </Text>
            </View>
          ))}
        </View>
      </View>

      {scoreChartData.length > 1 && (
        <View style={styles.chartCard}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardTitle}>
              {tNow('page.diemSoTheoThoiGian')}
            </Text>
            <Text style={styles.cardMeta}>
              {scoreChartData.length} {tNow('page.lanLamGanNhat')}
            </Text>
          </View>
          <div style={{ width: '100%', height: 220 }}>
            <ScoreHistoryChart data={scoreChartData} />
          </div>
        </View>
      )}

      {latestInsight && (
        <View style={styles.aiSuggestionBox}>
          <Text style={styles.aiTitle}>{tNow('page.deXuatTuLoTrinh')}</Text>
          <Text style={styles.aiText}>{latestInsight.summary}</Text>
          <AppButton
            style={styles.aiButton}
            onClick={() => router.push('/dashboard/my-roadmap')}>
            {latestInsight.roadmap?.[0]?.action ||
              tNow('page.xemLoTrinhDeXuat')}
          </AppButton>
        </View>
      )}

      <View>
        <Text style={styles.sectionTitle}>{tNow('page.khoaHocCuaToi')}</Text>
      </View>

      {loadingCourses ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>{tNow('page.dangTaiDuLieu')}</Text>
        </View>
      ) : !myCourses.length ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>{tNow('page.banChuaBatDauKhoa')}</Text>
        </View>
      ) : (
        <View style={styles.tableCard}>
          <View style={styles.tableHeaderRow}>
            <Text style={[styles.tableHeaderCell, styles.colCourse]}>
              {tNow('page.khoaHoc')}
            </Text>
            <Text style={[styles.tableHeaderCell, styles.colCompleted]}>
              {tNow('page.baiDaXong')}
            </Text>
            <Text style={[styles.tableHeaderCell, styles.colProgress]}>
              {tNow('page.tienDo')}
            </Text>
            <Text style={[styles.tableHeaderCell, styles.colLastStudied]}>
              {tNow('page.hocLanCuoi')}
            </Text>
          </View>
          {myCourses
            .filter(c => c && c.lessonId)
            .map(course => {
              const progress = Math.round(course.progress || 0);
              const isDone = progress >= 100;
              return (
                <View
                  key={course.lessonId}
                  style={styles.tableRow}
                  onClick={() => handleOpenCourse(course)}>
                  <Text
                    style={[styles.courseNameCell, styles.colCourse]}
                    numberOfLines={1}>
                    {course.lessonName || tNow('page.khoaHocDangCapNhat')}
                  </Text>
                  <Text style={[styles.completedCell, styles.colCompleted]}>
                    {course.completedItems ?? 0} / {course.totalItems ?? 0}
                  </Text>
                  <View style={[styles.progressCellRow, styles.colProgress]}>
                    <View style={styles.progressTrack}>
                      <View
                        style={[
                          styles.progressFill,
                          isDone && styles.progressFillDone,
                          { width: `${progress}%` },
                        ]}
                      />
                    </View>
                    {isDone ? (
                      <Text
                        style={[styles.progressPct, styles.progressPctDone]}>
                        {tNow('page.hoanThanh')}
                      </Text>
                    ) : (
                      <Text style={styles.progressPct}>{progress}%</Text>
                    )}
                  </View>
                  <Text style={[styles.lastStudiedCell, styles.colLastStudied]}>
                    {course.lastStudiedAt
                      ? formatRelativeTime(course.lastStudiedAt)
                      : tNow('page.chuaHoc')}
                  </Text>
                </View>
              );
            })}
        </View>
      )}
    </View>
  );
};

export default MyCoursesPage;
