import React, { useEffect, useRef, useState } from 'react';
import { Text, View } from 'react-native-web';
import { Input, Table, TableProps } from 'antd';
import dayjs from 'dayjs';
import { useAppPagination } from '@hooks';
import { useSearchParams } from 'next/navigation';
import styles from './styles';
import { AppHeader } from '@components';
import { tNow } from '@/i18n';
interface ResultItem {
  _id: string;
  name: string;
  userName: string;
  correctCount: number;
  totalQuestions: number;
  score: number;
  isPass: boolean;
  userId: string;
  libraryId: string;
  createdAt: string;
}

const ResultTestHistoryPage = () => {
  const divRef = useRef(null);
  const [height, setHeight] = useState(0);
  const searchParams = useSearchParams();
  const libraryId = searchParams.get('libraryId');
  const { listItem, currentData, fetchData, search } =
    useAppPagination<ResultItem>({
      apiUrl: `lesson/library/resultTest/${libraryId}`,
      params: {},
    });

  const columns: TableProps<ResultItem>['columns'] = [
    {
      title: tNow('misc.hoVaTen'),
      dataIndex: 'name',
      key: 'name',
      render: (_, r) => <Text style={{ fontSize: 14 }}>{r.userName}</Text>,
    },
    {
      title: tNow('misc.soCauDung'),
      key: 'correctCount',
      render: (_, r) => (
        <Text>
          {r.correctCount} / {r.totalQuestions}
        </Text>
      ),
    },
    {
      title: tNow('misc.diem'),
      dataIndex: 'score',
      key: 'score',
      render: (_, r) => (
        <Text style={{ color: r.isPass ? '#47B881' : '#f95f5b' }}>
          {r.score}
        </Text>
      ),
    },
    {
      title: tNow('misc.ketQua'),
      key: 'result',
      render: (_, r) => (
        <Text style={{ color: r.isPass ? '#47B881' : '#f95f5b' }}>
          {r.isPass ? 'Pass' : 'Fail'}
        </Text>
      ),
    },
    {
      title: tNow('misc.ngayLam'),
      key: 'createdAt',
      render: (_, r) => (
        <Text>{dayjs(r.createdAt).format('HH:mm DD/MM/YYYY')}</Text>
      ),
    },
  ];

  useEffect(() => {
    if (divRef.current) setHeight(divRef.current.offsetHeight * 3);
  }, []);

  const { Search } = Input;
  const title = listItem.map(item => item.name)[0];
  return (
    <View style={styles.container}>
      <AppHeader title={title} />
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          marginBottom: 16,
        }}>
        <Search
          placeholder={tNow('misc.timKiemTheoTenNguoi')}
          onSearch={search}
          style={{ width: '50%' }}
        />
      </View>

      <View ref={divRef} style={{ flex: 1 }}>
        <Table
          scroll={{ y: height - 100 }}
          columns={columns}
          dataSource={listItem}
          rowKey="_id"
          pagination={{
            current: currentData?.pageNum,
            pageSize: currentData?.pageSize,
            total: currentData?.totalRecords,
            showSizeChanger: false,
          }}
          style={{ cursor: 'pointer' }}
          onChange={pagination => {
            fetchData({ pageNum: pagination.current, replace: true });
          }}
        />
      </View>
    </View>
  );
};

export default ResultTestHistoryPage;
