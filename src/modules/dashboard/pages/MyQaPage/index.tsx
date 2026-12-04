'use client';
import React from 'react';
import { useRouter } from 'next/navigation';
import { Empty, Spin, Tag } from 'antd';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { messageApi } from '@hooks';
import { useGetMyQuestionsQuery } from '~mdDashboard/redux';
import './styles.scss';
import { tNow } from '@/i18n';

dayjs.extend(relativeTime);

const MyQaPage: React.FC = () => {
  const router = useRouter();
  const { data, isFetching } = useGetMyQuestionsQuery({ pageSize: 100 });

  const open = (link: string) => {
    if (link) router.push(link);
    else messageApi.info(tNow('misc.khongXacDinhDuocVi'));
  };

  if (isFetching && !data) {
    return (
      <div className="my-qa-center">
        <Spin />
      </div>
    );
  }

  const items = data?.items || [];

  return (
    <div className="my-qa-page">
      <h1 className="my-qa-heading">{tNow('misc.hoiDapCuaToi')}</h1>
      <p className="my-qa-sub">{tNow('misc.cacCauHoiBanDa')}</p>

      {items.length === 0 ? (
        <Empty description={tNow('misc.banChuaDatCauHoi')} />
      ) : (
        <div className="my-qa-list">
          {items.map(q => (
            <div
              key={q._id}
              className="my-qa-item"
              role="button"
              tabIndex={0}
              onClick={() => open(q.link)}>
              <div className="my-qa-item-head">
                {q.isAnswered ? (
                  <Tag color="success">{tNow('misc.daTraLoi')}</Tag>
                ) : (
                  <Tag color="warning">{tNow('misc.choTraLoi')}</Tag>
                )}
                {q.contextTitle && (
                  <span className="my-qa-context">{q.contextTitle}</span>
                )}
                <span className="my-qa-time">
                  {dayjs(q.createdAt).fromNow()}
                </span>
              </div>
              <div className="my-qa-question">{q.commentText}</div>
              {q.replyCount > 0 && (
                <div className="my-qa-reply">
                  <span className="my-qa-reply-count">
                    {q.replyCount} {tNow('misc.traLoi')}
                  </span>
                  {q.latestReplyPreview && (
                    <span className="my-qa-reply-preview">
                      — {q.latestReplyPreview}
                    </span>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyQaPage;
