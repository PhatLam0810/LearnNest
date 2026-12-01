import { getYouTubeThumbnail } from '@utils/youtube';
import Image from 'next/image';
import React from 'react';

type LessonThumbnailProps = {
  thumbnail?: string;
  width?: number;
  height?: number;
  // Khung lớn (trang chi tiết khóa học) cần ảnh to hơn mặc định 400px, nếu
  // không Next tải ảnh nhỏ rồi phóng lên -> mờ.
  sizes?: string;
};

const LessonThumbnail: React.FC<LessonThumbnailProps> = ({
  thumbnail,
  width = undefined,
  height = undefined,
  sizes = '(max-width: 768px) 100vw, 400px',
}) => {
  const isYoutube = thumbnail?.includes('youtube.com');
  const resolvedSrc = thumbnail
    ? isYoutube
      ? getYouTubeThumbnail(thumbnail)
      : thumbnail
    : '/images/ImageVideo.webp';

  if (width && height) {
    return (
      <Image
        src={resolvedSrc}
        alt="Lesson thumbnail"
        width={width}
        height={height}
        style={{ objectFit: 'cover' }}
        unoptimized
      />
    );
  }

  return (
    <Image
      fill
      src={resolvedSrc}
      alt="Lesson thumbnail"
      sizes={sizes}
      style={{ objectFit: 'cover' }}
    />
  );
};

export default LessonThumbnail;
