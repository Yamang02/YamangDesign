import '@yamang/design/experimental/styles/tokens.css';
import '@yamang/design/experimental/styles/recipes.css';
import '@yamang/design/experimental/styles/compositions.css';
import type { ReactNode } from 'react';
import { recipeMetadata } from '@yamang/design/experimental/recipes';
import { Badge as WorkbenchBadge } from '../../components/Badge';
import { Button as WorkbenchButton } from '../../components/Button';
import { Card as WorkbenchCard } from '../../components/Card';
import { Input as WorkbenchInput } from '../../components/Input';
import { resolveSpecimenTheme } from '../integration-model';
import styles from './pattern-migration-specimen.module.css';

const specimenTheme = resolveSpecimenTheme();

function ComparisonPair({
  title,
  workbench,
  recipe,
}: Readonly<{
  title: string;
  workbench: ReactNode;
  recipe: ReactNode;
}>) {
  const titleId = `pattern-${title.toLowerCase().replace(/[^a-z0-9]+/gu, '-')}`;
  return (
    <section className={styles.comparison} aria-labelledby={`${titleId}-title`}>
      <h2 id={`${titleId}-title`}>{title}</h2>
      <div className={styles.columns}>
        <div className={styles.sample}>
          <h3>기존 Workbench</h3>
          <div className={styles.stage}>{workbench}</div>
        </div>
        <div className={styles.sample}>
          <h3>Package Recipe</h3>
          <div className={styles.stage}>{recipe}</div>
        </div>
      </div>
    </section>
  );
}

export function PatternMigrationSpecimen() {
  const button = recipeMetadata.button;
  const card = recipeMetadata.card;
  const badge = recipeMetadata.badge;
  const input = recipeMetadata.input;
  const link = recipeMetadata.link;

  return (
    <main
      className={styles.page}
      data-p14-pattern-migration="true"
      data-ds-theme={specimenTheme.themeId}
      data-ds-mode={specimenTheme.modeId}
    >
      <style>{specimenTheme.cssText}</style>
      <header className={styles.header}>
        <p className={styles.eyebrow}>E33 · P14 · Pattern migration</p>
        <h1>Workbench 표현과 Package Recipe 비교</h1>
        <p>
          동일한 Slice Theme scope에서 기존 Workbench CSS Module과 Package CSS를 나란히 표시합니다.
          상호작용과 React props는 Workbench 소유이며 Package 쪽은 Native HTML과 Recipe class를 사용합니다.
        </p>
      </header>

      <ComparisonPair
        title="button"
        workbench={<WorkbenchButton variant="primary" size="md">프로젝트 보기</WorkbenchButton>}
        recipe={(
          <button
            type="button"
            className={button.rootClassName}
            data-variant-appearance="filled"
            data-variant-size="md"
            data-p14-probe="package-button"
          >
            프로젝트 보기
          </button>
        )}
      />

      <ComparisonPair
        title="card"
        workbench={(
          <div className={styles.variantSet}>
            {(['elevated', 'outlined', 'flat'] as const).map((variant) => (
              <WorkbenchCard key={variant} variant={variant} padding="none">
                <WorkbenchCard.Header>Project Atlas · {variant}</WorkbenchCard.Header>
                <WorkbenchCard.Body>프로젝트의 핵심 내용을 요약합니다.</WorkbenchCard.Body>
                <WorkbenchCard.Footer>2026 · Portfolio</WorkbenchCard.Footer>
              </WorkbenchCard>
            ))}
          </div>
        )}
        recipe={(
          <div className={styles.variantSet}>
            {(['elevated', 'outlined', 'flat'] as const).map((surface) => (
              <article
                key={surface}
                className={card.rootClassName}
                data-variant-emphasis="default"
                data-variant-surface={surface}
                data-variant-padding="none"
                data-p14-probe={`package-card-${surface}`}
              >
                <h3
                  className="ds-card__header"
                  data-p14-probe={surface === 'elevated' ? 'package-card-header' : undefined}
                >
                  Project Atlas · {surface}
                </h3>
                <div className="ds-card__body">프로젝트의 핵심 내용을 요약합니다.</div>
                <footer className="ds-card__footer">2026 · Portfolio</footer>
              </article>
            ))}
          </div>
        )}
      />

      <ComparisonPair
        title="badge"
        workbench={<WorkbenchBadge variant="primary" size="sm">TypeScript</WorkbenchBadge>}
        recipe={(
          <span className={badge.rootClassName} data-p14-probe="package-badge">
            TypeScript
          </span>
        )}
      />

      <ComparisonPair
        title="input"
        workbench={(
          <WorkbenchInput
            id="p14-workbench-input"
            label="프로젝트 이름"
            variant="outline"
            size="md"
            defaultValue="Project Atlas"
          />
        )}
        recipe={(
          <div className={styles.field}>
            <label className={styles.fieldLabel} htmlFor="p14-package-input">프로젝트 이름</label>
            <input
              id="p14-package-input"
              className={input.rootClassName}
              data-variant-size="md"
              data-variant-appearance="outline"
              data-p14-probe="package-input"
              defaultValue="Project Atlas"
            />
          </div>
        )}
      />

      <ComparisonPair
        title="input · flushed"
        workbench={(
          <WorkbenchInput
            id="p14-workbench-flushed-input"
            label="프로젝트 검색"
            variant="flushed"
            size="md"
            defaultValue="YamangDesign"
          />
        )}
        recipe={(
          <div className={styles.field}>
            <label className={styles.fieldLabel} htmlFor="p14-package-flushed-input">프로젝트 검색</label>
            <input
              id="p14-package-flushed-input"
              className={input.rootClassName}
              data-variant-size="md"
              data-variant-appearance="flushed"
              data-p14-probe="package-input-flushed"
              defaultValue="YamangDesign"
            />
          </div>
        )}
      />

      <ComparisonPair
        title="input · flushed error"
        workbench={(
          <WorkbenchInput
            id="p14-workbench-flushed-error"
            label="프로젝트 검색"
            variant="flushed"
            size="md"
            isError
            errorMessage="검색어를 확인해 주세요."
          />
        )}
        recipe={(
          <div className={styles.field}>
            <label className={styles.fieldLabel} htmlFor="p14-package-flushed-error">프로젝트 검색</label>
            <input
              id="p14-package-flushed-error"
              className={input.rootClassName}
              data-variant-size="md"
              data-variant-appearance="flushed"
              data-state-invalid="true"
              aria-invalid="true"
              data-p14-probe="package-input-flushed-invalid"
            />
            <span className={styles.fieldError}>검색어를 확인해 주세요.</span>
          </div>
        )}
      />

      <ComparisonPair
        title="link"
        workbench={<p className={styles.noCounterpart}>재사용 가능한 Workbench Link 컴포넌트/CSS Module 없음</p>}
        recipe={(
          <a
            className={link.rootClassName}
            data-variant-appearance="inline"
            href="#link"
            data-p14-probe="package-link"
          >
            프로젝트 세부 정보
          </a>
        )}
      />

      <section className={styles.note} aria-labelledby="scope-note-title">
        <h2 id="scope-note-title">비교 범위</h2>
        <p>
          기존 Button, Card, Badge, Input의 컴포넌트 동작은 이 페이지의 Workbench 쪽에서 그대로 사용합니다.
          Link는 Package Recipe만 존재하므로 기존 재사용 컴포넌트와의 1:1 비교 대상이 없습니다.
        </p>
      </section>
    </main>
  );
}
