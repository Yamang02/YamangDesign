import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Icon } from '../Icon';
import { HeaderNavItem } from './HeaderNavItem';
import { HeaderSettingsButton } from './HeaderSettingsButton';
import { navCategories } from '../../config/nav-categories';
import type { HeaderNavProps } from './HeaderNav.types';
import styles from './HeaderNav.module.css';

export function HeaderNav({ activePage, onSelect, onOpenSettings }: Readonly<HeaderNavProps>) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const activeCategory = navCategories.find((category) => (
    onSelect && activePage
      ? category.id === activePage || category.items?.some((item) => item.id === activePage)
      : isActivePath(location.pathname, category.path)
  ));

  useEffect(() => {
    if (!mobileOpen) return;
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [mobileOpen]);

  const handleNavigate = (path: string, pageId: string) => {
    if (onSelect) onSelect(pageId);
    else navigate(path);
    setMobileOpen(false);
  };

  return (
    <nav className={styles.nav} aria-label="주 메뉴" data-shell>
      <button
        type="button"
        className={styles.hamburger}
        onClick={() => setMobileOpen((isOpen) => !isOpen)}
        aria-label={mobileOpen ? '메뉴 닫기' : '메뉴 열기'}
        aria-expanded={mobileOpen}
        aria-controls="shell-nav-menu"
      >
        <Icon name={mobileOpen ? 'close' : 'menu'} size="md" />
      </button>

      <div
        id="shell-nav-menu"
        className={`${styles.navItems} ${mobileOpen ? styles.navItemsOpen : ''}`}
      >
        <div className={styles.levelZero} aria-label="주요 영역">
          {navCategories.map((category) => (
            <HeaderNavItem
              key={category.id}
              icon={<Icon name={category.icon} library={category.iconLibrary} size="md" />}
              label={category.label}
              active={activeCategory?.id === category.id}
              onClick={() => handleNavigate(category.path, category.id)}
            />
          ))}
        </div>

        {activeCategory?.items && (
          <div className={styles.levelOne} aria-label={`${activeCategory.label} 하위 메뉴`}>
            {activeCategory.items.map((item) => {
              const isActive = onSelect && activePage
                ? activePage === item.id
                : location.pathname === item.path;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`${styles.levelOneItem} ${isActive ? styles.levelOneItemActive : ''}`}
                  onClick={() => handleNavigate(item.path, item.id)}
                  aria-current={isActive ? 'page' : undefined}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        )}

        <div className={styles.settings}>
          <HeaderSettingsButton onOpenSettings={() => {
            onOpenSettings?.();
            setMobileOpen(false);
          }} />
        </div>
      </div>
    </nav>
  );
}

function isActivePath(currentPath: string, categoryPath: string): boolean {
  if (categoryPath === '/') return currentPath === '/';
  return currentPath === categoryPath || currentPath.startsWith(`${categoryPath}/`);
}
