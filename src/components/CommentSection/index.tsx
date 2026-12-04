'use client';
import React, { useEffect, useRef, useState } from 'react';
import { Button, Drawer, Image as AntImage, Input, Popover, Radio } from 'antd';
import {
  CloseOutlined,
  DeleteOutlined,
  EditOutlined,
  LikeFilled,
  LikeOutlined,
  LoadingOutlined,
  MessageOutlined,
  MoreOutlined,
  PictureOutlined,
  SendOutlined,
} from '@components/AppIcon';
import { Text, View } from 'react-native-web';
import dayjs from 'dayjs';
import { messageApi } from '@hooks';
import { useAppSelector } from '@redux';
import { useSocket } from '@hooks/useSocket';
import { AppInput } from '@components';
import UserAvatar from '@components/UserAvatar';
import { dashboardQuery } from '~mdDashboard/redux';
import type {
  CommentItem,
  CommentListResponse,
} from '~mdDashboard/redux/RTKQuery/types';
import styles from './styles';
import { tNow } from '@/i18n';

const REPLIES_PREVIEW_COUNT = 4;
const MAX_COMMENT_IMAGES = 3;

type PendingImage = { url: string; name: string };

const REPORT_REASONS: { value: string; label: string }[] = [
  {
    value: 'spam',
    get label() {
      return tNow('comp.spamQuangCao');
    },
  },
  {
    value: 'inappropriate',
    get label() {
      return tNow('comp.ngonTuKhongPhuHop');
    },
  },
  {
    value: 'misinformation',
    get label() {
      return tNow('comp.noiDungSaiLech');
    },
  },
  {
    value: 'other',
    get label() {
      return tNow('comp.khac');
    },
  },
];

interface CommentSectionProps {
  postId: string;
  type: string;
  // true = mount thẳng nội dung bình luận vào chỗ gọi (dùng cho tab "Thảo
  // luận" trên ModuleDetailPage) - không có nút nổi/Drawer, luôn "mở".
  // false/undefined (mặc định) = giữ nguyên hành vi cũ: nút "Hỏi đáp" +
  // Drawer trượt từ phải.
  inline?: boolean;
  // Báo số bình luận (gồm cả trả lời) mỗi khi đổi - để nơi gọi hiện trên nhãn
  // tab "Thảo luận (n)". Tùy chọn, nơi dùng khác không cần truyền.
  onCountChange?: (count: number) => void;
}

const displayName = (u: CommentItem['user'] | undefined, myId?: string) =>
  u?._id === myId ? tNow('comp.ban') : (u?.fullName ?? '').trim();

const isTeacher = (u?: CommentItem['user']) => (u?.role?.level ?? 99) <= 2;

