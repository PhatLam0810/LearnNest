'use client';
import React from 'react';
import { Text, View } from 'react-native-web';
import { useRouter } from 'next/navigation';
import { StarFilled } from '@components/AppIcon';
import { asButton } from '@/utils/asButton';
import { usePremium } from '@/modules/premium/usePremium';
import styles from './styles';

import { tNow } from '@/i18n';
// Huy hiệu cạnh avatar ở header: chỉ hiện khi Premium còn hạn thật (admin
// không có ngày hết hạn nên không hiện).
const PremiumBadge: React.FC = () => {
  const router = useRouter();
  const { info } = usePremium();
  if (!info.active) return null;
  return (
    <View
      style={styles.badge}
      {...asButton(
        () => router.push('/dashboard/premium'),
        tNow('ui.premiumBadgeAria', { n: info.daysLeft }),
      )}>
      <StarFilled size={12} color="currentColor" />
      <Text style={styles.text}>Premium</Text>
    </View>
  );
};

export default PremiumBadge;
