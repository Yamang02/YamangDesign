import { Link } from 'react-router-dom';
import styles from './ShellPages.module.css';

export interface ShellPageLink {
  readonly label: string;
  readonly path: string;
}

export function AreaLandingPage({
  title,
  description,
  links,
}: Readonly<{
  title: string;
  description: string;
  links: readonly ShellPageLink[];
}>) {
  return (
    <section className={styles.page}>
      <p className={styles.eyebrow}>Yamang Design</p>
      <h1 className={styles.title}>{title}</h1>
      <p className={styles.description}>{description}</p>
      <nav aria-label={`${title} pages`} className={styles.linkList}>
        {links.map((link) => (
          <Link key={link.path} className={styles.link} to={link.path}>
            {link.label}
          </Link>
        ))}
      </nav>
    </section>
  );
}

export function RouteNotice({ title, description }: Readonly<{ title: string; description: string }>) {
  return (
    <section className={styles.page}>
      <p className={styles.eyebrow}>Yamang Design</p>
      <h1 className={styles.title}>{title}</h1>
      <p className={styles.description}>{description}</p>
    </section>
  );
}

export function RouteNotFound() {
  return (
    <section className={styles.page}>
      <p className={styles.eyebrow}>404</p>
      <h1 className={styles.title}>페이지를 찾을 수 없습니다</h1>
      <p className={styles.description}>요청한 주소가 유효하지 않거나 이동되었습니다.</p>
      <nav aria-label="페이지 이동" className={styles.linkList}>
        <Link className={styles.link} to="/">Home</Link>
        <Link className={styles.link} to="/library">Library</Link>
      </nav>
    </section>
  );
}
