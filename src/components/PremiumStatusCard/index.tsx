'use client';
import React from 'react';
import dayjs from 'dayjs';
import { Text, View } from 'react-native-web';
import AppButton from '@components/AppButton';
import { StarFilled } from '@components/AppIcon';
import { usePremium } from '@/modules/premium/usePremium';
import styles from './styles';

import { tNow } from '@/i18n';
type PremiumStatusCardProps = {
  // Bấm "Gia hạn" / "Nâng cấp": trang Premium cuộn tới bảng giá, nơi khác chuyển trang.
  onAction: () => void;
};

// Thẻ "Gói của bạn": dùng ở trang Premium và trang Hồ sơ. Có 4 trạng thái:
// đang tải, miễn phí, đang dùng (có/không sắp hết hạn), đã hết hạn.
const PremiumStatusCard: React.FC<PremiumStatusCardProps> = ({ onAction }) => {
  const { isPremium, expiresAt, info, isLoading } = usePremium();

  if (isLoading) return <View style={[styles.card, styles.skeleton]} />;

  const adminOnly = isPremium && !info.active;
  const title = info.active
    ? tNow('ui.planActive')
    : adminOnly
      ? tNow('ui.planAdmin')
      : info.expired
        ? tNow('ui.planExpired')
        : tNow('ui.planFree');
  const detail = info.active
    ? tNow('ui.detailActive', {
        date: dayjs(expiresAt).format('DD/MM/YYYY'),
        n: info.daysLeft,
      })
    : adminOnly
      ? tNow('ui.detailAdmin')
      : info.expired
        ? tNow('ui.detailExpired', {
            date: dayjs(expiresAt).format('DD/MM/YYYY'),
          })
        : tNow('ui.detailFree');

  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <View style={[styles.icon, info.active && styles.iconActive]}>
          <StarFilled size={20} color="currentColor" />
        </View>
        <View style={styles.text}>
          <Text role="heading" aria-level={2} style={styles.title}>
            {title}
          </Text>
          <Text style={styles.detail}>{detail}</Text>
        </View>
        {!adminOnly && (!info.active || info.expiringSoon) && (
          <AppButton
            type="primary"
            style={{ width: 'auto' }}
            onClick={onAction}>
            {info.active
              ? tNow('ui.renew')
              : info.expired
                ? tNow('ui.buyAgain')
                : tNow('ui.upgrade')}
          </AppButton>
        )}
      </View>
      {info.expiringSoon && (
        <View style={styles.warning} {...({ role: 'status' } as object)}>
          <Text style={styles.warningText}>
            {tNow('ui.expiringSoon', { n: info.daysLeft })}
          </Text>
        </View>
      )}
    </View>
  );
};

export default PremiumStatusCard;