const CommentSection: React.FC<CommentSectionProps> = ({
  postId,
  type,
  inline,
  onCountChange,
}) => {
  const socket = useSocket();
  const userProfile = useAppSelector(
    state => state.authReducer.tokenInfo?.userProfile,
  );
  const isAdmin = (userProfile as any)?.role?.level <= 2;

  const [open, setOpen] = useState(false);
  // Tải qua RTK Query (2 nơi cùng postId dùng chung 1 request); currentData
  // là undefined khi đổi postId nên không dính dữ liệu bài cũ. Luôn tải lại
  // khi mount vì cache có thể bỏ lỡ bình luận realtime lúc chưa join phòng.
  const { currentData, isFetching: loading } =
    dashboardQuery.useGetCommentsQuery(postId, {
      skip: !postId,
      refetchOnMountOrArgChange: true,
    });
  // Danh sách hiển thị = bản sao cục bộ của dữ liệu tải về, để socket/like/
  // xóa/sửa cập nhật ngay không cần refetch.
  const [comments, setComments] = useState<CommentItem[]>([]);
  // Số bình luận có trên server nhưng chưa tải (API chỉ trả tối đa pageSize).
  const [unloadedCount, setUnloadedCount] = useState(0);
  const [syncedData, setSyncedData] = useState<CommentListResponse>();
  // Đồng bộ ngay trong lúc render (không qua effect) để không lóe khung
  // "chưa có bình luận" 1 nhịp sau khi dữ liệu về.
  if (currentData !== syncedData) {
    setSyncedData(currentData);
    setComments(currentData?.items ?? []);
    setUnloadedCount(
      Math.max(
        0,
        (currentData?.totalRecords ?? 0) - (currentData?.items.length ?? 0),
      ),
    );
  }
  const [text, setText] = useState('');
  const [replyTo, setReplyTo] = useState<CommentItem | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');
  const [pendingImages, setPendingImages] = useState<PendingImage[]>([]);
  const [uploadingImages, setUploadingImages] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [expandedReplies, setExpandedReplies] = useState<Set<string>>(
    new Set(),
  );
  const [reportTarget, setReportTarget] = useState<string | null>(null);
  const [reportReason, setReportReason] = useState('spam');
  const [reportNote, setReportNote] = useState('');
  const [submittingReport, setSubmittingReport] = useState(false);

  const [uploadCommentImage] = dashboardQuery.useUploadCommentImageMutation();
  const [deleteCommentMutation] = dashboardQuery.useDeleteCommentMutation();
  const [toggleCommentLikeMutation] =
    dashboardQuery.useToggleCommentLikeMutation();
  const [reportCommentMutation] = dashboardQuery.useReportCommentMutation();

  useEffect(() => {
    if (!postId) return;
    socket.emit('joinPost', postId);
    const onReceive = (c: CommentItem) => {
      if (c.postId !== postId) return;
      setComments(prev => [...prev, c]);
    };
    const onUpdate = (c: CommentItem) => {
      if (c.postId !== postId) return;
      setComments(prev => prev.map(item => (item._id === c._id ? c : item)));
    };
    const onDelete = (ids: string | string[]) => {
      const idSet = new Set(Array.isArray(ids) ? ids : [ids]);
      setComments(prev => prev.filter(item => !idSet.has(item._id)));
    };
    const onLiked = (payload: { id: string; likes: string[] }) => {
      setComments(prev =>
        prev.map(item =>
          item._id === payload.id ? { ...item, likes: payload.likes } : item,
        ),
      );
    };
    socket.on('ReceiveComment', onReceive);
    socket.on('CommentUpdated', onUpdate);
    socket.on('CommentDeleted', onDelete);
    socket.on('CommentLiked', onLiked);
    return () => {
      socket.off('ReceiveComment', onReceive);
      socket.off('CommentUpdated', onUpdate);
      socket.off('CommentDeleted', onDelete);
      socket.off('CommentLiked', onLiked);
    };
  }, [postId, socket]);

  useEffect(() => {
    onCountChange?.(comments.length + unloadedCount);
  }, [comments.length, unloadedCount, onCountChange]);

  const handleSend = () => {
    if (!text.trim()) return;
    socket.emit('sendcomment', {
      postId,
      type,
      commentText: text.trim(),
      parentCommentId: replyTo?._id,
      images: pendingImages.map(img => img.url),
    });
    setText('');
    setReplyTo(null);
    setPendingImages([]);
    messageApi.success(tNow('comp.daGuiBinhLuan'));
  };

  // Bấm icon ảnh -> mở thẳng hộp thoại chọn file hệ điều hành (input file ẩn),
  // không qua bước "hiện component upload rồi bấm lại" như trước - thừa thao
  // tác. Chọn xong tự upload lên /upload luôn, không cần bấm gì thêm.
  const handlePickImages = () => {
    if (uploadingImages || pendingImages.length >= MAX_COMMENT_IMAGES) return;
    fileInputRef.current?.click();
  };

  const handleFilesSelected = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const files = Array.from(e.target.files || []);
    e.target.value = ''; // cho phép chọn lại đúng file đó lần sau vẫn bắn change
    const room = MAX_COMMENT_IMAGES - pendingImages.length;
    const toUpload = files.slice(0, room);
    if (!toUpload.length) return;
    setUploadingImages(true);
    try {
      const uploaded = await Promise.all(
        toUpload.map(async file => {
          const formData = new FormData();
          formData.append('file', file);
          const url = await uploadCommentImage(formData).unwrap();
          return { url, name: file.name };
        }),
      );
      setPendingImages(prev => [...prev, ...uploaded.filter(img => img.url)]);
    } catch (e: any) {
      messageApi.error(e?.data?.message || tNow('comp.khongTaiDuocAnhLen'));
    } finally {
      setUploadingImages(false);
    }
  };

  const handleRemovePendingImage = (url: string) => {
    setPendingImages(prev => prev.filter(img => img.url !== url));
  };

  const handleSaveEdit = (id: string) => {
    if (!editingText.trim()) return;
    socket.emit('updateComment', {
      id,
      postId,
      commentText: editingText.trim(),
    });
    setEditingId(null);
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await deleteCommentMutation(id).unwrap();
      // Xóa 1 comment gốc kéo theo xóa luôn reply của nó ở BE - deletedIds có
      // thể nhiều hơn 1 id, phải dọn hết để không còn reply "mồ côi" (vẫn
      // đếm vào tổng nhưng không render được do cha đã mất).
      const deletedIds: string[] = res?.deletedIds || [id];
      setComments(prev => prev.filter(item => !deletedIds.includes(item._id)));
      socket.emit('notifyDeleted', { ids: deletedIds, postId });
    } catch (e: any) {
      messageApi.error(e?.data?.message || tNow('comp.khongXoaDuocBinhLuan'));
    }
  };

  const handleToggleLike = async (id: string) => {
    try {
      const res = await toggleCommentLikeMutation(id).unwrap();
      const likes: string[] = res?.likes || [];
      setComments(prev =>
        prev.map(item => (item._id === id ? { ...item, likes } : item)),
      );
      socket.emit('notifyLiked', { id, postId, likes });
    } catch (e: any) {
      messageApi.error(e?.data?.message || tNow('comp.khongThucHienDuoc'));
    }
  };

  const openReport = (id: string) => {
    setReportTarget(id);
    setReportReason('spam');
    setReportNote('');
  };

  const submitReport = async () => {
    if (!reportTarget) return;
    if (reportReason === 'other' && !reportNote.trim()) {
      messageApi.error(tNow('comp.vuiLongMoTaLy'));
      return;
    }
    setSubmittingReport(true);
    try {
      await reportCommentMutation({
        commentId: reportTarget,
        reason: reportReason,
        note: reportNote.trim() || undefined,
      }).unwrap();
      messageApi.success(tNow('comp.daGuiBaoCaoCam'));
      setReportTarget(null);
    } catch (e: any) {
      messageApi.error(e?.data?.message || tNow('comp.khongGuiDuocBaoCao'));
    } finally {
      setSubmittingReport(false);
    }
  };

  const topLevel = comments.filter(c => !c.parentCommentId);
  const repliesOf = (id: string) =>
    comments.filter(c => c.parentCommentId === id);

  const renderReportPanel = () => (
    <View style={styles.reportPanel}>
      <Radio.Group
        value={reportReason}
        onChange={e => setReportReason(e.target.value)}>
        <View style={{ gap: 4 }}>
          {REPORT_REASONS.map(r => (
            <Radio key={r.value} value={r.value} style={styles.reportOption}>
              {r.label}
            </Radio>
          ))}
        </View>
      </Radio.Group>
      {reportReason === 'other' && (
        <Input.TextArea
          rows={2}
          style={styles.lexendFont}
          placeholder={tNow('comp.moTaLyDo')}
          value={reportNote}
          onChange={e => setReportNote(e.target.value)}
        />
      )}
      <View style={styles.reportActions}>
        <Button size="small" onClick={() => setReportTarget(null)}>
          {tNow('comp.huy')}
        </Button>
        <Button
          size="small"
          type="primary"
          danger
          loading={submittingReport}
          onClick={submitReport}>
          {tNow('comp.guiBaoCao')}
        </Button>
      </View>
    </View>
  );

  const renderComment = (c: CommentItem, isReply = false) => {
    const canEdit = c.user?._id === userProfile?._id;
    const canDelete = canEdit || isAdmin;
    const likes = c.likes || [];
    const isLiked = !!userProfile?._id && likes.includes(userProfile._id);
    const allReplies = !isReply ? repliesOf(c._id) : [];
    const isExpanded = expandedReplies.has(c._id);
    const visibleReplies = isExpanded
      ? allReplies
      : allReplies.slice(0, REPLIES_PREVIEW_COUNT);
    const hiddenCount = allReplies.length - visibleReplies.length;

    const teacher = isTeacher(c.user);
    const rowStyle = isReply
      ? teacher
        ? [styles.replyRow, styles.teacherReplyRow]
        : styles.replyRow
      : styles.commentRow;

    return (
      <View key={c._id} style={rowStyle}>
        <UserAvatar
          size={32}
          avatar={c.user?.avatar}
          fullName={c.user?.fullName}
          seed={c.user?._id}
          style={
            teacher && !c.user?.avatar
              ? { backgroundColor: '#f0c356', fontSize: 12 }
              : { fontSize: 12 }
          }
        />
        <View style={styles.commentBody}>
          <View style={styles.commentHeaderRow}>
            <View style={styles.commentAuthorRow}>
              <Text
                style={[
                  styles.commentAuthor,
                  canEdit && styles.commentAuthorOwn,
                ]}>
                {displayName(c.user, userProfile?._id)}
              </Text>
              {teacher && (
                <Text style={styles.teacherBadge}>
                  {tNow('comp.giangVien')}
                </Text>
              )}
            </View>
            {!canEdit && (
              <Popover
                trigger={['hover', 'click']}
                open={reportTarget === c._id}
                onOpenChange={o =>
                  o ? openReport(c._id) : setReportTarget(null)
                }
                content={renderReportPanel()}
                placement="bottomRight">
                <Text style={styles.moreBtn}>
                  <MoreOutlined />
                </Text>
              </Popover>
            )}
          </View>
          {editingId === c._id ? (
            <View style={styles.editRow}>
              <Input
                size="small"
                style={styles.lexendFont}
                value={editingText}
                onChange={e => setEditingText(e.target.value)}
                onPressEnter={() => handleSaveEdit(c._id)}
              />
              <Button
                size="small"
                type="link"
                onClick={() => handleSaveEdit(c._id)}>
                {tNow('comp.luu')}
              </Button>
              <Button
                size="small"
                type="link"
                onClick={() => setEditingId(null)}>
                {tNow('comp.huy')}
              </Button>
            </View>
          ) : (
            <>
              <Text style={styles.commentText}>{c.commentText}</Text>
              {!!c.images?.length && (
                <View style={styles.commentImagesRow}>
                  <AntImage.PreviewGroup>
                    {c.images.map((url, idx) => (
                      <AntImage
                        key={idx}
                        src={url}
                        width={72}
                        height={72}
                        style={{ objectFit: 'cover', borderRadius: 8 }}
                      />
                    ))}
                  </AntImage.PreviewGroup>
                </View>
              )}
            </>
          )}
          <View style={styles.commentActions}>
            <Text style={styles.commentTime}>
              {dayjs(c.createdAt).fromNow()}
            </Text>
            <Text
              style={[styles.actionLink, isLiked && styles.likeActive]}
              onPress={() => handleToggleLike(c._id)}>
              {isLiked ? <LikeFilled /> : <LikeOutlined />} {tNow('comp.thich')}
              {likes.length > 0 ? ` (${likes.length})` : ''}
            </Text>
            {!isReply && (
              <Text style={styles.actionLink} onPress={() => setReplyTo(c)}>
                {tNow('comp.traLoi')}
              </Text>
            )}
            {canEdit && editingId !== c._id && (
              <Text
                style={styles.actionLink}
                onPress={() => {
                  setEditingId(c._id);
                  setEditingText(c.commentText);
                }}>
                <EditOutlined /> {tNow('comp.sua')}
              </Text>
            )}
            {canDelete && (
              <Text
                style={[styles.actionLink, styles.deleteLink]}
                onPress={() => handleDelete(c._id)}>
                <DeleteOutlined /> {tNow('comp.xoa')}
              </Text>
            )}
          </View>
          {!isReply && visibleReplies.map(reply => renderComment(reply, true))}
          {!isReply && hiddenCount > 0 && (
            <Text
              style={styles.viewMoreReplies}
              onPress={() =>
                setExpandedReplies(prev => new Set(prev).add(c._id))
              }>
              {tNow('comp.xemThem')} {hiddenCount} {tNow('comp.cauTraLoi')}
            </Text>
          )}
          {!isReply &&
            isExpanded &&
            allReplies.length > REPLIES_PREVIEW_COUNT && (
              <Text
                style={styles.viewMoreReplies}
                onPress={() =>
                  setExpandedReplies(prev => {
                    const next = new Set(prev);
                    next.delete(c._id);
                    return next;
                  })
                }>
                {tNow('comp.thuGon')}
              </Text>
            )}
        </View>
      </View>
    );
  };

  const bodyContent = (
    <View style={{ gap: 18, flex: 1 }}>
      {replyTo && (
        <View style={styles.replyingBanner}>
          <Text style={styles.replyingText}>
            {tNow('comp.dangTraLoi')}{' '}
            {displayName(replyTo.user, userProfile?._id)}
          </Text>
          <Text style={styles.actionLink} onPress={() => setReplyTo(null)}>
            {tNow('comp.huy')}
          </Text>
        </View>
      )}

      {pendingImages.length > 0 && (
        <View style={styles.pendingImagesRow}>
          {pendingImages.map(img => (
            <View key={img.url} style={styles.pendingImageWrap}>
              <AntImage
                src={img.url}
                width={56}
                height={56}
                preview={false}
                style={{ objectFit: 'cover', borderRadius: 8 }}
              />
              <Text
                style={styles.pendingImageRemove}
                onPress={() => handleRemovePendingImage(img.url)}>
                ×
              </Text>
            </View>
          ))}
        </View>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={handleFilesSelected}
      />
      {inline ? (
        <View style={styles.composerRow}>
          <UserAvatar
            size={36}
            avatar={(userProfile as any)?.avatar}
            fullName={(userProfile as any)?.fullName}
            seed={userProfile?._id}
          />
          <View style={styles.composerCol}>
            <View style={styles.textAreaWrap}>
              <AppInput
                type="TextArea"
                autoSize={{ minRows: 2, maxRows: 6 }}
                placeholder={tNow('comp.datCauHoiChoGiang')}
                value={text}
                onChange={e => setText(e.target.value)}
                style={{ height: 'auto', minHeight: 64, paddingRight: 40 }}
              />
              <Text
                style={[
                  styles.attachBtnOverlay,
                  (uploadingImages ||
                    pendingImages.length >= MAX_COMMENT_IMAGES) &&
                    styles.attachBtnDisabled,
                ]}
                onPress={handlePickImages}>
                {uploadingImages ? (
                  <LoadingOutlined />
                ) : (
                  <PictureOutlined
                    style={
                      pendingImages.length > 0
                        ? styles.attachBtnActiveIcon
                        : undefined
                    }
                  />
                )}
              </Text>
            </View>
            <View style={styles.composerFooterRow}>
              <Text style={styles.composerHint}>
                {tNow('comp.cauHoiDuocGiangVien')}
              </Text>
              <Button
                type="primary"
                style={styles.sendTextButton}
                disabled={!text.trim()}
                onClick={handleSend}>
                {tNow('comp.guiBinhLuan')}
              </Button>
            </View>
          </View>
        </View>
      ) : (
        <View style={styles.inputRow}>
          <View style={styles.textAreaWrap}>
            <AppInput
              type="TextArea"
              autoSize={{ minRows: 1, maxRows: 6 }}
              placeholder={tNow('comp.nhapBinhLuanMoiCua')}
              value={text}
              onChange={e => setText(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              style={{ height: 'auto', minHeight: 56, paddingRight: 40 }}
            />
            <Text
              style={[
                styles.attachBtnOverlay,
                (uploadingImages ||
                  pendingImages.length >= MAX_COMMENT_IMAGES) &&
                  styles.attachBtnDisabled,
              ]}
              onPress={handlePickImages}>
              {uploadingImages ? (
                <LoadingOutlined />
              ) : (
                <PictureOutlined
                  style={
                    pendingImages.length > 0
                      ? styles.attachBtnActiveIcon
                      : undefined
                  }
                />
              )}
            </Text>
          </View>
          <Button
            type="primary"
            shape="circle"
            icon={<SendOutlined />}
            disabled={!text.trim()}
            onClick={handleSend}
          />
        </View>
      )}

      <View style={inline ? styles.listInline : styles.list}>
        {!loading && topLevel.length === 0 && (
          <Text style={styles.empty}>{tNow('comp.chuaCoBinhLuanNao')}</Text>
        )}
        {topLevel.map(c =>
          inline ? (
            <View key={c._id} style={styles.commentCard}>
              {renderComment(c)}
            </View>
          ) : (
            renderComment(c)
          ),
        )}
      </View>
    </View>
  );

  if (inline) {
    return bodyContent;
  }

  return (
    <>
      {/* Nút nổi cạnh tiêu đề bài học, mở Drawer trượt từ phải - hành vi cũ
          khi KHÔNG dùng dạng tab (vd màn quiz vẫn dùng nút này). */}
      <View style={styles.inlineTrigger} onClick={() => setOpen(true)}>
        <MessageOutlined style={{ color: '#fff', fontSize: 14 }} />
        <Text style={styles.fabText}>{tNow('comp.hoiDap')}</Text>
        {comments.length > 0 && (
          <Text style={styles.fabBadge}>{comments.length}</Text>
        )}
      </View>

      <Drawer
        title={
          <Text style={styles.headerTitle}>
            {comments.length} {tNow('comp.binhLuan')}
          </Text>
        }
        placement="right"
        width={480}
        open={open}
        onClose={() => setOpen(false)}
        closeIcon={<CloseOutlined />}
        styles={{
          header: { padding: '18px 24px' },
          body: { padding: '20px 24px 24px' },
        }}>
        {bodyContent}
      </Drawer>
    </>
  );
};

export default CommentSection;
