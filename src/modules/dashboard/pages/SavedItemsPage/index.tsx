'use client';
import { asButton } from '@/utils/asButton';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Empty, Spin, Tabs, Tag } from 'antd';
import { useGetBookmarksQuery } from '~mdDashboard/redux';
import type { BookmarkItemType } from '~mdDashboard/redux/RTKQuery/types';
import BookmarkButton from '@components/BookmarkButton';
import './styles.scss';
import { tNow } from '@/i18n';

const TABS: { key: BookmarkItemType; label: string }[] = [
  {
    key: 'sublesson',
    get label() {
      return tNow('misc.baiHoc');
    },
  },
  {
    key: 'practiceTask',
    get label() {
      return tNow('misc.baiThucHanh');
    },
  },
  {
    key: 'library',
    get label() {
      return tNow('misc.taiLieu');
    },
  },
  {
    key: 'lesson',
    get label() {
      return tNow('misc.khoaHoc');
    },
  },
];

const SavedItemsPage: React.FC = () => {
  const router = useRouter();
  const [active, setActive] = useState<BookmarkItemType>('sublesson');
  const { data: items, isFetching } = useGetBookmarksQuery(active);

  return (
    <div className="saved-items-page">
      <h1 className="saved-items-heading">{tNow('misc.daLuu')}</h1>
      <p className="saved-items-sub">{tNow('misc.nhungMucBanDanhDau')}</p>

      <Tabs
        activeKey={active}
        onChange={k => setActive(k as BookmarkItemType)}
        items={TABS.map(t => ({ key: t.key, label: t.label }))}
      />

      {isFetching && !items ? (
        <div className="saved-items-center">
          <Spin />
        </div>
      ) : !items || items.length === 0 ? (
        <Empty description={tNow('misc.chuaCoMucNaoDuoc')} />
      ) : (
        <div className="saved-items-list">
          {items.map(it => (
            <div
              key={it._id}
              className="saved-item-row"
              onClick={() => router.push(it.link)}>
              {/* Chỉ phần tên là nút focus được; cả hàng còn chứa nút dấu trang. */}
              <div
                className="saved-item-main"
                {...asButton(() => router.push(it.link), it.title)}>
                <span className="saved-item-title">{it.title}</span>
                {it.subject && (
                  <Tag color={it.subject === 'Excel' ? 'green' : 'blue'}>
                    {it.subject}
                  </Tag>
                )}
              </div>
              <BookmarkButton
                itemType={it.itemType}
                itemId={it.itemId}
                lessonId={it.lessonId}
                bookmarked
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SavedItemsPage;
