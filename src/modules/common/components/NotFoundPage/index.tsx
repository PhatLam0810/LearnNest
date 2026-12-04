'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Image, Text, View } from 'react-native-web';
import { useResponsive } from '@/styles/responsive';
import styles from './styles';
import { tNow } from '@/i18n';

interface SuggestedLink {
  label: string;
  href: string;
}

const suggestedLinks: SuggestedLink[] = [
  {
    get label() {
      return tNow('misc.khoaHocCuaToi');
    },
    href: '/dashboard/my-courses',
  },
  {
    get label() {
      return tNow('misc.thucHanhMos');
    },
    href: '/dashboard/practice',
  },
  {
    get label() {
      return tNow('misc.thuVienTaiLieu');
    },
    href: '/dashboard/library',
  },
];

const NotFoundPage: React.FC = () => {
  const { isMobile } = useResponsive();
  const [isHeaderHomeHover, setIsHeaderHomeHover] = useState(false);
  const [isPrimaryHover, setIsPrimaryHover] = useState(false);
  const [isSecondaryHover, setIsSecondaryHover] = useState(false);
  const [hoveredLinkHref, setHoveredLinkHref] = useState<string | null>(null);

  return (
    <View style={styles.page}>
      <View style={[styles.header, isMobile && styles.headerMobile]}>
        <Link href="/" style={styles.logoLink}>
          <View style={styles.logoGroup}>
            <View
              style={[
                styles.logoImageWrap,
                isMobile && styles.logoImageWrapMobile,
              ]}>
              <Image
                source={{ uri: '/images/LogoVhu.png' }}
                style={styles.logoImage}
                resizeMode="contain"
              />
            </View>
            <Text style={[styles.logoText, isMobile && styles.logoTextMobile]}>
              LearnNest
            </Text>
          </View>
        </Link>

        <Link
          href="/"
          style={styles.headerHomeLink}
          onMouseEnter={() => setIsHeaderHomeHover(true)}
          onMouseLeave={() => setIsHeaderHomeHover(false)}>
          <View
            style={[
              styles.headerHomeButton,
              isMobile && styles.headerHomeButtonMobile,
              isHeaderHomeHover && styles.headerHomeButtonHover,
            ]}>
            <Text style={styles.headerHomeButtonText}>
              {tNow('misc.veTrangChu')}
            </Text>
          </View>
        </Link>
      </View>

      <View style={styles.body}>
        <View style={[styles.grid, isMobile && styles.gridMobile]}>
          <View style={styles.leftCol}>
            <Text style={styles.eyebrow}>{tNow('misc.loi404')}</Text>

            <View style={styles.titleGroup}>
              <Text style={[styles.h1, isMobile && styles.h1Mobile]}>
                {tNow('misc.khongTimThayTrangBan')}
              </Text>
              <Text style={styles.description}>
                {tNow('misc.duongDanCoTheDa')}
              </Text>
            </View>

            <View style={styles.buttonRow}>
              <Link
                href="/"
                style={styles.primaryLink}
                onMouseEnter={() => setIsPrimaryHover(true)}
                onMouseLeave={() => setIsPrimaryHover(false)}>
                <View
                  style={[
                    styles.primaryButton,
                    isPrimaryHover && styles.primaryButtonHover,
                  ]}>
                  <Text style={styles.primaryButtonText}>
                    {tNow('misc.veTrangChu')}
                  </Text>
                </View>
              </Link>

              <Link
                href="/dashboard/lesson"
                style={styles.secondaryLink}
                onMouseEnter={() => setIsSecondaryHover(true)}
                onMouseLeave={() => setIsSecondaryHover(false)}>
                <View
                  style={[
                    styles.secondaryButton,
                    isSecondaryHover && styles.secondaryButtonHover,
                  ]}>
                  <Text style={styles.secondaryButtonText}>
                    {tNow('misc.xemKhoaHoc')}
                  </Text>
                </View>
              </Link>
            </View>

            <View style={styles.linksBlock}>
              <Text style={styles.linksLabel}>
                {tNow('misc.coTheBanDangTim')}
              </Text>
              <View style={styles.linksList}>
                {suggestedLinks.map(link => (
                  <Link
                    key={link.href}
                    href={link.href}
                    style={styles.suggestedLink}
                    onMouseEnter={() => setHoveredLinkHref(link.href)}
                    onMouseLeave={() => setHoveredLinkHref(null)}>
                    <Text
                      style={[
                        styles.linkItem,
                        hoveredLinkHref === link.href && styles.linkItemHover,
                      ]}>
                      {link.label}
                    </Text>
                  </Link>
                ))}
              </View>
            </View>
          </View>

          <View style={styles.rightCol}>
            <View style={[styles.circle, isMobile && styles.circleMobile]}>
              <Text
                style={[styles.bigNumber, isMobile && styles.bigNumberMobile]}>
                404
              </Text>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>{tNow('misc.canHoTroLienHe')}</Text>
      </View>
    </View>
  );
};

export default NotFoundPage;
