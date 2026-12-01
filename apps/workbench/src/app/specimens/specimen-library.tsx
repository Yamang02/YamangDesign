/** Slice Library detail and usage examples backed by package metadata and CSS. */
import '@yamang/design/experimental/styles/tokens.css';
import '@yamang/design/experimental/styles/recipes.css';
import '@yamang/design/experimental/styles/compositions.css';
import '@yamang/design/experimental/styles/content.css';
import { FieldError, Input as AriaInput, Label, TextField } from 'react-aria-components';
import { compositionMetadata } from '@yamang/design/experimental/composition';
import { contentMetadata } from '@yamang/design/experimental/content';
import { recipeMetadata } from '@yamang/design/experimental/recipes';
import { auditRecipeContrast, resolveSpecimenTheme } from './integration-model';
import styles from './specimen-library.module.css';

const recipeTheme = resolveSpecimenTheme();
const nestedTheme = resolveSpecimenTheme(1);
const contrastRows = auditRecipeContrast(recipeTheme.resolvedTheme);
const recipeEntries = Object.entries(recipeMetadata);
const cssImportLines = [
  "import '@yamang/design/experimental/styles/tokens.css';",
  "import '@yamang/design/experimental/styles/recipes.css';",
  "import '@yamang/design/experimental/styles/compositions.css';",
  "import '@yamang/design/experimental/styles/content.css';",
].join('\n');

function variantAttributes(axes: readonly { readonly id: string; readonly values: readonly string[] }[], values: Readonly<Record<string, string>> = {}): string {
  return axes.map(({ id, values: allowedValues }) => {
    const value = values[id] ?? allowedValues[0];
    return value ? ` data-variant-${id}="${value}"` : '';
  }).join('');
}

function UsageCode({ className, tagName, attributes = '' }: Readonly<{
  className: string;
  tagName: string;
  attributes?: string;
}>) {
  return <pre className={styles.usageCode}><code>{`<${tagName} class="${className}"${attributes}>…</${tagName}>`}</code></pre>;
}

function AssetIdentity({ purpose, lifecycle }: Readonly<{
  purpose: string;
  lifecycle: string;
}>) {
  return (
    <dl className={styles.identityList}>
      <div><dt>Purpose</dt><dd>{purpose}</dd></div>
      <div><dt>Lifecycle</dt><dd>{lifecycle}</dd></div>
    </dl>
  );
}

function MetadataDetails({
  axes,
  states,
  presets,
}: Readonly<{
  axes: readonly { readonly id: string; readonly values: readonly string[] }[];
  states: readonly { readonly id: string; readonly attributeName: string }[];
  presets?: readonly { readonly id: string; readonly values: Readonly<Record<string, string>> }[];
}>) {
  return (
    <div className={styles.metadataDetails}>
      <div>
        <h4>Variants</h4>
        {axes.length === 0 ? <p>선언된 variant 없음</p> : axes.map((axis) => (
          <p key={axis.id}><code>{axis.id}</code>: {axis.values.join(', ')}</p>
        ))}
        {presets && presets.length > 0 && <p>권장 preset: {presets.map(({ id }) => id).join(', ')}</p>}
      </div>
      <div>
        <h4>States</h4>
        {states.length === 0 ? <p>선언된 visual state 없음</p> : states.map((state) => (
          <p key={state.id}><code>{state.id}</code>: <code>{state.attributeName}</code></p>
        ))}
      </div>
    </div>
  );
}

