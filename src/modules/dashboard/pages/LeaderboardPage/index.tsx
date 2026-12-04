'use client';
import React from 'react';
import { Empty, Spin } from 'antd';
import { useGetLeaderboardQuery } from '~mdDashboard/redux';
import './styles.scss';
import { tNow } from '@/i18n';

const medal = (rank: number) =>
  rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : null;

const LeaderboardPage: React.FC = () => {
  const { data, isFetching } = useGetLeaderboardQuery(100);

  if (isFetching && !data) {
    return (
      <div className="lb-center">
        <Spin />
      </div>
    );
  }

  const top = data?.top || [];
  const me = data?.me;
  const meInTop = top.some(r => r.isMe);

  return (
    <div className="lb-page">
      <h1 className="lb-heading">{tNow('misc.bangXepHang')}</h1>
      <p className="lb-sub">{tNow('misc.xepHangToanHeThong')}</p>

      {me && (
        <div className="lb-me-card">
          <span className="lb-me-label">{tNow('misc.hangCuaBan')}</span>
          <span className="lb-me-rank">
            {me.rank ? `#${me.rank}` : tNow('misc.chuaXepHang')}
          </span>
          <span className="lb-me-count">
            {me.passedCount} {tNow('misc.baiDat')}
          </span>
        </div>
      )}

      {top.length === 0 ? (
        <Empty description={tNow('misc.chuaCoAiDatBai')} />
      ) : (
        <div className="lb-list">
          {top.map(row => (
            <div
              key={row.rank}
              className={`lb-row ${row.isMe ? 'lb-row--me' : ''}`}>
              <span className="lb-rank">
                {medal(row.rank) || `#${row.rank}`}
              </span>
              <span className="lb-name">{row.name}</span>
              <span className="lb-count">
                {row.passedCount} {tNow('misc.bai')}
              </span>
            </div>
          ))}
          {!meInTop && me?.rank && (
            <div className="lb-row lb-row--me lb-row--detached">
              <span className="lb-rank">#{me.rank}</span>
              <span className="lb-name">{tNow('misc.ban')}</span>
              <span className="lb-count">
                {me.passedCount} {tNow('misc.bai')}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default LeaderboardPage;
