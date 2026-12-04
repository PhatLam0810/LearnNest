'use client';
import { asButton } from '@/utils/asButton';
import React, { useEffect, useState } from 'react';
import { Image, Modal, ScrollView, Text, View } from 'react-native-web';
import { Modal as AntdModal } from 'antd';
import {
  CloseOutlined,
  FilePdfOutlined,
  FileTextOutlined,
  PictureOutlined,
  PlayCircleOutlined,
} from '@components/AppIcon';
import styles from './styles';
import AppButton from '@components/AppButton';
import { useAppPagination } from '@hooks';
import { messageApi } from '@hooks';
import dynamic from 'next/dynamic';
import { Library } from '~mdDashboard/types';
import LibraryDetailItem from '~mdDashboard/components/LibraryDetailItem';
import BookmarkButton from '@components/BookmarkButton';
import { dashboardQuery } from '~mdDashboard/redux';
import { useAppSelector } from '@redux';
import { useResponsive } from '@/styles/responsive';
import { useSearchContext } from '@components/SearchContext';
import { tNow } from '@/i18n';

// react-player và PdfLessonViewer (react-pdf) chỉ cần khi modal xem trước mở
// đúng loại Video/PDF - tách khỏi bundle chính của trang danh sách.
const ReactPlayer = dynamic(() => import('react-player'), { ssr: false });
const PdfLessonViewer = dynamic(
  () => import('~mdDashboard/components/PdfLessonViewer'),
  { ssr: false },
);

// Nhãn + icon theo loại nội dung — dùng cho header modal xem trước lẫn cột
// "Loại" trên bảng danh sách.
const TYPE_META: Record<string, { label: string; icon: React.ReactNode }> = {
  Video: { label: 'Video', icon: <PlayCircleOutlined /> },
  Youtube: { label: 'Video', icon: <PlayCircleOutlined /> },
  PDF: {
    get label() {
      return tNow('page.taiLieuPdf');
    },
    icon: <FilePdfOutlined />,
  },
  Text: {
    get label() {
      return tNow('page.baiTapOnTap');
    },
    icon: <FileTextOutlined />,
  },
  Image: {
    get label() {
      return tNow('page.hinhAnh');
    },
    icon: <PictureOutlined />,
  },
};

// Các pill lọc theo loại nội dung thật (Library.type) — không dùng
// LibraryType (bảng riêng, hiện chưa có dữ liệu seed nào trong DB).
const TYPE_FILTERS: { key: string; label: string; filter?: any }[] = [
  {
    key: 'all',
    get label() {
      return tNow('page.tatCa');
    },
  },
  { key: 'pdf', label: 'PDF', filter: { type: 'PDF' } },
  {
    key: 'exercise',
    get label() {
      return tNow('page.baiTap');
    },
    filter: { type: 'Text' },
  },
  {
    key: 'recorded',
    get label() {
      return tNow('page.ghiHinhLopHoc');
    },
    filter: { type: { $in: ['Video', 'Youtube'] } },
  },
];

const formatDate = (dateString?: string) => {
  if (!dateString) return '—';
  return new Date(dateString).toLocaleDateString('vi-VN');
};

const sx = {
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
  } as const,
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    backgroundColor: '#fff',
    gap: 12,
  } as const,
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    minWidth: 0,
  } as const,
  headerIcon: {
    fontSize: 18,
    color: 'var(--color-vhu-primary)',
    display: 'flex',
  } as const,
  headerTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
    flexShrink: 1,
  } as const,
  badge: {
    fontSize: 12,
    color: 'var(--color-vhu-primary)',
    backgroundColor: '#eff6ff',
    borderRadius: 999,
    paddingTop: 2,
    paddingRight: 10,
    paddingBottom: 2,
    paddingLeft: 10,
    whiteSpace: 'nowrap',
  } as const,
  closeBtn: {
    width: 32,
    height: 32,
    minWidth: 32,
    padding: 0,
    borderRadius: 8,
    borderWidth: 0,
    background: '#f3f4f6',
    color: '#374151',
    fontSize: 14,
  } as const,
  body: {
    flex: 1,
    width: '100%',
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  } as const,
};

