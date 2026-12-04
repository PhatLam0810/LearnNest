'use client';
import React from 'react';
import { Progress } from 'antd';
import { MyCourseItem } from '~mdDashboard/redux/RTKQuery/types';
import LessonThumbnail from '~mdDashboard/components/LessonThumbnail';
import './styles.scss';

import { tNow } from '@/i18n';
interface CourseItemProps {
  course: MyCourseItem;
  formatRelativeTime: (date: string) => string;
  onNavigate: (url: string) => void; // Dùng callback thay vì truyền nguyên cả object router vào
}

export const CourseItem: React.FC<CourseItemProps> = React.memo(
  ({ course, formatRelativeTime, onNavigate }) => {
    const handleItemClick = () => {
      const currentLessonId = course?.lessonId;
      const currentSubLessonId = course?.lastSubLessonId || 'first-lesson';

      if (!currentLessonId) {
        return;
      }

      onNavigate(
        `/dashboard/home/lesson/moduleDetail?lessonId=${currentLessonId}&subLessonId=${currentSubLessonId}`,
      );
    };

    return (
      <div
        className="course-item"
        onClick={handleItemClick}
        role="button"
        tabIndex={0}
        onKeyDown={e => {
          if (e.key === 'Enter') handleItemClick();
        }}>
        <div className="course-thumb-wrap">
          <LessonThumbnail
            thumbnail={course?.thumbnail}
            width={120}
            height={68}
          />
        </div>

        <div className="course-info">
          <h4 className="course-title">{course?.lessonName}</h4>
          <span className="course-time">
            {tNow('ui.studiedAgo', {
              ago:
                typeof formatRelativeTime === 'function'
                  ? formatRelativeTime(course?.lastStudiedAt)
                  : tNow('ui.recently'),
            })}
          </span>
          <div className="course-progress-bar">
            <Progress
              percent={course?.progress}
              size="small"
              status="active"
              strokeColor="green"
            />
          </div>
        </div>
      </div>
    );
  },
);

CourseItem.displayName = 'CourseItem';
export default CourseItem;
