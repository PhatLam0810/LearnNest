'use client';
import React, { useEffect, useState } from 'react';
import { Form, Input, Modal, Select, Upload, UploadFile } from 'antd';
import { useAppSelector } from '@redux';
import { adminQuery } from '~mdAdmin/redux';
import api from '@services/api';
import { tNow } from '@/i18n';

const { TextArea } = Input;
const MAX_WORDS = 200;
const MAX_IMAGES = 5;

const CATEGORY_OPTIONS = [
  {
    value: 'content',
    get label() {
      return tNow('comp.noiDung');
    },
  },
  {
    value: 'bug',
    get label() {
      return tNow('comp.loiHeThong');
    },
  },
  {
    value: 'suggestion',
    get label() {
      return tNow('comp.deXuat');
    },
  },
  {
    value: 'grading',
    get label() {
      return tNow('comp.chamDiem');
    },
  },
  {
    value: 'other',
    get label() {
      return tNow('comp.khac');
    },
  },
];

type FeedbackFormValues = {
  fullName: string;
  email: string;
  content: string;
  category: string;
};

const countWords = (text: string) =>
  text.trim().length === 0 ? 0 : text.trim().split(/\s+/).length;

type FeedbackFormModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

// Nội dung modal gửi phản hồi, tách riêng khỏi nút bấm mở nó — dùng chung
// cho cả nút nổi (FeedbackWidget) và nút trong footer, mỗi nơi tự quản lý
// state open/close của riêng mình.
const FeedbackFormModal: React.FC<FeedbackFormModalProps> = ({
  open,
  onOpenChange,
}) => {
  const { userProfile, accessToken } =
    useAppSelector(state => state.authReducer.tokenInfo) || {};
  const [createFeedback] = adminQuery.useCreateFeedbackMutation();
  const [form] = Form.useForm<FeedbackFormValues>();
  const [submitting, setSubmitting] = useState(false);
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [wordCount, setWordCount] = useState(0);

  useEffect(() => {
    if (!open) return;
    form.setFieldsValue({
      fullName: userProfile?.fullName || '',
      email: userProfile?.email || '',
      content: '',
      category: 'other',
    });
    setFileList([]);
    setWordCount(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const handleSubmit = async (values: FeedbackFormValues) => {
    const images = fileList
      .map(file => file.response?.data)
      .filter((url): url is string => Boolean(url));

    setSubmitting(true);
    createFeedback({
      fullName: values.fullName,
      email: values.email,
      content: values.content,
      category: values.category as any,
      images,
    })
      .unwrap()
      .then(() => {
        setSubmitting(false);
        onOpenChange(false);
        form.resetFields();
        setFileList([]);
      })
      .catch(() => {
        setSubmitting(false);
      });
  };

  return (
    <Modal
      title={tNow('comp.guiPhanHoi')}
      open={open}
      onCancel={() => onOpenChange(false)}
      onOk={() => form.submit()}
      confirmLoading={submitting}
      okText={tNow('comp.gui')}
      cancelText={tNow('comp.huy')}>
      <Form<FeedbackFormValues>
        form={form}
        layout="vertical"
        onFinish={handleSubmit}>
        <Form.Item
          label={tNow('comp.hoVaTen')}
          name="fullName"
          rules={[{ required: true, message: tNow('comp.vuiLongNhapHoVa') }]}>
          <Input placeholder={tNow('comp.nhapHoVaTen')} />
        </Form.Item>

        <Form.Item
          label="Email"
          name="email"
          rules={[
            { required: true, message: tNow('comp.vuiLongNhapEmail') },
            { type: 'email', message: tNow('comp.emailKhongDungDinhDang') },
          ]}>
          <Input placeholder={tNow('comp.nhapEmail')} />
        </Form.Item>

        <Form.Item
          label={tNow('comp.loaiPhanHoi')}
          name="category"
          rules={[
            { required: true, message: tNow('comp.vuiLongChonLoaiPhan') },
          ]}>
          <Select
            options={CATEGORY_OPTIONS}
            placeholder={tNow('comp.chonLoaiPhanHoi')}
          />
        </Form.Item>

        <Form.Item
          label={tNow('comp.noiDungPhanHoiTu', {
            p0: wordCount,
            p1: MAX_WORDS,
          })}
          name="content"
          rules={[
            { required: true, message: tNow('comp.vuiLongNhapNoiDung') },
            {
              validator: (_, value: string) =>
                countWords(value || '') > MAX_WORDS
                  ? Promise.reject(
                      new Error(
                        tNow('comp.noiDungKhongDuocVuot', { p0: MAX_WORDS }),
                      ),
                    )
                  : Promise.resolve(),
            },
          ]}>
          <TextArea
            rows={4}
            placeholder={tNow('comp.chiaSeGopYHoac')}
            onChange={e => setWordCount(countWords(e.target.value))}
          />
        </Form.Item>

        <Form.Item label={tNow('comp.hinhAnhDinhKemToi')}>
          <Upload
            listType="picture-card"
            multiple
            maxCount={MAX_IMAGES}
            fileList={fileList}
            action={api.defaults.baseURL + '/upload'}
            headers={
              accessToken
                ? { Authorization: `Bearer ${accessToken}` }
                : undefined
            }
            onChange={({ fileList: newFileList }) => setFileList(newFileList)}>
            {fileList.length >= MAX_IMAGES ? null : (
              <div>{tNow('comp.taiAnh')}</div>
            )}
          </Upload>
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default FeedbackFormModal;
