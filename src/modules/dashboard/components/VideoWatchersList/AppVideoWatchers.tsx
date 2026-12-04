// components/AppVideoWatchers.tsx
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Tag, Button, Popconfirm, Spin, Empty, Progress, message } from 'antd';
import {
  CheckCircleFilled,
  ArrowLeftOutlined,
  ArrowRightOutlined,
} from '@components/AppIcon';
import { View, Text } from 'react-native-web';
import { adminQuery } from '~mdAdmin/redux';
import { ReminderHistory } from '~mdAdmin/components';
import { UserAvatar } from '@components';
import styles from './styles';
import { tNow } from '@/i18n';

interface WatcherItem {
  _id: string;
  userId: string;
  username?: string;
  firstName?: string;
  lastName?: string;
  fullName?: string;
  email?: string;
  avatar?: string;
  watchedAt: string;
  duration: number;
  progress: number;
  completed: boolean;
  watchedSeconds?: number;
  lastPosition?: number;
  totalWatchedTime?: number;
  actualWatchedTime?: number;
  subLessonId: string;
}

interface PaginationData {
  items: WatcherItem[];
  totalRecords: number;
  pageNum: number;
  pageSize: number;
  totalPages: number;
  completedCount?: number;
}

interface ApiResponse {
  success?: boolean;
  message?: string;
  data: PaginationData;
  items?: WatcherItem[];
  totalRecords?: number;
  completedCount?: number;
}

interface AppVideoWatchersProps {
  subLessonId: string;
  subLessonTitle: string;
  userId: string;
  // Chỉ admin mở từ trang quản trị mới truyền — có giá trị thì mới hiện nút
  // "Nhắc những người chưa xem" (cần lessonId để gọi đúng API nhắc theo
  // khóa). Không truyền thì ẩn nút, không đổi gì hành vi cũ.
  lessonId?: string;
  onClose?: () => void;
}

