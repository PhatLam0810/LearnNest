'use client';

import React, { Suspense, useState, useCallback, useEffect } from 'react';
import {
  Layout,
  Button,
  Dropdown,
  Space,
  Drawer,
  Grid,
  GetProp,
  MenuProps,
  Badge,
  Empty,
} from 'antd';
import {
  MenuOutlined,
  UserOutlined,
  LogoutOutlined,
  ControlOutlined,
  BookOutlined,
  BellOutlined,
  FileTextOutlined,
  StarOutlined,
  QuestionCircleOutlined,
  TrophyOutlined,
  BarChartOutlined,
  CarryOutOutlined,
} from '@components/AppIcon';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import './styles.scss';
import { useDispatch } from 'react-redux';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';

import { authAction } from '~mdAuth/redux';
import { useAppSelector } from '@redux';
import UserAvatar from '@components/UserAvatar';
import PremiumBadge from '@components/PremiumBadge';
import { asButton } from '@/utils/asButton';
import AdminNav from '@/app/dashboard/admin/AdminNav';
import SearchBar from '@components/SearchContext/SearchBar';
import { formatRelativeTime } from '@/utils/time';
import CourseItem from '@/components/CourseItem';
import LessonThumbnail from '~mdDashboard/components/LessonThumbnail';
import { useSocket } from '@hooks/useSocket';
import { dashboardQuery } from '~mdDashboard/redux';
import { NotificationItem } from '~mdDashboard/redux/RTKQuery/types';

import { useT } from '@/i18n/LangProvider';
import LangToggle from '@components/LangToggle';
dayjs.extend(relativeTime);

const { Header } = Layout;
const { useBreakpoint } = Grid;
type MenuItem = GetProp<MenuProps, 'items'>[number];
// Màu chấm "chưa đọc" theo loại thông báo (token, không hex).
const NOTIF_DOT_COLOR: Record<string, string> = {
  COMMENT_REPLY: 'var(--color-vhu-primary)',
  NEW_QUESTION: 'var(--color-vhu-primary)',
  FEEDBACK_NEW: 'var(--color-vhu-primary)',
  FEEDBACK_REPLIED: 'var(--color-vhu-primary)',
  NEW_COURSE: 'var(--color-success)',
  COURSE_COMPLETED: 'var(--color-success)',
  STUDY_REMINDER: 'var(--color-warning)',
  RETRY_REMINDER: 'var(--color-warning)',
  VIOLATION_REPORT: 'var(--color-error)',
};