function NativeRecipeSpecimens() {
  const button = recipeMetadata.button;
  const link = recipeMetadata.link;
  const card = recipeMetadata.card;
  const badge = recipeMetadata.badge;
  const input = recipeMetadata.input;

  return (
    <div className={styles.specimenGrid}>
      <article className={styles.specimenCard}>
        <h3>{button.identity.name}</h3>
        <button
          type="button"
          className={button.rootClassName}
          data-variant-appearance="filled"
          data-variant-size="md"
          data-p10-focus-target="true"
          data-p10-native-button="true"
        >
          프로젝트 보기
        </button>
      </article>
      <article className={styles.specimenCard}>
        <h3>{link.identity.name}</h3>
        <a className={link.rootClassName} data-variant-appearance="inline" href="#usage">
          프로젝트 세부 정보
        </a>
      </article>
      <article className={styles.specimenCard}>
        <h3>{card.identity.name}</h3>
        <article className={card.rootClassName} data-variant-emphasis="default">
          <h4 className="ds-card__title">Project Atlas</h4>
          <p className="ds-card__content">프로젝트의 핵심 내용을 요약합니다.</p>
        </article>
      </article>
      <article className={styles.specimenCard}>
        <h3>{badge.identity.name}</h3>
        <span className={badge.rootClassName}>TypeScript</span>
      </article>
      <article className={styles.specimenCard}>
        <h3>{input.identity.name}</h3>
        <label className={styles.fieldLabel} htmlFor="native-project-search">프로젝트 검색</label>
        <input
          id="native-project-search"
          className={input.rootClassName}
          data-variant-size="md"
          data-state-invalid="true"
          aria-invalid="true"
          aria-describedby="native-search-error"
          defaultValue="not-an-email"
          type="email"
        />
        <span id="native-search-error" className={styles.fieldError}>검색어 형식 확인이 필요한 상태 예시</span>
      </article>
    </div>
  );
}

function AriaInputSpecimens() {
  const input = recipeMetadata.input;
  const invalid = true;
  const disabled = true;

  return (
    <div className={styles.specimenGrid}>
      <TextField
        className={styles.ariaField}
        isInvalid={invalid}
      >
        <Label className={styles.fieldLabel}>React Aria: invalid</Label>
        <AriaInput
          className={input.rootClassName}
          data-variant-size="md"
          data-state-invalid={invalid ? 'true' : undefined}
          data-p10-rac="invalid"
        />
        <FieldError className={styles.fieldError}>입력값을 확인해 주세요.</FieldError>
      </TextField>
      <TextField className={styles.ariaField} isDisabled={disabled}>
        <Label className={styles.fieldLabel}>React Aria: disabled</Label>
        <AriaInput
          className={input.rootClassName}
          data-variant-size="md"
          data-state-disabled={disabled ? 'true' : undefined}
          data-p10-rac="disabled"
          defaultValue="수정할 수 없음"
        />
      </TextField>
    </div>
  );
}