const LibraryList = () => {
  const { listItem, fetchData, changeParams, currentData } =
    useAppPagination<Library>({
      apiUrl: '/library/getAllLibrary',
    });

  const { isMobile, isTablet } = useResponsive();
  const { keyword, sortBy } = useSearchContext();
  const [activeType, setActiveType] = useState('all');
  const [selectedItem, setSelectedItem] = useState<Library>();
  const [open, setOpen] = useState(false);
  const [quizResult, setQuizResult] = useState<any>(null);
  const userProfile = useAppSelector(
    (s: any) => s.authReducer?.tokenInfo?.userProfile,
  );
  const [submitResultTest] = dashboardQuery.useSubmitResultTestMutation();
  const { data: bookmarkedLibIds } =
    dashboardQuery.useGetBookmarkIdsQuery('library');
  // getAllLibrary (danh sách) cố tình bỏ questionList để bảng nhẹ hơn - bài
  // trắc nghiệm (type Text) phải gọi riêng lấy đủ câu hỏi khi mở xem trước,
  // nếu không form làm bài luôn trống dù DB có câu hỏi thật.
  const { data: libraryDetail } = dashboardQuery.useGetLibraryDetailQuery(
    selectedItem?._id || '',
    { skip: !open || !selectedItem?._id || selectedItem?.type !== 'Text' },
  );
  const activeItem =
    libraryDetail && libraryDetail._id === selectedItem?._id
      ? libraryDetail
      : selectedItem;

  useEffect(() => {
    const filter = TYPE_FILTERS.find(t => t.key === activeType)?.filter;
    changeParams({ search: keyword, sortBy, filter });
  }, [keyword, sortBy, activeType]);

  const openItem = (item: Library) => {
    setSelectedItem(item);
    setQuizResult(null);
    setOpen(true);
  };

  const closeModal = () => {
    setOpen(false);
    setQuizResult(null);
  };

  const handleQuizSubmit = async (selectedAnswers: Record<string, string>) => {
    if (!selectedItem) return;
    try {
      const res: any = await submitResultTest({
        userId: userProfile?._id,
        libraryId: selectedItem._id,
        name: selectedItem.title,
        userName: userProfile?.fullName,
        selectedAnswers,
      }).unwrap();
      // Bug thật đã gặp: trước đây chỉ set quizResult (mở modal kết quả) mà
      // KHÔNG đóng modal xem nội dung (open vẫn true) - modal làm bài vẫn
      // che nguyên màn hình phía sau, nhìn như bấm "Nộp bài" không có phản
      // ứng gì. Đóng modal làm bài lại, modal kết quả (điều khiển riêng bởi
      // quizResult, không phụ thuộc `open`) vẫn hiện đè lên bình thường.
      setOpen(false);
      setQuizResult(res);
    } catch {
      messageApi.error(tNow('page.nopBaiThatBaiVui'));
    }
  };

  const renderModalContent = () => {
    if (!selectedItem) return null;

    switch (selectedItem.type) {
      case 'Youtube':
      case 'Video':
        return (
          <ReactPlayer
            url={selectedItem?.url}
            controls
            playing={open}
            width="100%"
            height="100%"
            style={{ maxWidth: '100%', maxHeight: '100%' }}
          />
        );
      case 'PDF':
        return <PdfLessonViewer data={selectedItem} />;
      case 'Text':
        return (
          <View style={{ width: '100%', height: '100%', overflow: 'auto' }}>
            <LibraryDetailItem
              key={selectedItem._id}
              data={selectedItem}
              dataQuestion={activeItem?.questionList}
              onClickSubmit={handleQuizSubmit}
            />
          </View>
        );
      case 'Image':
        return (
          <Image
            source={selectedItem.url}
            accessibilityLabel={selectedItem.title || 'Library image preview'}
            style={{ width: '100%', height: '100%' }}
            resizeMode="contain"
          />
        );
      default:
        return (
          <View
            style={{
              flex: 1,
              alignItems: 'center',
              justifyContent: 'center',
              padding: 24,
            }}>
            <Text style={{ color: '#6b7280' }}>
              {tNow('page.loaiNoiDungNayChua')}
            </Text>
          </View>
        );
    }
  };

  const meta = selectedItem ? TYPE_META[selectedItem.type] : undefined;
  const hasMore = !!currentData && currentData.pageNum < currentData.totalPages;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.pageTitle}>{tNow('page.thuVien')}</Text>
        <Text style={styles.pageSubtitle}>
          {currentData?.totalRecords ?? listItem.length} {tNow('page.taiLieu')}
        </Text>
      </View>

      <View style={styles.filterRow}>
        {TYPE_FILTERS.map(f => (
          <View
            key={f.key}
            {...asButton(() => setActiveType(f.key), f.label)}
            style={
              activeType === f.key ? styles.filterPillActive : styles.filterPill
            }>
            <Text
              style={
                activeType === f.key
                  ? styles.filterPillTextActive
                  : styles.filterPillText
              }>
              {f.label}
            </Text>
          </View>
        ))}
      </View>

      <View style={styles.table}>
        {!isMobile && (
          <View style={styles.tableHeaderRow}>
            <Text style={[styles.tableHeaderCell, styles.colDoc]}>
              {tNow('page.taiLieu2')}
            </Text>
            <Text style={[styles.tableHeaderCell, styles.colType]}>
              {tNow('page.loai')}
            </Text>
            <Text style={[styles.tableHeaderCell, styles.colDate]}>
              {tNow('page.capNhat')}
            </Text>
          </View>
        )}
        {listItem.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyTitle}>
              {tNow('page.chuaCoTaiLieuNao')}
            </Text>
            <Text style={styles.emptyDesc}>
              {activeType
                ? tNow('page.khongTimThayTaiLieu')
                : tNow('page.thuVienHienChuaCo')}
            </Text>
            {activeType ? (
              <AppButton
                onClick={() => setActiveType('')}
                style={{ width: 'auto' }}>
                {tNow('page.xemTatCaTaiLieu')}
              </AppButton>
            ) : null}
          </View>
        ) : (
          <ScrollView>
            {listItem.map(item => {
              const itemMeta = TYPE_META[item.type];
              return (
                <View
                  key={item._id}
                  onClick={() => openItem(item)}
                  style={styles.tableRow}>
                  {/* Chỉ ô tên là nút focus được: cả hàng còn chứa nút dấu trang nên
                      không thể là role=button (nested-interactive). */}
                  <View
                    style={[styles.tableCell, styles.colDoc]}
                    {...asButton(() => openItem(item), item.title)}>
                    <span style={styles.rowIcon}>{itemMeta?.icon}</span>
                    <Text style={styles.rowTitle} numberOfLines={1}>
                      {item.title}
                    </Text>
                  </View>
                  {!isMobile && (
                    <View style={[styles.tableCell, styles.colType]}>
                      <Text style={styles.typeBadge}>
                        {itemMeta?.label || item.type}
                      </Text>
                    </View>
                  )}
                  <View style={[styles.tableCell, styles.colDate]}>
                    <Text style={styles.rowDate}>
                      {formatDate(item.updatedAt)}
                    </Text>
                  </View>
                  <View
                    style={styles.tableCell}
                    onClick={(e: any) => e.stopPropagation()}>
                    <BookmarkButton
                      itemType="library"
                      itemId={item._id}
                      bookmarked={(bookmarkedLibIds || []).includes(item._id)}
                    />
                  </View>
                </View>
              );
            })}
            {hasMore && (
              <View style={styles.loadMoreWrap}>
                <AppButton
                  style={{ width: 'auto' }}
                  onClick={() => fetchData()}>
                  {tNow('page.xemThem')}
                </AppButton>
              </View>
            )}
          </ScrollView>
        )}
      </View>

      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={closeModal}>
        <View
          style={{ ...sx.overlay, padding: isMobile ? 8 : 16 }}
          aria-label="Library detail modal"
          onClick={closeModal}>
          <View
            style={{
              width: isMobile ? '100%' : isTablet ? '96%' : '94%',
              height: isMobile ? '90%' : '95%',
              maxWidth: 1500,
              maxHeight: '97vh',
              backgroundColor: '#fff',
              borderRadius: isMobile ? 10 : 16,
              overflow: 'hidden',
              boxShadow: '0 24px 70px rgba(0,0,0,0.35)',
            }}
            onClick={(e: any) => e.stopPropagation()}>
            <View style={sx.header}>
              <View style={sx.headerLeft}>
                <span style={sx.headerIcon}>{meta?.icon}</span>
                <Text numberOfLines={1} style={sx.headerTitle}>
                  {selectedItem?.title || tNow('page.noiDung')}
                </Text>
                {meta ? <span style={sx.badge}>{meta.label}</span> : null}
              </View>
              <AppButton
                shape="circle"
                icon={<CloseOutlined />}
                onClick={closeModal}
                aria-label={tNow('page.dong')}
                style={sx.closeBtn}
              />
            </View>

            <View style={sx.body}>{renderModalContent()}</View>
          </View>
        </View>
      </Modal>

      <AntdModal
        open={!!quizResult}
        centered
        onCancel={() => setQuizResult(null)}
        title={
          quizResult?.isPass
            ? tNow('page.hoanThanhBaiTap')
            : tNow('page.chuaDatThuLaiNhe')
        }
        footer={[
          <AppButton
            key="close"
            style={{
              width: 'auto',
              backgroundColor: 'var(--color-vhu-primary)',
              borderColor: 'var(--color-vhu-primary)',
              color: '#fff',
            }}
            onClick={() => setQuizResult(null)}>
            {tNow('page.dong')}
          </AppButton>,
        ]}>
        {quizResult ? (
          <View style={{ gap: 8 }}>
            <Text>
              {tNow('page.dung')} <b>{quizResult.correctCount}</b>/
              {quizResult.totalQuestions} {tNow('page.cau')}
            </Text>
            <Text>
              {tNow('page.diem')} <b>{quizResult.score}</b>
            </Text>
            {quizResult.feedback ? (
              <Text style={{ color: '#6b7280', whiteSpace: 'pre-wrap' }}>
                {quizResult.feedback}
              </Text>
            ) : null}
          </View>
        ) : null}
      </AntdModal>
    </View>
  );
};

export default LibraryList;
