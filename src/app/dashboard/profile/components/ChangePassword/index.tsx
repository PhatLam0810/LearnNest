'use client';
import React from 'react';
import { View, Text } from 'react-native-web';
import { Form } from 'antd';
import { AppButton, AppInput } from '@components';
import { useAppDispatch, useAppSelector } from '@redux';
import { authAction, authQuery } from '~mdAuth/redux';
import { messageApi } from '@hooks';
import styles from './styles';
import { tNow } from '@/i18n';

const ChangePassword = () => {
  const dispatch = useAppDispatch();
  const { userProfile } =
    useAppSelector(state => state.authReducer.tokenInfo) || {};
  const [form] = Form.useForm();
  const [changePassword] = authQuery.useChangePasswordMutation();
  // Tài khoản tạo qua Google Sign-In (hasPassword=false) chưa từng có mật
  // khẩu - không thể đòi nhập "mật khẩu hiện tại" (không có gì để so
  // khớp). Ẩn field đó + đổi nhãn thành "Đặt mật khẩu" cho nhóm này.
  const hasPassword = userProfile?.hasPassword !== false;

  const password = Form.useWatch('password', form);
  const newPassword = Form.useWatch('newPassword', form);
  const confirmPassword = Form.useWatch('confirmPassword', form);

  const isSubmitDisabled = hasPassword
    ? !password ||
      !newPassword ||
      !confirmPassword ||
      newPassword !== confirmPassword
    : !newPassword || !confirmPassword || newPassword !== confirmPassword;

  const handleChangePassword = async (value: any) => {
    try {
      dispatch(authAction.setIsShowLoading(true));
      const response = await changePassword(value);

      if (response.data) {
        form.resetFields();
        if (userProfile?.mustChangePassword) {
          // BE đã thu hồi phiên cũ khi đổi mật khẩu -> đăng nhập lại bằng mật khẩu mới.
          messageApi.success(tNow('page.doiMatKhauThanhCong'));
          dispatch(authAction.logout());
        } else {
          messageApi.success(tNow('page.doiMatKhauThanhCong2'));
        }
      } else {
        messageApi.error(
          (response as { error?: { data?: { message?: string } } }).error?.data
            ?.message || tNow('page.matKhauKhongDung'),
        );
      }
    } catch (error) {
      console.error('Lỗi gửi OTP:', error);
      messageApi.error(tNow('page.matKhauKhongDung'));
    } finally {
      dispatch(authAction.setIsShowLoading(false));
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        {hasPassword ? tNow('page.doiMatKhau') : tNow('page.datMatKhau')}
      </Text>
      <Text style={styles.hint}>
        {hasPassword
          ? tNow('page.matKhauMoiCanIt')
          : tNow('page.taiKhoanCuaBanDang')}
      </Text>
      <Form
        form={form}
        style={styles.formContainer}
        initialValues={userProfile}
        onFinish={values => handleChangePassword(values)}>
        {hasPassword && (
          <Form.Item
            label={
              <Text style={styles.labelText}>
                {tNow('page.matKhauHienTai')}
              </Text>
            }
            name="password"
            labelCol={{ span: 24 }}
            style={styles.fullField}
            rules={[
              { required: true, message: tNow('page.vuiLongNhapMatKhau') },
            ]}>
            <AppInput
              type="Password"
              placeholder={tNow('page.nhapMatKhauHienTai')}
              style={{ width: '100%' }}
            />
          </Form.Item>
        )}
        <View style={styles.fieldGrid}>
          <Form.Item
            label={
              <Text style={styles.labelText}>{tNow('page.matKhauMoi')}</Text>
            }
            name="newPassword"
            labelCol={{ span: 24 }}
            style={styles.fieldItem}
            rules={[
              { required: true, message: tNow('page.vuiLongNhapMatKhau2') },
            ]}>
            <AppInput
              type="Password"
              placeholder={tNow('page.nhapMatKhauMoi')}
              style={{ width: '100%' }}
            />
          </Form.Item>
          <Form.Item
            label={
              <Text style={styles.labelText}>
                {tNow('page.nhapLaiMatKhauMoi')}
              </Text>
            }
            name="confirmPassword"
            labelCol={{ span: 24 }}
            style={styles.fieldItem}
            dependencies={['newPassword']}
            rules={[
              { required: true, message: tNow('page.vuiLongNhapLaiMat') },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('newPassword') === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(
                    new Error(tNow('page.matKhauKhongTrungNhau')),
                  );
                },
              }),
            ]}>
            <AppInput
              type="Password"
              placeholder={tNow('page.nhapLaiMatKhauMoi')}
              style={{ width: '100%' }}
            />
          </Form.Item>
        </View>
        <View style={styles.actionsRow}>
          <AppButton
            htmlType="submit"
            disabled={isSubmitDisabled}
            style={styles.saveButton}>
            {hasPassword
              ? tNow('page.capNhatMatKhau')
              : tNow('page.datMatKhau')}
          </AppButton>
        </View>
      </Form>
    </View>
  );
};

export default ChangePassword;
