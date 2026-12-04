'use client';
import React from 'react';
import { Text, View } from 'react-native-web';
import { Table, TableProps } from 'antd';
import dayjs from 'dayjs';
import { useRouter } from 'next/navigation';
import AppButton from '@components/AppButton';
import { messageApi } from '@hooks';
import {
  useCancelBankOrderMutation,
  useGetMyPremiumOrdersQuery,
} from '@/modules/premium/redux/RTKQuery';
import { PremiumOrder } from '@/modules/premium/redux/types';
import styles from './styles';
import { tNow } from '@/i18n';

// Khớp ORDER_PENDING_MINUTES ở BE (premium.constants.ts) - chỉ để hiển thị,
// BE là nơi quyết định thật.
const ORDER_PENDING_MINUTES = 5;

const PLAN_LABEL: Record<string, string> = {
  get month() {
    return tNow('page.premium1Thang');
  },
  get year() {
    return tNow('page.premium1Nam');
  },
  get admin() {
    return tNow('page.premiumDoQuanTriCap');
  },
};
const METHOD_LABEL: Record<PremiumOrder['method'], string> = {
  get bank() {
    return tNow('page.chuyenKhoanQr');
  },
  get vnpay() {
    return tNow('page.vnpayCu');
  },
  get code() {
    return tNow('page.maKichHoat');
  },
  get admin() {
    return tNow('page.quanTriCap');
  },
};
const STATUS: Record<
  PremiumOrder['status'],
  { label: string; color: string; bg: string }
> = {
  paid: {
    label: tNow('page.thanhCong'),
    color: 'var(--color-success)',
    bg: 'var(--color-success-bg)',
  },
  pending: {
    label: tNow('page.choThanhToan'),
    color: 'var(--color-warning)',
    bg: 'var(--color-warning-bg)',
  },
  failed: {
    label: tNow('page.thatBai'),
    color: 'var(--color-error)',
    bg: 'var(--color-error-bg)',
  },
  cancelled: {
    label: tNow('page.daHuy'),
    color: 'var(--color-text-muted)',
    bg: 'var(--color-surface-subtle)',
  },
};

// Lịch sử đơn mua gói Premium (thay cho lịch sử mua từng bài bằng ETH cũ).
const TransactionHistory = () => {
  const router = useRouter();
  const { data, isLoading, isError, refetch } = useGetMyPremiumOrdersQuery();
  const [cancelOrder, { isLoading: cancelling }] = useCancelBankOrderMutation();

  const pendingOrders = (data ?? []).filter(
    o => o.method === 'bank' && o.status === 'pending',
  );

  const handleCancel = async (txnRef: string) => {
    try {
      await cancelOrder({ txnRef }).unwrap();
      messageApi.success(tNow('page.daHuyDonBanCo'));
    } catch (e) {
      messageApi.error(
        (e as { data?: { message?: string } })?.data?.message ||
          tNow('page.khongHuyDuocDonThu'),
      );
    }
  };

  const columns: TableProps<PremiumOrder>['columns'] = [
    {
      title: tNow('page.maDon2'),
      key: 'txnRef',
      render: (_, r) => (
        <Text style={styles.subTitle} numberOfLines={1}>
          {r.txnRef}
        </Text>
      ),
    },
    {
      title: tNow('page.goi'),
      key: 'plan',
      render: (_, r) => (
        <Text style={styles.subTitle}>{PLAN_LABEL[r.plan] || r.plan}</Text>
      ),
    },
    {
      title: tNow('page.soTien'),
      key: 'amount',
      align: 'right',
      render: (_, r) => (
        <Text style={styles.subTitle}>
          {r.amount
            ? `${r.amount.toLocaleString('vi-VN')} ₫`
            : tNow('page.mienPhi')}
        </Text>
      ),
    },
    {
      title: tNow('page.hinhThuc'),
      key: 'method',
      render: (_, r) => (
        <Text style={styles.subTitle}>{METHOD_LABEL[r.method]}</Text>
      ),
    },
    {
      title: tNow('page.ngayTao'),
      key: 'createdAt',
      render: (_, r) => (
        <Text style={styles.subTitle}>
          {dayjs(r.createdAt).format('HH:mm DD/MM/YYYY')}
        </Text>
      ),
    },
    {
      title: tNow('page.hanDen'),
      key: 'premiumUntil',
      render: (_, r) => (
        <Text style={styles.subTitle}>
          {r.premiumUntil ? dayjs(r.premiumUntil).format('DD/MM/YYYY') : '-'}
        </Text>
      ),
    },
    {
      title: tNow('page.trangThai'),
      key: 'status',
      render: (_, r) => {
        const s = STATUS[r.status];
        return (
          <View style={[styles.status, { backgroundColor: s.bg }]}>
            <Text style={[styles.statusText, { color: s.color }]}>
              {s.label}
            </Text>
          </View>
        );
      },
    },
  ];

  if (isError) {
    return (
      <View style={styles.errorPanel}>
        <Text style={styles.subTitle}>{tNow('page.khongTaiDuocLichSu')}</Text>
        <AppButton onClick={() => refetch()}>{tNow('page.thuLai')}</AppButton>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text role="heading" aria-level={2} style={styles.title}>
        {tNow('page.lichSuDonPremium')}
      </Text>
      {pendingOrders.length > 0 && (
        <View style={styles.pendingSection}>
          <Text role="heading" aria-level={3} style={styles.pendingTitle}>
            {tNow('page.donChoThanhToan')}
          </Text>
          {pendingOrders.map(o => {
            const expired =
              Date.now() - new Date(o.createdAt).getTime() >
              ORDER_PENDING_MINUTES * 60 * 1000;
            return (
              <View key={o._id} style={styles.pendingRow}>
                <View style={styles.pendingInfo}>
                  <Text style={styles.subTitle}>
                    {PLAN_LABEL[o.plan] || o.plan} ·{' '}
                    {o.amount.toLocaleString('vi-VN')} ₫ · {o.txnRef}
                  </Text>
                  <Text style={styles.emptyText}>
                    {expired
                      ? tNow('page.daQua5PhutCo')
                      : tNow('page.dangChoChuyenKhoanMuon')}
                  </Text>
                </View>
                <AppButton
                  size="small"
                  danger
                  loading={cancelling}
                  onClick={() => handleCancel(o.txnRef)}>
                  {tNow('page.huyDon')}
                </AppButton>
              </View>
            );
          })}
        </View>
      )}
      <Table
        rowKey="_id"
        loading={isLoading}
        columns={columns}
        dataSource={data}
        scroll={{ x: 'max-content' }}
        pagination={{ pageSize: 10, showSizeChanger: false }}
        locale={{
          emptyText: (
            <View style={styles.empty}>
              <Text style={styles.emptyText}>
                {tNow('page.banChuaCoDonMua')}
              </Text>
              <AppButton
                type="primary"
                onClick={() => router.push('/dashboard/premium')}>
                {tNow('page.xemCacGoiPremium')}
              </AppButton>
            </View>
          ),
        }}
      />
    </View>
  );
};

export default TransactionHistory;
