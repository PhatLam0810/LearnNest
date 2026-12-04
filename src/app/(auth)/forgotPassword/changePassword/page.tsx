'use client';
import React, { useEffect, useState } from 'react';
import { Card, Form } from 'antd';
import { ArrowLeftOutlined } from '@components/AppIcon';
import { useAppDispatch, useAppSelector } from '@redux';
import { Text, View } from 'react-native-web';
import Link from 'next/link';
import styles from './styles';
import { AppButton, AppInput } from '@components';
import { useRouter } from 'next/navigation';
import { authAction, authQuery } from '~mdAuth/redux';
import { useResponsive } from '@/styles/responsive';
import typography from '@/styles/typography';
import { messageApi } from '@hooks';

import { useT } from '@/i18n/LangProvider';
type resetPasswordType = {
  otp: number;
  newPassword: string;
  confirmPassword: string;
};

const ChangePasswordPage = () => {
  const t = useT();
  const [formResetPassword] = Form.useForm<resetPasswordType>();
  const { sendOtpInfo } = useAppSelector(state => state.authReducer);
  const contextHolder = null;
  const router = useRouter();
  const [resetPassword] = authQuery.useResetPasswordMutation();
  useEffect(() => {
    if (sendOtpInfo) {
      messageApi.open({
        type: 'success',
        content: t('auth.otpSent', { email: sendOtpInfo.email }),
        duration: 5,
      });
    }
  }, [sendOtpInfo]);

  const { isMobile, isTablet } = useResponsive();

  const containerStyle = isMobile
    ? styles.containerMobile
    : isTablet
      ? styles.containerTablet
      : styles.containerDesktop;

  const handleResetPassword = (values: resetPasswordType) => {
    resetPassword({
      email: sendOtpInfo.email,
      otp: values.otp,
      newPassword: values.newPassword,
    }).then(res => {
      if (res.data) {
        messageApi.success(t('auth.resetOk'));
        router.push('/login');
      } else {
        messageApi.error(t('auth.resetFail'));
      }
    });
  };

  return (
    <View style={styles.pageWrapper}>
      <Card style={containerStyle}>
        {contextHolder}
        <View>
          <Link href="/forgotPassword" className="auth-back-btn">
            <ArrowLeftOutlined /> {t('auth.back')}
          </Link>
          <View style={styles.subContainer}>
            <Text
              style={isMobile ? typography.titleMMobile : typography.titleM}>
              {t('auth.resetTitle')}
            </Text>
            <Text style={isMobile ? typography.body2Mobile : typography.body2}>
              {t('auth.nextStepNote')}
            </Text>
            <Text style={styles.description}>
              {t('auth.otpPrompt')}{' '}
              <Text style={styles.email}>{sendOtpInfo?.email}</Text>{' '}
              {t('auth.otpPromptEnd')}
            </Text>
          </View>
          <Form<resetPasswordType>
            name="resetPassword"
            requiredMark={false}
            onFinish={data => {
              handleResetPassword(data);
            }}
            layout="vertical"
            form={formResetPassword}>
            <Form.Item<resetPasswordType>
              label={
                <Text style={styles.labelText}>
                  <Text style={{ color: 'red' }}>*</Text> OTP
                </Text>
              }
              name={'otp'}
              labelCol={{ span: 24 }}
              style={{ width: '100%', marginBottom: 0 }}
              rules={[{ required: true, message: t('auth.otpRequired') }]}>
              <AppInput
                placeholder={t('auth.otpPlaceholder')}
                style={{ width: '100%' }}
              />
            </Form.Item>
            <Form.Item<resetPasswordType>
              label={
                <Text style={styles.labelText}>
                  <Text style={{ color: 'red' }}>*</Text> {t('auth.password')}
                </Text>
              }
              name={'newPassword'}
              labelCol={{ span: 24 }}
              style={{ width: '100%', marginBottom: 0 }}
              rules={[{ required: true, message: t('auth.passwordRequired') }]}>
              <AppInput
                type="Password"
                placeholder={t('auth.passwordPlaceholder')}
                style={{ width: '100%' }}
              />
            </Form.Item>

            <Form.Item<resetPasswordType>
              label={
                <Text style={styles.labelText}>
                  <Text style={{ color: 'red' }}>*</Text>{' '}
                  {t('auth.confirmPassword')}
                </Text>
              }
              name={'confirmPassword'}
              dependencies={['newPassword']}
              labelCol={{ span: 24 }}
              style={{ width: '100%', marginBottom: 16 }}
              rules={[
                { required: true, message: t('auth.confirmRequired') },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue('newPassword') === value) {
                      return Promise.resolve();
                    }
                    return Promise.reject(new Error(t('auth.confirmMismatch')));
                  },
                }),
              ]}>
              <AppInput
                type="Password"
                placeholder={t('auth.confirmPlaceholder')}
                style={{ width: '100%' }}
              />
            </Form.Item>

            <Form.Item shouldUpdate>
              {({ getFieldsValue }) => {
                const { otp, newPassword, confirmPassword } = getFieldsValue();
                return (
                  <AppButton
                    type="primary"
                    disabled={!otp || !newPassword || !confirmPassword}
                    style={styles.primaryButton}
                    htmlType="submit">
                    {t('auth.resetTitle')}
                  </AppButton>
                );
              }}
            </Form.Item>
          </Form>
        </View>
      </Card>
    </View>
  );
};

export default ChangePasswordPage;
