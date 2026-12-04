'use client';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { View, Text } from 'react-native-web';
import { Button, Empty, Modal, Popconfirm, Spin, Statistic, Tag } from 'antd';
import { messageApi } from '@hooks';
import { dashboardQuery } from '~mdDashboard/redux';
import PracticeTaskContent, {
  ResultItemRow,
} from '~mdDashboard/components/PracticeTaskContent';
import CommentSection from '@components/CommentSection';
import { useResponsive } from '@/styles/responsive';
import { asButton } from '@/utils/asButton';
import { useExamExitGuard } from '~mdDashboard/utils/useExamExitGuard';
import styles from './styles';
import { tNow } from '@/i18n';

const { Countdown } = Statistic;

type Props = { attemptId: string };

const subjectLabel = (s: string) => (s === 'Mixed' ? 'Word + Excel' : s);

// Trang thi thử - CÙNG 1 route cho cả lúc đang làm bài lẫn lúc xem kết quả,
// đổi render theo status của attempt (in_progress -> giao diện làm bài có
// tính giờ; submitted/expired -> kết quả tổng hợp) thay vì tách trang riêng,
// để hết giờ/nộp bài xong không cần điều hướng, chỉ cần refetch.
const MockExamAttemptPage: React.FC<Props> = ({ attemptId }) => {
  const router = useRouter();
  const { isMobile } = useResponsive();

  const { data, isFetching, refetch } =
    dashboardQuery.useGetMockExamAttemptQuery(attemptId, {
      skip: !attemptId,
    });
  const [submitAttempt, { isLoading: isSubmitting }] =
    dashboardQuery.useSubmitMockExamAttemptMutation();
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [isTimeWarning, setIsTimeWarning] = useState(false);

  const isInProgress = data?.status === 'in_progress';

  const { showExitWarning, requestExit, confirmExit, cancelExit, allowExit } =
    useExamExitGuard(isInProgress, attemptId, '/dashboard/practice');

  // Tự chọn bài đầu tiên khi load xong đề
  useEffect(() => {
    if (data?.tasks && data.tasks.length > 0 && !activeTaskId) {
      setActiveTaskId(data.tasks[0].taskId);
    }
  }, [data?.tasks, activeTaskId]);

  // Kiểm tra cảnh báo thời gian (< 5 phút)
  useEffect(() => {
    if (!data?.deadline || !isInProgress) return;
    const checkTimer = () => {
      const remainingMs = new Date(data.deadline).getTime() - Date.now();
      setIsTimeWarning(remainingMs > 0 && remainingMs <= 5 * 60 * 1000);
    };
    checkTimer();
    const interval = setInterval(checkTimer, 1000);
    return () => clearInterval(interval);
  }, [data?.deadline, isInProgress]);

  const handleSubmit = async (isAutoExpire = false) => {
    try {
      await submitAttempt(attemptId).unwrap();
      allowExit();
      if (isAutoExpire) {
        messageApi.warning(tNow('learn.daHetGioLamBai'));
      } else {
        messageApi.success(tNow('learn.daNopBaiThiThu'));
      }
      refetch();
    } catch {
      messageApi.error(tNow('learn.nopBaiThiThatBai'));
    }
  };

  if (isFetching && !data) {
    return (
      <View style={styles.loadingContainer}>
        <Spin size="large" />
      </View>
    );
  }
  if (!data) {
    return <Empty description={tNow('learn.khongTimThayPhienThi')} />;
  }

  if (data.status !== 'in_progress') {
    return <MockExamResultView attemptId={attemptId} />;
  }

  const subjectBg =
    data.subject === 'Excel'
      ? '#217346'
      : data.subject === 'Word'
        ? '#2b579a'
        : 'var(--color-vhu-primary)';
  const subjectLetter =
    data.subject === 'Excel' ? 'X' : data.subject === 'Word' ? 'W' : 'M';

  const submittedTasksCount = data.tasks.filter(t => t.submitted).length;
  const totalTasksCount = data.tasks.length;
  const progressPercent = Math.round(
    (submittedTasksCount / (totalTasksCount || 1)) * 100,
  );

  return (
    <View style={isMobile ? styles.pageMobile : styles.page}>
      {/* Modal cảnh báo thoát */}
      <Modal
        title={tNow('learn.thoatBaiThi')}
        open={showExitWarning}
        okText={tNow('learn.thoat')}
        cancelText={tNow('learn.tiepTucThi')}
        okButtonProps={{ danger: true }}
        onCancel={cancelExit}
        onOk={confirmExit}>
        <p>
          {tNow('learn.baiThiDangTrongTien')}{' '}
          <strong>{tNow('learn.ketQuaCacBaiChua')}</strong>
          {tNow('learn.thoiGianVanTiepTuc')}
        </p>
      </Modal>

      {/* Header trang thi thử */}
      <View style={isMobile ? styles.headerMobile : styles.header}>
        <View style={styles.headerLeft}>
          <View
            style={styles.backButton}
            {...asButton(requestExit, tNow('learn.thoatBaiThi2'))}>
            <Text style={styles.backButtonText}>{tNow('learn.thoat2')}</Text>
          </View>

          <View
            aria-hidden="true"
            style={{
              ...styles.subjectIconBadge,
              backgroundColor: subjectBg,
            }}>
            <Text style={styles.subjectIconText}>{subjectLetter}</Text>
          </View>

          <View style={styles.titleCol}>
            <Text style={isMobile ? styles.titleMobile : styles.title}>
              {data.title}
            </Text>
            <Text style={styles.subtitle}>
              {subjectLabel(data.subject)} · {totalTasksCount}{' '}
              {tNow('learn.bai5')} {data.durationMinutes} {tNow('learn.phut2')}
            </Text>
          </View>
        </View>

        <View
          style={{
            ...styles.headerRight,
            ...(isMobile ? styles.headerRightMobile : {}),
          }}>
          {/* Thanh tiến độ nộp bài */}
          <View style={styles.progressBox}>
            <Text style={styles.progressText}>
              <strong style={{ fontWeight: '600' }}>
                {submittedTasksCount}/{totalTasksCount}
              </strong>{' '}
              {tNow('learn.daNop')}
            </Text>
            <View
              role="progressbar"
              aria-valuenow={submittedTasksCount}
              aria-valuemin={0}
              aria-valuemax={totalTasksCount}
              style={styles.progressBarTrack}>
              <View
                style={{
                  ...styles.progressBarFill,
                  width: `${progressPercent}%`,
                }}
              />
            </View>
          </View>

          {/* Đồng hồ đếm ngược */}
          <View
            role="timer"
            aria-label={tNow('learn.thoiGianThiConLai')}
            style={{
              ...styles.timerBox,
              ...(isTimeWarning ? styles.timerBoxWarning : {}),
            }}>
            <Countdown
              value={new Date(data.deadline).getTime()}
              onFinish={() => handleSubmit(true)}
              valueStyle={{
                fontFamily: 'Lexend, sans-serif',
                fontSize: 16.4,
                fontWeight: 600,
                color: isTimeWarning
                  ? 'var(--color-warning)'
                  : 'var(--color-text-primary)',
              }}
            />
            <Text style={styles.timerLabel}>
              {isTimeWarning ? tNow('learn.sapHetGio') : tNow('learn.conLai')}
            </Text>
          </View>

          <Popconfirm
            title={tNow('learn.nopBaiThiThu')}
            description={tNow('learn.sauKhiNopSeKhong')}
            okText={tNow('learn.nopBai')}
            cancelText={tNow('learn.lamTiep')}
            okButtonProps={{ danger: true, loading: isSubmitting }}
            onConfirm={() => handleSubmit(false)}>
            <Button
              type="primary"
              danger
              loading={isSubmitting}
              style={{ height: 40, borderRadius: 8, fontWeight: 500 }}>
              {tNow('learn.nopBaiThi')}
            </Button>
          </Popconfirm>
        </View>
      </View>

      {/* Mobile Chips Navigation Bar */}
      {isMobile && (
        <View style={styles.chipsScrollRow}>
          {data.tasks.map((t, idx) => {
            const isActive = t.taskId === activeTaskId;
            return (
              <View
                key={t.taskId}
                style={[styles.chipItem, isActive && styles.chipItemActive]}
                onClick={() => setActiveTaskId(t.taskId)}
                {...asButton(
                  () => setActiveTaskId(t.taskId),
                  tNow('learn.chuyenDenBai', { p0: idx + 1, p1: t.title }),
                )}>
                <Text style={styles.chipNumber}>
                  {tNow('learn.bai')} {idx + 1}
                </Text>
                {t.submitted ? (
                  <Text style={{ color: 'var(--color-success)', fontSize: 12 }}>
                    ✓
                  </Text>
                ) : (
                  <Text
                    style={{ color: 'var(--color-text-muted)', fontSize: 12 }}>
                    ○
                  </Text>
                )}
              </View>
            );
          })}
        </View>
      )}

      {/* Thân trang: Sidebar bên trái (Desktop), Nội dung bài ở giữa */}
      <View style={isMobile ? styles.bodyMobile : styles.body}>
        {!isMobile && (
          <View style={styles.sidebar}>
            <View style={styles.sidebarHeader}>
              <Text style={styles.sidebarTitle}>
                {tNow('learn.baiTrongDe')}
              </Text>
              <Text style={styles.sidebarCount}>
                {submittedTasksCount}/{totalTasksCount} {tNow('learn.daNop')}
              </Text>
            </View>
            <View style={styles.taskList}>
              {data.tasks.map((t, idx) => {
                const isActive = t.taskId === activeTaskId;
                return (
                  <View
                    key={t.taskId}
                    style={[styles.taskItem, isActive && styles.taskItemActive]}
                    onClick={() => setActiveTaskId(t.taskId)}
                    {...asButton(
                      () => setActiveTaskId(t.taskId),
                      tNow('learn.bai6', { p0: idx + 1, p1: t.title }),
                    )}>
                    <View
                      style={[
                        styles.taskNumber,
                        isActive && styles.taskNumberActive,
                      ]}>
                      <Text
                        style={{
                          color: isActive
                            ? 'var(--color-text-on-primary)'
                            : 'var(--color-text-body)',
                          fontSize: 12,
                          fontWeight: '600',
                        }}>
                        {idx + 1}
                      </Text>
                    </View>
                    <Text style={styles.taskTitle}>{t.title}</Text>
                    {t.submitted ? (
                      <Tag
                        color="success"
                        style={{
                          margin: 0,
                          borderRadius: 10,
                          flexShrink: 0,
                        }}>
                        {tNow('learn.daNop2')}
                      </Tag>
                    ) : (
                      <Tag
                        style={{
                          margin: 0,
                          borderRadius: 10,
                          flexShrink: 0,
                        }}>
                        {tNow('learn.chuaLam')}
                      </Tag>
                    )}
                  </View>
                );
              })}
            </View>
          </View>
        )}

        <View style={styles.contentArea}>
          {activeTaskId && (
            <PracticeTaskContent
              key={activeTaskId}
              taskId={activeTaskId}
              mockExamAttemptId={attemptId}
              onSubmitted={refetch}
            />
          )}
        </View>
      </View>
    </View>
  );
};