const HeaderLayout: React.FC = ({}) => {
  const screens = useBreakpoint();
  const t = useT();
  const pathname = usePathname();
  const dispatch = useDispatch();
  const [isCoursesDropdownOpen, setIsCoursesDropdownOpen] = useState(false);

  const userProfile = useAppSelector(
    state => state.authReducer.tokenInfo?.userProfile,
  );
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const isLessonPage = pathname.startsWith('/dashboard/lesson');
  const isLibraryPage = pathname.startsWith('/dashboard/library');
  const userId = userProfile?._id || null;
  const isAdmin = userProfile?.role?.level <= 2;
  const isHomePage = pathname.startsWith('/dashboard/home');
  const isMyCoursesPage = pathname === '/dashboard/my-courses';

  const {
    data: myCourses,
    isFetching: loadingCourses,
    refetch: fetchMyCourses,
  } = dashboardQuery.useGetMyCoursesQuery(userId || '', { skip: !userId });

  const socket = useSocket();
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  // Chuông chỉ hiện tối đa 10 thông báo mới nhất - xem đầy đủ (mọi thông báo,
  // phân trang) thì qua trang riêng /dashboard/notifications (nút "Xem tất
  // cả" bên dưới), không tải thêm ngay trong dropdown nữa.
  const { data: notifData, refetch: refetchNotifications } =
    dashboardQuery.useGetNotificationsQuery({ limit: 10 }, { skip: !userId });
  const [markNotificationRead] =
    dashboardQuery.useMarkNotificationReadMutation();
  const [markAllNotificationsRead] =
    dashboardQuery.useMarkAllNotificationsReadMutation();
  const notifItems = notifData?.items || [];
  const unreadCount = notifData?.unreadCount || 0;

  useEffect(() => {
    if (!userId) return;
    const handleNewNotification = () => refetchNotifications();
    socket.on('NewNotification', handleNewNotification);
    return () => {
      socket.off('NewNotification', handleNewNotification);
    };
  }, [socket, userId, refetchNotifications]);

  const handleNavigate = useCallback(
    (url: string) => {
      setIsCoursesDropdownOpen(false);
      router.push(url);
    },
    [router],
  );

  const handleNotificationClick = useCallback(
    async (item: NotificationItem) => {
      setIsNotifOpen(false);
      if (!item.isRead) {
        try {
          await markNotificationRead(item._id).unwrap();
        } catch {}
      }
      if (item.link) router.push(item.link);
    },
    [markNotificationRead, router],
  );

  const handleMarkAllRead = useCallback(
    async (e: React.MouseEvent) => {
      e.stopPropagation();
      try {
        await markAllNotificationsRead().unwrap();
      } catch {}
    },
    [markAllNotificationsRead],
  );

  const handleSeeAllNotifications = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      setIsNotifOpen(false);
      router.push('/dashboard/notifications');
    },
    [router],
  );

  const renderNotificationDropdown = () => (
    <div className="notification-dropdown-panel">
      <div className="dropdown-header">
        <h3>
          {t('shell.notifications')}
          {unreadCount > 0 ? ` (${unreadCount})` : ''}
        </h3>
        {unreadCount > 0 && (
          <span className="see-all-btn" onClick={handleMarkAllRead}>
            {t('shell.markAllRead')}
          </span>
        )}
      </div>
      <div className="dropdown-body">
        {notifItems.length === 0 ? (
          <div className="notification-empty">{t('shell.noNotifications')}</div>
        ) : (
          notifItems.map(item => (
            <div
              key={item._id}
              className={`notification-item${item.isRead ? '' : ' unread'}`}
              onClick={() => handleNotificationClick(item)}>
              <span
                className="notification-dot"
                aria-hidden="true"
                style={{
                  visibility: item.isRead ? 'hidden' : 'visible',
                  backgroundColor:
                    NOTIF_DOT_COLOR[item.type] ?? 'var(--color-vhu-primary)',
                }}
              />
              <div className="notification-text">
                <div className="notification-title">
                  {item.isRead ? (
                    ''
                  ) : (
                    <span className="sr-only">{t('shell.unreadPrefix')}</span>
                  )}
                  {item.title}
                </div>
                {item.body && (
                  <div className="notification-body">{item.body}</div>
                )}
                <div className="notification-time">
                  {dayjs(item.createdAt).fromNow()}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
      {!!notifItems.length && (
        <div
          className="notification-see-all"
          onClick={handleSeeAllNotifications}>
          {t('shell.seeAll')}
        </div>
      )}
    </div>
  );

  const handleDropdownOpenChange = (visible: boolean) => {
    if (isMyCoursesPage) return;
    setIsCoursesDropdownOpen(visible);
    if (visible) fetchMyCourses();
  };

  const renderMyCoursesDropdown = () => (
    <div className="my-courses-dropdown-panel">
      <div className="dropdown-header">
        <h3>{t('shell.myCourses')}</h3>
        <span
          className="see-all-btn"
          onClick={() => handleNavigate('/dashboard/my-courses')}>
          {t('shell.seeAll')}
        </span>
      </div>
      <div className="dropdown-body">
        {loadingCourses ? (
          <div className="loading-state">{t('shell.loading')}</div>
        ) : !Array.isArray(myCourses) || myCourses.length === 0 ? (
          <div className="empty-state">{t('shell.noCourses')}</div>
        ) : (
          myCourses
            .filter(course => course && course.lessonId)
            .map(course => (
              <CourseItem
                key={course.lessonId}
                course={course}
                formatRelativeTime={formatRelativeTime}
                onNavigate={handleNavigate}
              />
            ))
        )}
      </div>
    </div>
  );

  const homeHref = isAdmin ? '/dashboard/admin' : '/dashboard/home';

  const menuItemsUser = [
    ...(isAdmin
      ? [
          {
            key: 'admin',
            label: t('shell.admin'),
            icon: <ControlOutlined />,
            onClick: () => router.push('/dashboard/admin/'),
          },
        ]
      : [
          {
            key: 'my-notes',
            label: t('shell.myNotes'),
            icon: <FileTextOutlined />,
            onClick: () => router.push('/dashboard/my-notes'),
          },
          {
            key: 'saved',
            label: t('shell.saved'),
            icon: <StarOutlined />,
            onClick: () => router.push('/dashboard/saved'),
          },
          {
            key: 'my-qa',
            label: t('shell.myQa'),
            icon: <QuestionCircleOutlined />,
            onClick: () => router.push('/dashboard/my-qa'),
          },
          {
            key: 'my-assignments',
            label: t('shell.assignments'),
            icon: <CarryOutOutlined />,
            onClick: () => router.push('/dashboard/my-assignments'),
          },
          {
            key: 'achievements',
            label: t('shell.achievements'),
            icon: <TrophyOutlined />,
            onClick: () => router.push('/dashboard/achievements'),
          },
          {
            key: 'leaderboard',
            label: t('shell.leaderboard'),
            icon: <BarChartOutlined />,
            onClick: () => router.push('/dashboard/leaderboard'),
          },
        ]),

    {
      key: 'profile',
      label: t('shell.settings'),
      icon: <UserOutlined />,
      onClick: () => router.push('/dashboard/profile'),
    },

    {
      key: 'logout',
      label: t('shell.logout'),
      icon: <LogoutOutlined />,
      onClick: () => dispatch(authAction.logout()),
    },
  ];

  return (
    <>
      <Header className="app-header">
        <div className="header-container">
          {/* LEFT */}
          <div className="header-left">
            {!screens.md && (
              <Button
                type="text"
                icon={<MenuOutlined />}
                aria-label={t('shell.openNav')}
                onClick={() => setOpen(true)}
              />
            )}

            {/* LOGO */}
            <div
              className="header-logo"
              {...asButton(() => router.push(homeHref), t('shell.goHome'))}
              onClick={() => router.push(homeHref)}>
              <div className="header-logo-image-wrap">
                <Image
                  src="/images/LogoVhu.png"
                  alt="logo"
                  width={40}
                  height={40}
                  className="header-logo-image"
                />
              </div>

              {screens.sm && (
                <span className="header-logo-text">LearnNest</span>
              )}
            </div>

            {/* SEARCH */}
          </div>
          <div className="header-search">
            {(isLessonPage || isLibraryPage) && <SearchBar />}
          </div>

          {/* RIGHT */}
          <Space size={16}>
            {screens.sm && !isAdmin && (
              <Dropdown
                open={isCoursesDropdownOpen}
                trigger={['click']}
                popupRender={renderMyCoursesDropdown}
                placement="bottomRight"
                onOpenChange={handleDropdownOpenChange}>
                <Button
                  type="text"
                  className="my-courses-nav-btn"
                  disabled={isMyCoursesPage}
                  title={isMyCoursesPage ? t('shell.onMyCoursesPage') : ''}>
                  {t('shell.myCourses')}
                </Button>
              </Dropdown>
            )}
            {userId && (
              <Dropdown
                open={isNotifOpen}
                trigger={['click']}
                popupRender={renderNotificationDropdown}
                placement="bottomRight"
                onOpenChange={setIsNotifOpen}>
                <Badge
                  className="notification-badge"
                  count={unreadCount}
                  overflowCount={99}
                  offset={[-4, 6]}>
                  <Button
                    type="text"
                    icon={<BellOutlined size={22} strokeWidth={1.8} />}
                    aria-label={
                      unreadCount > 0
                        ? t('shell.notificationsUnread', { count: unreadCount })
                        : t('shell.notifications')
                    }
                    className="notification-bell-btn"
                  />
                </Badge>
              </Dropdown>
            )}
            {!isAdmin && <LangToggle />}
            {!isAdmin && <PremiumBadge />}
            <Dropdown
              trigger={['hover', 'click']}
              menu={{ items: menuItemsUser }}>
              {/* Nút thật để Tab focus được và Enter/Space mở menu. */}
              <button
                type="button"
                aria-label={t('shell.accountMenu')}
                aria-haspopup="menu"
                style={{
                  display: 'flex',
                  padding: 0,
                  border: 0,
                  borderRadius: '50%',
                  background: 'none',
                  cursor: 'pointer',
                }}>
                <UserAvatar
                  size={screens.md ? 42 : 36}
                  avatar={userProfile?.avatar}
                  fullName={userProfile?.fullName}
                  seed={userProfile?._id}
                  className="header-avatar"
                />
              </button>
            </Dropdown>
          </Space>
        </div>
      </Header>

      {/* MOBILE DRAWER */}
      <Drawer
        placement="left"
        open={open}
        onClose={() => setOpen(false)}
        width={260}
        styles={{ body: { padding: 0 } }}>
        {/* .ant-drawer-body mặc định padding 24px, cộng dồn với padding
            riêng của .drawer-header (20px) / .drawer-content (16px) bên
            dưới -> lề đôi. Bỏ padding mặc định, để 2 khối tự kiểm soát. */}
        <div className="drawer-header">
          <Image
            src="/images/LogoVhu.png"
            alt="logo"
            width={40}
            height={40}
            className="drawer-logo"
          />

          <span className="drawer-title">LearnNest</span>
        </div>

        <div className="drawer-content">
          {isAdmin && (
            <Suspense fallback={null}>
              <AdminNav onNavigate={() => setOpen(false)} />
            </Suspense>
          )}
          {!isAdmin && (
            <>
              <Button block onClick={() => router.push('/dashboard/home')}>
                {t('shell.home')}
              </Button>
              <Button
                block
                onClick={() => {
                  setOpen(false);
                  router.push('/dashboard/lesson');
                }}>
                {t('shell.courses')}
              </Button>
              <Button
                block
                onClick={() => {
                  setOpen(false);
                  router.push('/dashboard/library');
                }}>
                {t('shell.library')}
              </Button>
              <Button
                block
                onClick={() => {
                  setOpen(false);
                  router.push('/dashboard/my-roadmap');
                }}>
                {t('shell.aiRoadmap')}
              </Button>
              <Button
                block
                onClick={() => {
                  setOpen(false);
                  router.push('/dashboard/practice');
                }}>
                {t('shell.mosPractice')}
              </Button>
            </>
          )}
          {!isAdmin && (
            <Button
              block
              onClick={() => {
                setOpen(false);
                router.push('/dashboard/my-courses');
              }}>
              {t('shell.myCourses')}
            </Button>
          )}
          {!isAdmin && (
            <Button
              block
              onClick={() => {
                setOpen(false);
                router.push('/dashboard/my-notes');
              }}>
              {t('shell.myNotes')}
            </Button>
          )}
          {!isAdmin && (
            <Button
              block
              onClick={() => {
                setOpen(false);
                router.push('/dashboard/saved');
              }}>
              {t('shell.saved')}
            </Button>
          )}
          {!isAdmin && (
            <Button
              block
              onClick={() => {
                setOpen(false);
                router.push('/dashboard/my-qa');
              }}>
              {t('shell.myQa')}
            </Button>
          )}
          {!isAdmin && (
            <Button
              block
              onClick={() => {
                setOpen(false);
                router.push('/dashboard/my-assignments');
              }}>
              {t('shell.assignments')}
            </Button>
          )}
          {!isAdmin && (
            <Button
              block
              onClick={() => {
                setOpen(false);
                router.push('/dashboard/achievements');
              }}>
              {t('shell.achievements')}
            </Button>
          )}
          {!isAdmin && (
            <Button
              block
              onClick={() => {
                setOpen(false);
                router.push('/dashboard/leaderboard');
              }}>
              {t('shell.leaderboard')}
            </Button>
          )}
          {!isAdmin && (
            <Button
              block
              onClick={() => {
                setOpen(false);
                router.push('/dashboard/mock-exam/history');
              }}>
              {t('shell.mockHistory')}
            </Button>
          )}
          <Button
            block
            onClick={() => {
              setOpen(false);
              router.push('/dashboard/profile');
            }}>
            {t('shell.settings')}
          </Button>

          <Button danger block onClick={() => dispatch(authAction.logout())}>
            {t('shell.logout')}
          </Button>
        </div>
      </Drawer>
    </>
  );
};

export default HeaderLayout;