function CompositionAndContentSpecimens() {
  const container = compositionMetadata.find(({ definition }) => definition.primitive === 'container');
  const grid = compositionMetadata.find(({ definition }) => definition.primitive === 'grid');
  const stack = compositionMetadata.find(({ definition }) => definition.primitive === 'stack');
  const heading = contentMetadata.find(({ definition }) => definition.kind === 'heading');
  const paragraph = contentMetadata.find(({ definition }) => definition.kind === 'paragraph');
  const list = contentMetadata.find(({ definition }) => definition.kind === 'list');
  const codeBlock = contentMetadata.find(({ definition }) => definition.kind === 'code-block');
  const table = contentMetadata.find(({ definition }) => definition.kind === 'table');
  if (!container || !grid || !stack || !heading || !paragraph || !list || !codeBlock || !table) {
    throw new Error('The Candidate Slice is missing required composition or content metadata.');
  }

  return (
    <div className={styles.assetStack}>
      <section className={container.rootClassName} data-variant-width="wide">
        <div className="ds-container__content">
          <h3 className={heading.rootClassName} data-variant-visual-level="2">Composition: {container.definition.identity.name}</h3>
          <p className={paragraph.rootClassName} data-variant-scale="medium">{container.definition.identity.purpose}</p>
        </div>
      </section>
      <section className={styles.compositionBlock}>
        <h3>{grid.definition.identity.name}</h3>
        <div className={grid.rootClassName} data-p10-grid="true">
          {['Project Atlas', 'Project Cedar', 'Project North'].map((project) => (
            <article className={`${grid.anatomy[0]?.className ?? ''} ${recipeMetadata.card.rootClassName}`} data-variant-emphasis="default" key={project}>
              <h4 className="ds-card__title">{project}</h4>
              <p className="ds-card__content">Grid item</p>
            </article>
          ))}
        </div>
      </section>
      <section className={styles.compositionBlock}>
        <h3>{stack.definition.identity.name}</h3>
        <div className={stack.rootClassName} data-variant-direction="vertical">
          <p className={stack.anatomy[0]?.className}>{stack.definition.identity.purpose}</p>
          <p className={paragraph.rootClassName} data-variant-scale="small">두 번째 stack item</p>
        </div>
      </section>
      <section className={styles.contentBlock}>
        <h2 className={heading.rootClassName} data-variant-visual-level="2">Content specimens</h2>
        <p className={paragraph.rootClassName} data-variant-scale="medium">{paragraph.definition.identity.purpose}</p>
        <ul className={list.rootClassName}>
          <li className={list.anatomy[0]?.className}>목록 의미 구조</li>
          <li className={list.anatomy[0]?.className}>Package CSS 표현</li>
        </ul>
        <div className={`${codeBlock.anatomy[0]?.className} ${styles.contentViewport}`} data-p10-code-scroll="true">
          <pre className={`${codeBlock.rootClassName} ${codeBlock.anatomy[1]?.className}`} data-variant-wrapping="preserve"><code>pnpm --filter @yamang/design --recursive --reporter=append-only verify:pack --candidate-slice-consumer-integration --check-integrity</code></pre>
        </div>
        <div className={`${table.anatomy[0]?.className} ${styles.contentViewport}`} data-p10-table-scroll="true">
            <table className={table.rootClassName} data-variant-density="comfortable">
              <caption className={table.anatomy.find(({ id }) => id === 'caption')?.className}>Slice verification sample</caption>
              <thead className={table.anatomy.find(({ id }) => id === 'head')?.className}>
                <tr><th className={table.anatomy.find(({ id }) => id === 'header-cell')?.className} scope="col">Asset</th><th className={table.anatomy.find(({ id }) => id === 'header-cell')?.className} scope="col">Package contract</th><th className={table.anatomy.find(({ id }) => id === 'header-cell')?.className} scope="col">Lifecycle</th></tr>
              </thead>
              <tbody className={table.anatomy.find(({ id }) => id === 'body')?.className}>
                <tr><th className={table.anatomy.find(({ id }) => id === 'header-cell')?.className} scope="row">Button</th><td className={table.anatomy.find(({ id }) => id === 'cell')?.className}>class + data-variant</td><td className={table.anatomy.find(({ id }) => id === 'cell')?.className}>Candidate</td></tr>
              </tbody>
            </table>
        </div>
      </section>
    </div>
  );
}

function RecipeDetails() {
  return (
    <div className={styles.detailGrid}>
      {recipeEntries.map(([key, metadata]) => {
        const preset = metadata.variantPresets[0];
        const snippetAttributes = variantAttributes(metadata.variantAxes, preset?.values);
        const tagName = key === 'link' ? 'a' : key === 'input' ? 'input' : key === 'badge' ? 'span' : key === 'card' ? 'article' : 'button';
        return (
          <article className={styles.detailCard} id={`asset-${key}`} key={key}>
            <p className={styles.eyebrow}>{metadata.asset.id} · {metadata.asset.lifecycle}</p>
            <h3>{metadata.identity.name}</h3>
            <AssetIdentity purpose={metadata.identity.purpose} lifecycle={metadata.asset.lifecycle} />
            <MetadataDetails axes={metadata.variantAxes} states={metadata.visualStates} presets={metadata.variantPresets} />
            <h4>Usage</h4>
            <UsageCode className={metadata.rootClassName} tagName={tagName} attributes={snippetAttributes} />
            <p className={styles.context}>Context: {metadata.identity.context.join(' · ')}</p>
          </article>
        );
      })}
    </div>
  );
}

