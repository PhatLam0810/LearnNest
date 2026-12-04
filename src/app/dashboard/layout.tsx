'use client';
import React, { Suspense, useEffect, useState } from 'react';
import { GetProp, Grid, Layout, Menu, MenuProps } from 'antd';
import { usePathname, useRouter } from 'next/navigation';
import {
  BookOpenOutlined,
  FileTextOutlined,
  HomeOutlined,
  IdcardOutlined,
  LeftOutlined,
  LibraryOutlined,
  RightOutlined,
  RocketOutlined,
  StarFilled,
} from '@components/AppIcon';
import UpgradeModal from '@components/UpgradeModal';
import './styles.css';
import { useAppSelector } from '@redux';
import { ScrollView, Text, View } from 'react-native-web';
import styles from './styles';
import HeaderLayout from '@components/HeaderLayout';
import { SearchProvider } from '@components/SearchContext';
import { asButton } from '@/utils/asButton';
import AdminNav from './admin/AdminNav';

import { useT } from '@/i18n/LangProvider';
// Trang chỉ dành cho học viên: admin mở (kể cả gõ thẳng URL) sẽ bị đưa về khu
// Quản trị. So khớp CHÍNH XÁC nên trang con (xem thử bài học, bài thực hành)
// admin vẫn mở được từ các link trong khu Quản trị.
const STUDENT_ONLY_ROUTES = [
  '/dashboard/home',
  '/dashboard/lesson',
  '/dashboard/library',
  '/dashboard/practice',
  '/dashboard/my-courses',
  '/dashboard/my-roadmap',
  '/dashboard/premium',
  '/dashboard/my-notes',
  '/dashboard/saved',
  '/dashboard/my-qa',
  '/dashboard/my-assignments',
  '/dashboard/achievements',
  '/dashboard/leaderboard',
  '/dashboard/mock-exam/history',
];

