'use client';
import React from 'react';
import { View, Text } from 'react-native-web';
import { useAppSelector } from '@redux';
import styles from './styles';
import {
  ChangePassword,
  EditProfile,
  ProfileSidebar,
  StudyPreferences,
  TransactionHistory,
} from './components';
import PremiumStatusCard from '@components/PremiumStatusCard';
import { useRouter } from 'next/navigation';
import { tNow } from '@/i18n';

const ProfilePage: React.FC = () => {
  const router = useRouter();
  const mustChangePassword = useAppSelector(
    state => !!state.authReducer.tokenInfo?.userProfile?.mustChangePassword,
  );
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{tNow('page.caiDat')}</Text>
      {mustChangePassword && (
        <View style={styles.forceBanner} {...({ role: 'alert' } as object)}>
          <Text style={styles.forceBannerTitle}>
            {tNow('page.banCanDoiMatKhau')}
          </Text>
          <Text style={styles.forceBannerText}>
            {tNow('page.matKhauHienTaiLa')}
          </Text>
        </View>
      )}
      <View style={styles.contentRow}>
        <View style={styles.sideCol}>
          <ProfileSidebar />
        </View>
        <View style={styles.mainCol}>
          <EditProfile />
          <ChangePassword />
          <StudyPreferences />
          <PremiumStatusCard
            onAction={() => router.push('/dashboard/premium')}
          />
          <TransactionHistory />
        </View>
      </View>
    </View>
  );
};

export default ProfilePage;