function OtherAssetDetails() {
  const assets = [
    ...compositionMetadata.map((metadata) => ({
      id: metadata.definition.asset.id,
      name: metadata.definition.identity.name,
      purpose: metadata.definition.identity.purpose,
      lifecycle: metadata.definition.asset.lifecycle,
      className: metadata.rootClassName,
      axes: metadata.variantAxes,
      states: metadata.visualStates,
      tagName: 'div',
      attributes: variantAttributes(metadata.variantAxes),
    })),
    ...contentMetadata.map((metadata) => ({
      id: metadata.definition.asset.id,
      name: metadata.definition.identity.name,
      purpose: metadata.definition.identity.purpose,
      lifecycle: metadata.definition.asset.lifecycle,
      className: metadata.rootClassName,
      axes: metadata.variantAxes,
      states: metadata.visualStates,
      tagName: metadata.definition.kind === 'heading' ? 'h2' : metadata.definition.kind === 'paragraph' ? 'p' : metadata.definition.kind === 'list' ? 'ul' : metadata.definition.kind === 'code-block' ? 'pre' : 'table',
      attributes: variantAttributes(metadata.variantAxes),
    })),
  ];

  return (
    <div className={styles.detailGrid}>
      {assets.map((asset) => (
        <article className={styles.detailCard} id={`asset-${asset.id.replaceAll('.', '-')}`} key={asset.id}>
          <p className={styles.eyebrow}>{asset.id} · {asset.lifecycle}</p>
          <h3>{asset.name}</h3>
          <AssetIdentity purpose={asset.purpose} lifecycle={asset.lifecycle} />
          <MetadataDetails axes={asset.axes} states={asset.states} />
          <h4>Usage</h4>
          <UsageCode className={asset.className} tagName={asset.tagName} attributes={asset.attributes} />
        </article>
      ))}
    </div>
  );
}

