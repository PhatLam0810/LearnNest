'use client';
import React, { useEffect } from 'react';
import { Card, Form } from 'antd';
import { ArrowLeftOutlined, LockOutlined } from '@components/AppIcon';
import { useAppDispatch, useAppSelector } from '@redux';
import { Text, View } from 'react-native-web';
import Link from 'next/link';
import styles from './styles';
import { AppButton, AppInput } from '@components';
import { useRouter, useSearchParams } from 'next/navigation';
import { authAction, authQuery } from '~mdAuth/redux';
import { useResponsive } from '@/styles/responsive';
import typography from '@/styles/typography';
import { messageApi } from '@hooks';

import { useT } from '@/i18n/LangProvider';
type FieldType = {
  otp: string;
  password: string;
  confirmPassword: string;
};

const CreateAccountPage = () => {
  const t = useT();
  const [form] = Form.useForm<FieldType>();
  const dispatch = useAppDispatch();
  const { sendOtpInfo } = useAppSelector(state => state.authReducer);
  const contextHolder = null;
  const router = useRouter();
  const [verifyOtp, { isLoading: isVerifyLoading }] =
    authQuery.useVerifyOtpMutation();
  const [signUp, { isLoading: isSignUpLoading }] =
    authQuery.useSignUpMutation();
  const isSubmitting = isVerifyLoading || isSignUpLoading;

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

  return (
    <View style={styles.pageWrapper}>
      <Card style={containerStyle}>
        {contextHolder}
        <View>
          <Link href="/signup" className="auth-back-btn">
            <ArrowLeftOutlined /> {t('auth.back')}
          </Link>
          <div className="auth-steps">
            <span className="auth-steps__label">{t('auth.step2')}</span>
            <span className="auth-steps__dot" />
            <span className="auth-steps__dot auth-steps__dot--active" />
          </div>
          <View style={styles.subContainer}>
            <Text
              style={isMobile ? typography.titleMMobile : typography.titleM}>
              {t('auth.createTitle')}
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

          <Form<FieldType>
            name="register"
            requiredMark={false}
            onFinish={async data => {
              if (!sendOtpInfo) return;
              try {
                await verifyOtp({
                  email: sendOtpInfo.email,
                  otp: data.otp,
                }).unwrap();
              } catch (e: any) {
                messageApi.error(e?.data?.message || t('auth.otpWrong'));
                return;
              }
              try {
                const signUpRes = await signUp({
                  email: sendOtpInfo.email,
                  password: data.password,
                }).unwrap();
                messageApi.success(t('auth.signupOk'));
                dispatch(authAction.setSignUpInfo(signUpRes));
                router.push('/login');
              } catch (e: any) {
                messageApi.error(e?.data?.message || t('auth.emailExists'));
              }
            }}
            layout="vertical"
            form={form}>
            <Form.Item<FieldType>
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

            <Form.Item<FieldType>
              label={
                <Text style={styles.labelText}>
                  <Text style={{ color: 'red' }}>*</Text> {t('auth.password')}
                </Text>
              }
              name={'password'}
              labelCol={{ span: 24 }}
              style={{ width: '100%', marginBottom: 0 }}
              rules={[{ required: true, message: t('auth.passwordRequired') }]}>
              <AppInput
                type="Password"
                prefix={<LockOutlined style={{ color: '#6b7280' }} />}
                placeholder={t('auth.passwordPlaceholder')}
                style={{ width: '100%' }}
              />
            </Form.Item>

            <Form.Item<FieldType>
              label={
                <Text style={styles.labelText}>
                  <Text style={{ color: 'red' }}>*</Text>{' '}
                  {t('auth.confirmPassword')}
                </Text>
              }
              name={'confirmPassword'}
              dependencies={['password']}
              labelCol={{ span: 24 }}
              style={{ width: '100%', marginBottom: 16 }}
              rules={[
                { required: true, message: t('auth.confirmRequired') },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue('password') === value) {
                      return Promise.resolve();
                    }
                    return Promise.reject(new Error(t('auth.confirmMismatch')));
                  },
                }),
              ]}>
              <AppInput
                type="Password"
                prefix={<LockOutlined style={{ color: '#6b7280' }} />}
                placeholder={t('auth.confirmPlaceholder')}
                style={{ width: '100%' }}
              />
            </Form.Item>

            <Form.Item shouldUpdate>
              {({ getFieldsValue }) => {
                const { otp, password, confirmPassword } = getFieldsValue();
                const isFormIncomplete = !otp || !password || !confirmPassword;
                return (
                  <AppButton
                    type="primary"
                    disabled={isFormIncomplete || isSubmitting}
                    loading={isSubmitting}
                    style={{
                      ...styles.primaryButton,
                      ...(isFormIncomplete || isSubmitting
                        ? styles.primaryButtonDisabled
                        : {}),
                    }}
                    htmlType="submit">
                    {t('auth.signup')}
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

export default CreateAccountPage;