// Danh sách "đã xem bài này" — dùng cả cho học viên (nút mắt cạnh mỗi video,
// admin/level<=2 mới thấy nút) lẫn cho trang tổng quan nội dung khóa học của
// admin. Toàn bộ chữ hiển thị PHẢI là tiếng Việt — component này trước đây
// để nguyên tiếng Anh (Viewers/users/You/Completed/No viewers yet...), đã
// dịch lại hết + làm gọn giao diện (card thay vì List thô, bỏ progress bar
// lặp lại 2 lần cho cùng 1 số %).
const AppVideoWatchers: React.FC<AppVideoWatchersProps> = ({
  subLessonId,
  subLessonTitle,
  userId,
  lessonId,
}) => {
  const [remindNotWatched, { isLoading: isReminding }] =
    adminQuery.useRemindNotWatchedVideoMutation();
  const [watchers, setWatchers] = useState<WatcherItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    pageNum: 1,
    pageSize: 10,
    total: 0,
    totalPages: 0,
    completedCount: 0,
  });

  const [loadWatchers] = adminQuery.useLazyGetVideoWatchersQuery();

  const formatSecondsToTime = useCallback((seconds: number): string => {
    if (!seconds || seconds <= 0) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }, []);

  const getActualWatchedTime = useCallback((item: WatcherItem): number => {
    return (
      item.totalWatchedTime ||
      item.watchedSeconds ||
      item.actualWatchedTime ||
      item.lastPosition ||
      0
    );
  }, []);

  const getDisplayName = useCallback((item: WatcherItem): string => {
    if (item.fullName) return item.fullName;
    if (item.username) return item.username;
    if (item.email) return item.email.split('@')[0];
    return tNow('study.nguoiDung', { p0: item.userId?.slice(-6) || '' });
  }, []);

  const formatDate = useCallback((dateString: string): string => {
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return dateString;
      return new Intl.DateTimeFormat('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      }).format(date);
    } catch {
      return dateString;
    }
  }, []);

  const fetchWatchers = useCallback(async () => {
    if (!subLessonId) {
      message.warning(tNow('study.thieuIdVideo'));
      return;
    }

    setLoading(true);
    try {
      const responseData = (await loadWatchers({
        subLessonId,
        pageNum: pagination.pageNum,
        pageSize: pagination.pageSize,
      }).unwrap()) as ApiResponse;

      let items: WatcherItem[] = [];
      let totalRecords = 0;
      let pageNum = pagination.pageNum;
      let pageSize = pagination.pageSize;
      let totalPages = 0;

      if (responseData.data?.items) {
        items = responseData.data.items;
        totalRecords = responseData.data.totalRecords || 0;
        pageNum = responseData.data.pageNum || pageNum;
        pageSize = responseData.data.pageSize || pageSize;
        totalPages = responseData.data.totalPages || 0;
      } else if (responseData.items) {
        items = responseData.items;
        totalRecords = responseData.totalRecords || items.length;
      }

      const validItems = items.filter(
        item => item && item.userId && item.progress != null,
      );
      // Backend trả completedCount trong data nếu có, fallback đếm từ trang hiện tại.
      // Khi phân trang nhiều trang thì completedCount từ server chính xác hơn.
      const serverCompleted =
        responseData.data?.completedCount ?? responseData.completedCount;
      const completedCount =
        serverCompleted != null
          ? serverCompleted
          : validItems.filter(i => i.completed).length;

      setWatchers(validItems);
      setPagination({
        pageNum,
        pageSize,
        total: totalRecords,
        totalPages: totalPages || Math.ceil(totalRecords / pageSize),
        completedCount,
      });
    } catch (error: any) {
      console.error('Fetch error:', error);
      message.error(error?.data?.message || tNow('study.khongTaiDuocDanhSach'));
      setWatchers([]);
    } finally {
      setLoading(false);
    }
  }, [subLessonId, pagination.pageNum, pagination.pageSize, loadWatchers]);

  useEffect(() => {
    if (subLessonId) {
      fetchWatchers();
    }
  }, [subLessonId, pagination.pageNum, fetchWatchers]);

  const handlePrevPage = () => {
    setPagination(prev => ({
      ...prev,
      pageNum: Math.max(1, prev.pageNum - 1),
    }));
  };

  const handleNextPage = () => {
    setPagination(prev => ({
      ...prev,
      pageNum: Math.min(prev.totalPages, prev.pageNum + 1),
    }));
  };

  const getProgressColor = (progress: number) => {
    if (progress >= 90) return '#15803d';
    if (progress >= 50) return '#1d418a';
    return '#b45309';
  };

  const handleRemindNotWatched = async () => {
    if (!lessonId) return;
    try {
      const res = await remindNotWatched({ lessonId, subLessonId }).unwrap();
      if (res.totalEligible === 0) {
        message.info(tNow('study.hienKhongCoAiCan'));
        return;
      }
      message.success(
        tNow('study.daNhacHocVienChua', {
          p0: res.sent,
          p1: res.totalEligible,
          p2: res.failed ? tNow('study.failedN', { p0: res.failed }) : '',
        }),
      );
    } catch (error: any) {
      message.error(error?.data?.message || tNow('study.guiNhacNhoThatBai'));
    }
  };

  return (
    <Spin spinning={loading}>
      {/* Modal bọc ngoài (LessonDetailPage/LessonContentOverview) đã hiện
          tên video ở title của Modal rồi — chỉ hiện số lượng ở đây, tránh
          lặp lại tên video 2 lần. */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{tNow('study.nguoiDaXem')}</Text>
        <View style={styles.headerActions}>
          <Tag color="green" style={styles.countTag}>
            {pagination.completedCount} {tNow('study.daXemXong')}
          </Tag>
          {pagination.total > pagination.completedCount && (
            <Tag color="default" style={styles.countTag}>
              {pagination.total} {tNow('study.daMo')}
            </Tag>
          )}
          {lessonId && (
            <Popconfirm
              title={tNow('study.guiEmailNhacNho')}
              description={tNow('study.seGuiEmailThatToi')}
              okText={tNow('study.gui')}
              cancelText={tNow('study.huy')}
              onConfirm={handleRemindNotWatched}>
              <Button size="small" loading={isReminding}>
                {tNow('study.nhacNguoiChuaXem')}
              </Button>
            </Popconfirm>
          )}
        </View>
      </View>
      {lessonId && (
        <View style={{ marginBottom: 8 }}>
          <ReminderHistory
            lessonId={lessonId}
            type="video"
            targetId={subLessonId}
          />
        </View>
      )}

      {watchers.length === 0 && !loading ? (
        <View style={styles.emptyWrap}>
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description={tNow('study.chuaCoAiXemBai')}
          />
        </View>
      ) : (
        <>
          <View style={styles.list}>
            {watchers.map(item => {
              const actualWatchedTime = getActualWatchedTime(item);
              const watchedTimeStr = formatSecondsToTime(actualWatchedTime);
              const totalTimeStr = formatSecondsToTime(item.duration);
              const displayName = getDisplayName(item);
              const isCurrentUser = item.userId === userId;

              return (
                <View key={item._id} style={styles.card}>
                  <UserAvatar
                    avatar={item.avatar}
                    fullName={displayName}
                    seed={item.userId}
                    style={{
                      ...styles.avatar,
                      ...(isCurrentUser && !item.avatar
                        ? { backgroundColor: '#1d418a' }
                        : undefined),
                    }}
                  />
                  <View style={styles.cardBody}>
                    <View style={styles.nameRow}>
                      <Text style={styles.name} numberOfLines={1}>
                        {displayName}
                      </Text>
                      {isCurrentUser && (
                        <Tag color="blue" style={styles.meRow}>
                          {tNow('study.ban')}
                        </Tag>
                      )}
                      {item.completed && (
                        <Tag
                          color="success"
                          icon={<CheckCircleFilled />}
                          style={styles.doneTag}>
                          {tNow('study.daHoanThanh')}
                        </Tag>
                      )}
                    </View>
                    {item.email && (
                      <Text style={styles.email} numberOfLines={1}>
                        {item.email}
                      </Text>
                    )}
                    <View style={styles.progressRow}>
                      <View style={styles.progressBarWrap}>
                        <Progress
                          percent={item.progress || 0}
                          size="small"
                          showInfo={false}
                          strokeColor={getProgressColor(item.progress)}
                        />
                      </View>
                      <Text style={styles.progressLabel}>
                        {item.progress || 0}%
                      </Text>
                    </View>
                    <View style={styles.metaRow}>
                      <Text style={styles.metaText}>
                        {tNow('study.daXem')} {watchedTimeStr} / {totalTimeStr}
                      </Text>
                      <Text style={styles.metaText}>
                        {formatDate(item.watchedAt)}
                      </Text>
                    </View>
                  </View>
                </View>
              );
            })}
          </View>

          {pagination.totalPages > 1 && (
            <View style={styles.paginationRow}>
              <Button
                icon={<ArrowLeftOutlined />}
                disabled={pagination.pageNum <= 1}
                onClick={handlePrevPage}
                size="small"
              />
              <Text style={styles.pageText}>
                Trang {pagination.pageNum}/{pagination.totalPages}
              </Text>
              <Button
                icon={<ArrowRightOutlined />}
                disabled={pagination.pageNum >= pagination.totalPages}
                onClick={handleNextPage}
                size="small"
              />
            </View>
          )}
        </>
      )}
    </Spin>
  );
};

export default AppVideoWatchers;