function ContrastAudit() {
  const failingRows = contrastRows.filter(({ passes }) => !passes);
  return (
    <section className={styles.auditSection} aria-labelledby="contrast-audit-title" data-p10-contrast-count={contrastRows.length} data-p10-contrast-failures={failingRows.length}>
      <h2 id="contrast-audit-title">Metadata contrast audit</h2>
      <p>Resolver가 반환한 색 값으로 metadata.verification의 각 foreground/background 쌍을 WCAG 2.x 방식으로 계산합니다. Candidate 검증 결과이며 실패 쌍은 Stable 승격 차단 근거로 유지합니다.</p>
      <div className={styles.tableScroller}>
        <table className="ds-table" data-variant-density="compact">
          <thead className="ds-table__head"><tr><th className="ds-table__header-cell" scope="col">Asset / pair</th><th className="ds-table__header-cell" scope="col">Ratio</th><th className="ds-table__header-cell" scope="col">Criterion</th><th className="ds-table__header-cell" scope="col">Result</th></tr></thead>
          <tbody className="ds-table__body">
            {contrastRows.map((row, index) => (
              <tr
                key={`${row.recipe}-${row.foreground}-${row.background}-${index}`}
                data-p10-contrast-row="true"
                data-p10-contrast-ratio={row.contrastRatio?.toFixed(3) ?? 'unresolved'}
                data-p10-contrast-threshold={row.threshold}
                data-p10-contrast-pass={row.passes}
                data-p10-contrast-foreground={row.foreground}
                data-p10-contrast-background={row.background}
              >
                <th className="ds-table__header-cell" scope="row">{row.recipe}: {row.foreground} / {row.background}</th>
                <td className="ds-table__cell">{row.contrastRatio?.toFixed(3) ?? 'unresolved'}:1</td>
                <td className="ds-table__cell">{row.criterion}</td>
                <td className="ds-table__cell">{row.passes ? 'Pass' : 'Fail'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p role="status">{contrastRows.length - failingRows.length}/{contrastRows.length} pair 통과 · {failingRows.length} pair 미통과</p>
    </section>
  );
}

function ScopeMatrix() {
  return (
    <section className={styles.auditSection} aria-labelledby="scope-matrix-title">
      <h2 id="scope-matrix-title">적용 범위와 확인 상태</h2>
        <div className={styles.tableScroller}>
          <table className="ds-table" data-variant-density="compact">
            <thead className="ds-table__head"><tr><th className="ds-table__header-cell" scope="col">영역</th><th className="ds-table__header-cell" scope="col">상태</th><th className="ds-table__header-cell" scope="col">범위</th></tr></thead>
            <tbody className="ds-table__body">
              <tr><th className="ds-table__header-cell" scope="row">Scope 격리</th><td className="ds-table__cell">검증</td><td className="ds-table__cell">중첩 scope의 전체 Slice 변수와 Shell root 변수를 headless Chrome에서 비교</td></tr>
              <tr><th className="ds-table__header-cell" scope="row">Portal</th><td className="ds-table__cell">범위 밖</td><td className="ds-table__cell">RAC overlay를 사용하지 않는 Input만 포함</td></tr>
              <tr><th className="ds-table__header-cell" scope="row">SSR</th><td className="ds-table__cell">부분 검증</td><td className="ds-table__cell">Node에서 Resolver와 generateThemeCss로 초기 CSS 생성; 프레임워크 SSR은 소비 제품 책임</td></tr>
              <tr><th className="ds-table__header-cell" scope="row">Print</th><td className="ds-table__cell">미검증</td><td className="ds-table__cell">P10 브라우저 스크립트는 print media/PDF를 검사하지 않음</td></tr>
            </tbody>
          </table>
        </div>
    </section>
  );
}

export function SpecimenLibrary() {
  return (
    <div
      className={styles.page}
      data-p10-specimen-library="true"
      data-ds-theme={recipeTheme.themeId}
      data-ds-mode={recipeTheme.modeId}
      data-p10-scope-action-expected={recipeTheme.resolvedTheme.cssVariables['--ds-color-action-primary-default']}
      data-p10-scope-text-expected={recipeTheme.resolvedTheme.cssVariables['--ds-color-text-primary']}
    >
      <style>{`${recipeTheme.cssText}\n${nestedTheme.cssText}`}</style>
      <header className={styles.pageHeader}>
        <p className={styles.eyebrow}>Library · Candidate Slice</p>
        <h1>Portfolio Slice Specimens</h1>
        <p>Workbench consumer reference. Package CSS와 정본 metadata를 직접 사용하며, 5개 Recipe의 Native HTML 표현 및 Input 한정 RAC 연결을 확인합니다.</p>
      </header>

      <section className={styles.sampleScope} data-ds-theme={recipeTheme.themeId} data-ds-mode={recipeTheme.modeId} aria-labelledby="native-specimens-title">
        <h2 id="native-specimens-title">Recipe representatives · Native HTML</h2>
        <NativeRecipeSpecimens />
        <h3>React Aria Components · Input only</h3>
        <p>RAC의 invalid/disabled 상태는 소비자 코드에서 Input의 <code>data-state-invalid</code> / <code>data-state-disabled</code>와 <code>ds-input</code> class에 연결합니다.</p>
        <AriaInputSpecimens />
      </section>

      <section className={styles.sampleScope} data-ds-theme={recipeTheme.themeId} data-ds-mode={recipeTheme.modeId} aria-labelledby="composition-content-title">
        <h2 id="composition-content-title">Composition and Content representatives</h2>
        <CompositionAndContentSpecimens />
      </section>

      <section className={styles.nestedScopeHost}>
        <div
          className={styles.nestedScope}
          data-ds-theme={nestedTheme.themeId}
          data-ds-mode={nestedTheme.modeId}
          data-p10-nested-scope="true"
          data-p10-nested-text-expected={nestedTheme.resolvedTheme.cssVariables['--ds-color-text-primary']}
        >
          <p className="ds-paragraph" data-p10-scope-value="true">중첩 theme scope: 같은 Package CSS의 토큰 변수가 이 안에서 독립적으로 해석됩니다.</p>
          <span className="ds-badge">Nested scope</span>
        </div>
      </section>

      <section id="usage" aria-labelledby="recipe-detail-title">
        <h2 id="recipe-detail-title">Recipe identity, variants, states, and usage</h2>
        <p className={styles.sectionLead}>Identity와 variant/state 항목은 @yamang/design experimental metadata에서 파생됩니다.</p>
        <pre className={styles.importCode}><code>{cssImportLines}</code></pre>
        <RecipeDetails />
      </section>

      <section aria-labelledby="other-assets-title">
        <h2 id="other-assets-title">Composition and Content details</h2>
        <p className={styles.sectionLead}>Usage snippet의 CSS import 경로는 위 Slice stylesheet export를 가리킵니다.</p>
        <OtherAssetDetails />
      </section>

      <ContrastAudit />
      <ScopeMatrix />
    </div>
  );
}