const { Sider, Content } = Layout;
type MenuItem = GetProp<MenuProps, 'items'>[number];
export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { useBreakpoint } = Grid;
  const t = useT();
  const screens = useBreakpoint();
  const [collapsed, setCollapsed] = useState(false);

  const onClickItem = (item: string) => {
    router.replace(item);
  };
  const { userProfile } =
    useAppSelector(state => state.authReducer.tokenInfo) || {};
  const isAdmin = userProfile?.role?.level <= 2;

  // Trước đây các trang /dashboard/admin/* chỉ ẩn link trong menu chứ không
  // chặn truy cập trực tiếp bằng URL - học viên thường gõ thẳng link vẫn
  // vào được (dữ liệu rỗng vì BE từ chối, nhưng khung trang admin vẫn hiện
  // ra). Chờ userProfile tải xong (tránh đá nhầm admin thật lúc mới load
  // trang) rồi mới quyết định chặn.
  const isBlockedAdminRoute =
    pathname.startsWith('/dashboard/admin') && !!userProfile && !isAdmin;

  const isBlockedStudentRoute =
    isAdmin && STUDENT_ONLY_ROUTES.includes(pathname);

  useEffect(() => {
    if (isBlockedAdminRoute) {
      router.replace('/dashboard/home');
    } else if (isBlockedStudentRoute) {
      router.replace('/dashboard/admin');
    }
  }, [isBlockedAdminRoute, isBlockedStudentRoute, router]);

  const isHomeSelected = pathname === '/dashboard/home';
  const isLessonSelected = pathname === '/dashboard/lesson';
  const isLibrarySelected = pathname === '/dashboard/library';
  const isPracticeSelected = pathname.startsWith('/dashboard/practice');
  const isMyCoursesSelected = pathname === '/dashboard/my-courses';
  const isMyRoadmapSelected = pathname === '/dashboard/my-roadmap';
  const isPremiumSelected = pathname === '/dashboard/premium';

  const menuItems: MenuItem[] = [
    {
      key: 'Overview',
      label: 'OVERVIEW',
      type: 'group',
      children: [
        {
          key: '/dashboard/home',
          label: t('shell.home'),
          icon: (
            <HomeOutlined
              size={20}
              hoverMorph={false}
              color={isHomeSelected ? '#ffffff' : '#000000'}
              activeColor={isHomeSelected ? '#ffffff' : '#000000'}
              hoverColor={isHomeSelected ? '#ffffff' : '#000000'}
            />
          ),
        },
        {
          key: '/dashboard/lesson',
          label: t('shell.courses'),
          icon: (
            <BookOpenOutlined
              size={20}
              hoverMorph={false}
              color={isLessonSelected ? '#ffffff' : '#000000'}
              activeColor={isLessonSelected ? '#ffffff' : '#000000'}
              hoverColor={isLessonSelected ? '#ffffff' : '#000000'}
            />
          ),
        },
        {
          key: '/dashboard/library',
          label: t('shell.library'),
          icon: (
            <LibraryOutlined
              size={20}
              hoverMorph={false}
              color={isLibrarySelected ? '#ffffff' : '#000000'}
              activeColor={isLibrarySelected ? '#ffffff' : '#000000'}
              hoverColor={isLibrarySelected ? '#ffffff' : '#000000'}
            />
          ),
        },
        {
          key: '/dashboard/practice',
          label: t('shell.practice'),
          icon: (
            <FileTextOutlined
              size={20}
              hoverMorph={false}
              color={isPracticeSelected ? '#ffffff' : '#000000'}
              activeColor={isPracticeSelected ? '#ffffff' : '#000000'}
              hoverColor={isPracticeSelected ? '#ffffff' : '#000000'}
            />
          ),
        },
        {
          key: '/dashboard/my-courses',
          label: t('shell.overview'),
          icon: (
            <IdcardOutlined
              size={20}
              hoverMorph={false}
              color={isMyCoursesSelected ? '#ffffff' : '#000000'}
              activeColor={isMyCoursesSelected ? '#ffffff' : '#000000'}
              hoverColor={isMyCoursesSelected ? '#ffffff' : '#000000'}
            />
          ),
        },
        {
          key: '/dashboard/my-roadmap',
          label: t('shell.aiRoadmap'),
          icon: (
            <RocketOutlined
              size={20}
              hoverMorph={false}
              color={isMyRoadmapSelected ? '#ffffff' : '#000000'}
              activeColor={isMyRoadmapSelected ? '#ffffff' : '#000000'}
              hoverColor={isMyRoadmapSelected ? '#ffffff' : '#000000'}
            />
          ),
        },
        {
          key: '/dashboard/premium',
          label: 'Premium',
          icon: (
            <StarFilled
              size={20}
              hoverMorph={false}
              color={isPremiumSelected ? '#ffffff' : '#000000'}
              activeColor={isPremiumSelected ? '#ffffff' : '#000000'}
              hoverColor={isPremiumSelected ? '#ffffff' : '#000000'}
            />
          ),
        },
      ],
    },
  ];

  const sidebarContent = (
    <View style={styles.sider}>
      {/* Nút thu gọn / mở rộng Sidebar đặt ở trên đầu */}
      <View style={styles.sidebarHeader}>
        <View
          style={[
            styles.collapseToggleBtn,
            collapsed && styles.collapseToggleBtnCollapsed,
          ]}
          {...asButton(
            () => setCollapsed(!collapsed),
            collapsed ? t('shell.expandNav') : t('shell.collapseNav'),
          )}
          onClick={() => setCollapsed(!collapsed)}>
          {collapsed ? (
            <RightOutlined
              size={18}
              hoverMorph={false}
              color="#000000"
              hoverColor="var(--color-vhu-primary)"
            />
          ) : (
            <>
              <LeftOutlined
                size={16}
                hoverMorph={false}
                color="#000000"
                hoverColor="var(--color-vhu-primary)"
              />
              <Text style={styles.collapseToggleText}>
                {t('shell.collapse')}
              </Text>
            </>
          )}
        </View>
      </View>

      <ScrollView
        style={{ scrollbarWidth: 'none', flex: 1 }}
        contentContainerStyle={{
          flexGrow: 1,
          paddingBottom: 12,
          width: '100%',
          scrollbarWidth: 'none',
        }}>
        {isAdmin ? (
          // useSearchParams trong AdminNav cần Suspense khi prerender.
          <Suspense fallback={null}>
            <AdminNav collapsed={collapsed} />
          </Suspense>
        ) : (
          <Menu
            mode="inline"
            inlineCollapsed={collapsed}
            style={styles.menu}
            selectedKeys={[pathname]}
            items={menuItems}
            onClick={item => {
              onClickItem(item.key);
            }}
          />
        )}
      </ScrollView>
    </View>
  );

  const layout = (
    <Layout style={{ minHeight: '100vh', backgroundColor: '#fff' }}>
      <HeaderLayout />

      <Layout style={{ backgroundColor: '#f5f7fb' }}>
        {screens.md && (
          <Sider
            theme="light"
            width={isAdmin ? 264 : 130}
            collapsedWidth={68}
            collapsible
            trigger={null}
            collapsed={collapsed}
            onCollapse={value => setCollapsed(value)}
            style={styles.antSider}>
            {sidebarContent}
          </Sider>
        )}
        <Content style={styles.content}>
          {isBlockedAdminRoute || isBlockedStudentRoute ? null : children}
        </Content>
      </Layout>
    </Layout>
  );

  return (
    <SearchProvider>
      {layout}
      <UpgradeModal />
    </SearchProvider>
  );
}
