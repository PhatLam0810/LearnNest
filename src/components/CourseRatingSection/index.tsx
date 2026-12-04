'use client';
import { asButton } from '@/utils/asButton';
import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native-web';
import { StarFilled, StarOutlined } from '@components/AppIcon';
import AppButton from '@components/AppButton';
import { AppInput, UserAvatar } from '@components';
import { messageApi } from '@hooks';
import { dashboardQuery } from '~mdDashboard/redux';
import { CourseRatingUser } from '~mdDashboard/redux/RTKQuery/types';
import styles from './styles';
import { tNow } from '@/i18n';

interface CourseRatingSectionProps {
  lessonId?: string;
}

const STAR_LEVELS = [5, 4, 3, 2, 1] as const;

// Khung đánh giá khóa học đầy đủ (điểm trung bình + % theo từng mức sao +
// form gửi đánh giá + danh sách nhận xét) — đặt trên trang tổng quan khóa
// học (LessonDetailPage), theo đúng vị trí trong design. Thay cho popover
// nhỏ trước đây gắn ở trang xem video (ModuleDetailPage) - 1 khóa chỉ có 1
// khung đánh giá, tránh trùng lặp.
const CourseRatingSection: React.FC<CourseRatingSectionProps> = ({
  lessonId,
}) => {
  const [stars, setStars] = useState(0);
  const [hoverStars, setHoverStars] = useState(0);
  const [comment, setComment] = useState('');

  const { data } = dashboardQuery.useGetCourseRatingQuery(lessonId || '', {
    skip: !lessonId,
  });
  const [submitRating, { isLoading: submitting }] =
    dashboardQuery.useSubmitCourseRatingMutation();
  const [
    fetchRatings,
    { data: ratingsData, isLoading: loadingRatings, isError: ratingsError },
  ] = dashboardQuery.useGetCourseRatingsMutation();

  useEffect(() => {
    if (lessonId) {
      fetchRatings({ lessonId, pageNum: 1, pageSize: 10 });
    }
  }, [lessonId]);

  useEffect(() => {
    setStars(data?.myRating?.stars || 0);
    setComment(data?.myRating?.comment || '');
  }, [data?.myRating]);

  if (!lessonId) return null;

  const averageRating = data?.averageRating || 0;
  const ratingCount = data?.ratingCount || 0;
  const breakdown = data?.breakdown;

  const handleSubmit = async () => {
    if (!stars) {
      messageApi.error(tNow('comp.vuiLongChonSoSao'));
      return;
    }
    try {
      await submitRating({
        lessonId,
        stars,
        comment: comment.trim() || undefined,
      }).unwrap();
      messageApi.success(tNow('comp.camOnBanDaDanh'));
      // getCourseRating đã providesTags/invalidatesTags CourseRating - không
      // cần tự refetch(), chỉ getCourseRatings (mutation, danh sách phân
      // trang) mới cần tự gọi lại vì mutation không nằm trong cơ chế tag.
      fetchRatings({ lessonId, pageNum: 1, pageSize: 10 });
    } catch (e: any) {
      messageApi.error(e?.data?.message || tNow('comp.khongGuiDuocDanhGia'));
    }
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.formCard}>
        <Text style={styles.formTitle}>
          {data?.myRating
            ? tNow('comp.suaDanhGiaCuaBan')
            : tNow('comp.danhGiaCuaBan')}
        </Text>
        <Text style={styles.formHint}>{tNow('comp.chonSoSaoRoiViet')}</Text>
        <View
          style={styles.starsRow}
          {...({
            role: 'radiogroup',
            'aria-label': tNow('comp.chonSoSao'),
          } as object)}>
          {[1, 2, 3, 4, 5].map(n => (
            <Text
              key={n}
              style={styles.starPick}
              {...asButton(() => setStars(n), `${n} sao`)}
              {...({ role: 'radio', 'aria-checked': stars === n } as object)}
              onFocus={() => setHoverStars(n)}
              onBlur={() => setHoverStars(0)}
              onMouseEnter={() => setHoverStars(n)}
              onMouseLeave={() => setHoverStars(0)}
              onPress={() => setStars(n)}>
              {(hoverStars || stars) >= n ? (
                <StarFilled style={styles.starFilledIconLarge} />
              ) : (
                <StarOutlined style={styles.starOutlineIconLarge} />
              )}
            </Text>
          ))}
        </View>
        <AppInput
          type="TextArea"
          autoSize={{ minRows: 3, maxRows: 5 }}
          placeholder={tNow('comp.khoaHocGiupBanDuoc')}
          value={comment}
          onChange={e => setComment(e.target.value)}
        />
        <AppButton
          type="primary"
          style={styles.submitButton}
          loading={submitting}
          onClick={handleSubmit}>
          {tNow('comp.guiDanhGia')}
        </AppButton>
      </View>

      <View style={styles.summaryCard}>
        <View style={styles.summaryHeaderRow}>
          <Text style={styles.title}>{tNow('comp.danhGiaKhoaHoc')}</Text>
          {ratingCount > 0 && (
            <Text style={styles.countLabel}>
              {ratingCount} {tNow('comp.danhGia')}
            </Text>
          )}
        </View>

        <View style={styles.summaryRow}>
          <View style={styles.averageBlock}>
            <Text style={styles.averageNumber}>{averageRating.toFixed(1)}</Text>
            <View style={styles.averageStarsRow}>
              {[1, 2, 3, 4, 5].map(n =>
                n <= Math.round(averageRating) ? (
                  <StarFilled key={n} style={styles.starFilledIcon} />
                ) : (
                  <StarOutlined key={n} style={styles.starOutlineIcon} />
                ),
              )}
            </View>
            <Text style={styles.countLabel}>
              {ratingCount} {tNow('comp.danhGia')}
            </Text>
          </View>

          {ratingCount > 0 && breakdown && (
            <View style={styles.breakdownBlock}>
              {STAR_LEVELS.map(level => {
                const count = breakdown[String(level) as '5'] || 0;
                const pct = ratingCount > 0 ? (count / ratingCount) * 100 : 0;
                return (
                  <View key={level} style={styles.breakdownRow}>
                    <Text style={styles.breakdownLabel}>{level} ★</Text>
                    <View style={styles.breakdownTrack}>
                      <View
                        style={{
                          ...styles.breakdownFill,
                          width: `${pct}%`,
                        }}
                      />
                    </View>
                    <Text style={styles.breakdownPct}>{Math.round(pct)}%</Text>
                  </View>
                );
              })}
            </View>
          )}
        </View>
      </View>

      {ratingsError && (
        <View style={{ ...styles.stateBox, ...styles.errorBox }}>
          <Text style={styles.errorText}>
            {tNow('comp.khongTaiDuocDanhSach')}
          </Text>
          <AppButton
            style={{ width: 'auto', height: 40 }}
            onClick={() =>
              fetchRatings({ lessonId, pageNum: 1, pageSize: 10 })
            }>
            {tNow('comp.thuLai')}
          </AppButton>
        </View>
      )}
      {!loadingRatings &&
        !ratingsError &&
        (ratingsData?.items?.length ?? 0) === 0 && (
          <View style={styles.stateBox}>
            <Text style={styles.emptyText}>
              {tNow('comp.chuaCoNhanXetNao')}
            </Text>
          </View>
        )}
      {!loadingRatings && (ratingsData?.items?.length ?? 0) > 0 && (
        <View style={styles.reviewList}>
          {ratingsData?.items.map(review => {
            const user =
              typeof review.userId === 'object'
                ? (review.userId as CourseRatingUser)
                : undefined;
            return (
              <View key={review._id} style={styles.reviewCard}>
                <View style={styles.reviewHeader}>
                  <UserAvatar
                    avatar={user?.avatar}
                    fullName={user?.fullName}
                    seed={user?._id}
                    size={40}
                  />
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={styles.reviewName} numberOfLines={1}>
                      {user?.fullName || tNow('comp.hocVien')}
                    </Text>
                    <View style={styles.reviewStarsRow}>
                      {[1, 2, 3, 4, 5].map(n =>
                        n <= review.stars ? (
                          <StarFilled key={n} style={styles.reviewStarIcon} />
                        ) : (
                          <StarOutlined
                            key={n}
                            style={styles.reviewStarOutlineIcon}
                          />
                        ),
                      )}
                    </View>
                  </View>
                  <Text style={styles.reviewDate}>
                    {new Date(review.createdAt).toLocaleDateString('vi-VN')}
                  </Text>
                </View>
                {review.comment && (
                  <Text style={styles.reviewComment}>{review.comment}</Text>
                )}
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
};

export default CourseRatingSection;
