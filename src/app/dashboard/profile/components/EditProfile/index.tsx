'use client';
import React from 'react';
import { View, Text } from 'react-native-web';
import { Form } from 'antd';
import { AppButton, AppInput } from '@components';
import { useAppDispatch, useAppSelector } from '@redux';
import { authAction, authQuery } from '~mdAuth/redux';
import styles from './styles';
import { tNow } from '@/i18n';

// Card "Thông tin cá nhân" trong trang Cài Đặt - chỉ giữ 4 trường theo
// design (Họ và tên/Email/Số điện thoại/Mã sinh viên), bỏ username/bio/
// avatar khỏi form này - avatar giờ nằm ở card hồ sơ bên sidebar.
const EditProfile = () => {
  const dispatch = useAppDispatch();
  const [form] = Form.useForm();
  const { userProfile } =
    useAppSelector(state => state.authReducer.tokenInfo) || {};
  const [updateCurrentInfo] = authQuery.useUpdateCurrentInfoMutation();
  const fullName = Form.useWatch('fullName', form);
  const isSubmitDisabled = !fullName || !fullName.trim();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{tNow('page.thongTinCaNhan')}</Text>
      <Form
        form={form}
        style={styles.formContainer}
        initialValues={userProfile}
        onFinish={values =>
          updateCurrentInfo(values)
            .unwrap()
            .then(res => dispatch(authAction.setCurrentUserInfo(res)))
        }>
        <View style={styles.fieldGrid}>
          <Form.Item
            label={<Text style={styles.labelText}>{tNow('page.hoVaTen')}</Text>}
            name="fullName"
            labelCol={{ span: 24 }}
            style={styles.fieldItem}>
            <AppInput style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item
            label={<Text style={styles.labelText}>Email</Text>}
            name="email"
            labelCol={{ span: 24 }}
            style={styles.fieldItem}>
            <AppInput disabled style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item
            label={
              <Text style={styles.labelText}>{tNow('page.soDienThoai')}</Text>
            }
            name="phoneNumber"
            labelCol={{ span: 24 }}
            style={styles.fieldItem}>
            <AppInput style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item
            label={
              <Text style={styles.labelText}>{tNow('page.maSinhVien')}</Text>
            }
            name="studentId"
            labelCol={{ span: 24 }}
            style={styles.fieldItem}>
            <AppInput disabled style={{ width: '100%' }} />
          </Form.Item>
        </View>
        <View style={styles.actionsRow}>
          <AppButton
            style={styles.cancelButton}
            onClick={() => form.resetFields()}>
            {tNow('page.huy')}
          </AppButton>
          <AppButton
            htmlType="submit"
            disabled={isSubmitDisabled}
            style={styles.saveButton}>
            {tNow('page.luuThayDoi')}
          </AppButton>
        </View>
      </Form>
    </View>
  );
};

export default EditProfile;