// Kết quả tổng hợp sau khi nộp/hết giờ - tổng điểm/10, đạt/chưa đạt từng
// bài, và với bài chưa đạt liệt kê từng tiêu chí sai kèm hướng dẫn sửa
const MockExamResultView: React.FC<{ attemptId: string }> = ({ attemptId }) => {
  const router = useRouter();
  const { isMobile } = useResponsive();
  const { data, isFetching } =
    dashboardQuery.useGetMockExamResultQuery(attemptId);

  if (isFetching && !data) {
    return (
      <View style={styles.loadingContainer}>
        <Spin size="large" />
      </View>
    );
  }
  if (!data) return <Empty description={tNow('learn.khongTimThayKetQua')} />;

  return (
    <View style={isMobile ? styles.pageMobile : styles.page}>
      <View
        style={styles.backButton}
        onClick={() => router.push('/dashboard/practice')}
        {...asButton(
          () => router.push('/dashboard/practice'),
          tNow('learn.quayLai'),
        )}>
        <Text style={styles.backButtonText}>{tNow('learn.quayLai2')}</Text>
      </View>

      {/* Card tổng điểm */}
      <View style={styles.resultHeaderCard}>
        <View style={styles.resultHeaderLeft}>
          <Text style={isMobile ? styles.titleMobile : styles.title}>
            {data.title} {tNow('learn.ketQua')}
          </Text>
          <Text style={styles.subtitle}>
            {tNow('learn.daLam')} {data.attemptedTasks}/{data.totalTasks}{' '}
            {tNow('learn.bai4')}
            {data.status === 'expired' ? tNow('learn.hetGioNopTuDong') : ''}
          </Text>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
          <View style={styles.resultScoreBadge}>
            <Text style={styles.resultScoreNum}>
              {data.overallScore.toFixed(1)}
            </Text>
            <Text style={styles.resultScoreTotal}>/10</Text>
          </View>
          <Tag
            color={data.overallIsPass ? 'success' : 'error'}
            style={{
              fontSize: 14,
              paddingTop: 4,
              paddingBottom: 4,
              paddingLeft: 12,
              paddingRight: 12,
              borderRadius: 16,
              fontWeight: 600,
            }}>
            {data.overallIsPass ? tNow('learn.dat2') : tNow('learn.chuaDat')}
          </Tag>
        </View>
      </View>

      {/* Danh sách từng bài thi trong đề */}
      {data.tasks.map((t, idx) => (
        <View key={t.taskId} style={styles.resultTaskCard}>
          <View style={styles.resultTaskHeader}>
            <Text style={styles.resultTaskTitle}>
              {tNow('learn.bai')} {idx + 1}: {t.title}
            </Text>
            {!t.attempted ? (
              <Tag style={{ borderRadius: 10 }}>{tNow('learn.chuaLam2')}</Tag>
            ) : (
              <View
                style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <Text style={styles.resultTaskScore}>
                  {t.score?.toFixed(1)}
                  {tNow('learn.n10Diem')}
                </Text>
                <Tag
                  color={t.isPass ? 'success' : 'error'}
                  style={{ borderRadius: 10 }}>
                  {t.isPass ? tNow('learn.dat2') : tNow('learn.chuaDat')}
                </Tag>
              </View>
            )}
          </View>

          {t.attempted && t.results.length > 0 && (
            <View style={styles.resultCriteriaList}>
              {t.results.map((item, i) => (
                <ResultItemRow key={item.criteriaId} item={item} index={i} />
              ))}
            </View>
          )}
        </View>
      ))}

      {/* Thảo luận chung cho cả đề thi thử */}
      <View style={styles.discussionBox}>
        <Text style={styles.discussionTitle}>
          {tNow('learn.thaoLuanVeDeThi')}
        </Text>
        <CommentSection postId={data.examId} type="MockExam" inline />
      </View>
    </View>
  );
};

export default MockExamAttemptPage;
