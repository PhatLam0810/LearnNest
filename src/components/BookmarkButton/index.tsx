'use client';
import React, { useEffect, useState } from 'react';
import { Tooltip } from 'antd';
import { messageApi } from '@hooks';
import { useToggleBookmarkMutation } from '~mdDashboard/redux';
import type { BookmarkItemType } from '~mdDashboard/redux/RTKQuery/types';

import { AppIcon } from '@components/AppIcon';
import { Bookmark, BookmarkCheck } from 'lucide';

import { tNow } from '@/i18n';
interface BookmarkButtonProps {
  itemType: BookmarkItemType;
  itemId: string;
  // Chỉ dùng khi itemType='sublesson' để dựng link mở lại đúng bài trong khoá.
  lessonId?: string;
  // Trạng thái ban đầu do trang cha suy từ getBookmarkIds - component tự giữ
  // state optimistic sau đó.
  bookmarked?: boolean;
  size?: number;
  // Vùng bấm tối thiểu (px) — dùng khi nút nằm trong hàng danh sách để đạt
  // ≥32; bỏ trống = vừa khít icon như trước.
  hitArea?: number;
  // true = kèm chữ "Đã lưu"/"Lưu"; false = chỉ icon (mặc định).
  withLabel?: boolean;
  onToggled?: (bookmarked: boolean) => void;
}

const BookmarkButton: React.FC<BookmarkButtonProps> = ({
  itemType,
  itemId,
  lessonId,
  bookmarked = false,
  size = 18,
  hitArea,
  withLabel = false,
  onToggled,
}) => {
  const [saved, setSaved] = useState(bookmarked);
  const [toggle, { isLoading }] = useToggleBookmarkMutation();

  useEffect(() => {
    setSaved(bookmarked);
  }, [bookmarked]);

  const handleClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (isLoading || !itemId) return;
    const next = !saved;
    setSaved(next); // optimistic
    try {
      const res = await toggle({ itemType, itemId, lessonId }).unwrap();
      setSaved(res.bookmarked);
      onToggled?.(res.bookmarked);
      messageApi.success(
        res.bookmarked ? tNow('ui.saved') : tNow('ui.unsaved'),
      );
    } catch {
      setSaved(!next); // rollback
      messageApi.error(tNow('ui.actionFailed'));
    }
  };

  return (
    <Tooltip title={saved ? tNow('ui.unsave') : tNow('ui.saveForLater')}>
      <button
        type="button"
        aria-label={saved ? tNow('ui.unsave') : tNow('ui.saveForLater')}
        aria-pressed={saved}
        onClick={handleClick}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 6,
          minWidth: hitArea || (saved ? size + 12 : undefined),
          minHeight: hitArea || (saved ? size + 12 : undefined),
          paddingTop: 6,
          paddingRight: withLabel || saved ? 8 : 6,
          paddingBottom: 6,
          paddingLeft: withLabel || saved ? 8 : 6,
          borderRadius: 8,
          borderWidth: 0,
          backgroundColor: saved ? 'var(--color-vhu-primary)' : 'transparent',
          fontFamily: 'inherit',
          cursor: isLoading ? 'wait' : 'pointer',
          color: saved ? '#ffffff' : 'var(--color-text-muted)',
          fontSize: size,
          lineHeight: 1,
          transition: 'all 0.2s ease',
        }}>
        <AppIcon
          icon={saved ? BookmarkCheck : Bookmark}
          size={size}
          color={saved ? '#ffffff' : 'var(--color-text-muted)'}
          active={saved}
          activeColor="#ffffff"
        />
        {withLabel && (
          <span
            style={{
              fontSize: 13,
              fontWeight: 500,
              color: saved ? '#ffffff' : 'var(--color-text-body)',
            }}>
            {saved ? tNow('ui.saved') : tNow('ui.save')}
          </span>
        )}
      </button>
    </Tooltip>
  );
};

export default BookmarkButton;
