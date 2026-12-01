import { useEffect, useRef, useState, type RefObject } from 'react';
import '@yamang/design/experimental/styles/tokens.css';
import '@yamang/design/experimental/styles/presets/preset.default.css';
import '@yamang/design/experimental/styles/presets/preset.portfolio-public-default.css';
import '@yamang/design/experimental/styles/recipes.css';
import '@yamang/design/experimental/styles/compositions.css';
import '@yamang/design/experimental/styles/content.css';
import { recipeMetadata } from '@yamang/design/experimental/recipes';
import packageTokens from '@yamang/design/experimental/json/tokens.json';
import { LibraryDetailLayout } from './library-detail-layout';
import {
  catalogManifest,
  getAssetLevelLabel,
  getCatalogAsset,
  getCatalogAssetPath,
  getCatalogAssets,
  type CatalogAsset,
  type CatalogCategory,
} from './catalog-model';
import styles from './library-page.module.css';

interface LibraryAssetDetailPageProps {
  readonly category: CatalogCategory;
  readonly assetSlug: string;
}

interface CatalogCategoryContent {
  readonly category: CatalogCategory;
  readonly title: string;
  readonly purpose: string;
  readonly path: string;
}

interface CatalogSectionLink {
  readonly title: string;
  readonly purpose: string;
  readonly path: string;
  readonly category?: CatalogCategory;
}

interface ComputedStyleSnapshot {
  readonly backgroundColor: string;
  readonly color: string;
  readonly borderRadius: string;
}

interface AssetControlState {
  readonly assetId: string | undefined;
  readonly selectedVariants: Readonly<Record<string, string>>;
  readonly activeStates: Readonly<Record<string, boolean>>;
}

const categoryContent: Readonly<Record<CatalogCategory, CatalogCategoryContent>> = {
  'ui-patterns': {
    category: 'ui-patterns',
    title: 'UI Patterns',
    purpose: 'Recipes, Compositions, and Content assets for interface expression.',
    path: '/library',
  },
  'design-foundations': {
    category: 'design-foundations',
    title: 'Design Foundations',
    purpose: 'Foundation definitions that supply scoped tokens and resolution inputs.',
    path: '/library/design-foundations',
  },
  'themes-presets': {
    category: 'themes-presets',
    title: 'Themes & Presets',
    purpose: 'Theme and preset assets emitted by the package build.',
    path: '/library/themes-presets',
  },
};

const librarySections: readonly CatalogSectionLink[] = [
  {
    title: 'UI Patterns',
    purpose: 'Explore and use interface presentation assets.',
    path: '/library',
    category: 'ui-patterns',
  },
  {
    title: 'Design Foundations',
    purpose: 'Browse palette and foundation metadata.',
    path: '/library/design-foundations',
    category: 'design-foundations',
  },
  {
    title: 'Themes & Presets',
    purpose: 'Browse package theme and preset assets.',
    path: '/library/themes-presets',
    category: 'themes-presets',
  },
  {
    title: 'Getting Started',
    purpose: 'Install, import CSS, and apply a local theme scope.',
    path: '/library/getting-started',
  },
];

const stylesheetImports = [
  "import '@yamang/design/experimental/styles/tokens.css';",
  "import '@yamang/design/experimental/styles/presets/preset.default.css';",
  "import '@yamang/design/experimental/styles/recipes.css';",
  "import '@yamang/design/experimental/styles/compositions.css';",
  "import '@yamang/design/experimental/styles/content.css';",
].join('\n');

function getCategoryTitle(category: CatalogCategory): string {
  return categoryContent[category].title;
}

function getCategoryPath(category: CatalogCategory): string {
  return categoryContent[category].path;
}

function getInitialVariants(axes: CatalogAsset['variantAxes']): Readonly<Record<string, string>> {
  return Object.fromEntries(axes.flatMap(({ id, values }) => values[0] ? [[id, values[0]]] : []));
}

function getInitialStates(asset: CatalogAsset): Readonly<Record<string, boolean>> {
  return Object.fromEntries(asset.visualStates.map(({ id }) => [id, false]));
}

function getInitialControlState(asset: CatalogAsset | undefined): AssetControlState {
  return {
    assetId: asset?.asset.id,
    selectedVariants: asset ? getInitialVariants(asset.variantAxes) : {},
    activeStates: asset ? getInitialStates(asset) : {},
  };
}

function createDemoAttributes(
  asset: Pick<CatalogAsset, 'variantAxes' | 'visualStates'>,
  selectedVariants: Readonly<Record<string, string>>,
  activeStates: Readonly<Record<string, boolean>>,
  includeDemoMarker = false
): Record<`data-${string}`, string | undefined> {
  const attributes: Record<`data-${string}`, string | undefined> = {};

  for (const axis of asset.variantAxes) {
    attributes[`data-variant-${axis.id}`] = selectedVariants[axis.id];
  }
  for (const state of asset.visualStates) {
    if (!state.attributeName.startsWith('data-')) {
      throw new Error(`Visual state '${state.id}' does not use a data attribute.`);
    }
    const attributeName: `data-${string}` = `data-${state.attributeName.slice('data-'.length)}`;
    attributes[attributeName] = activeStates[state.id] ? 'true' : undefined;
  }
  if (includeDemoMarker) attributes['data-library-demo'] = 'true';
  return attributes;
}

function getPreviewThemeId(asset: CatalogAsset): string {
  const presets = Object.entries(packageTokens.presets);
  const directPreset = presets.find(([presetId, preset]) =>
    presetId === asset.asset.id || preset.themeId === asset.asset.id
  );
  if (directPreset) return directPreset[1].themeId;

  const referencedPreset = catalogManifest.assets.find((candidate) =>
    candidate.id.startsWith('preset.') && candidate.references.some(({ targetId }) => targetId === asset.asset.id)
  );
  const referencedTokens = presets.find(([presetId]) => presetId === referencedPreset?.id);
  return referencedTokens?.[1].themeId ?? 'theme.default';
}

function getAssetTag(asset: CatalogAsset): string {
  switch (asset.asset.id) {
    case 'recipe.button': return 'button';
    case 'recipe.link': return 'a';
    case 'recipe.card': return 'article';
    case 'recipe.badge': return 'span';
    case 'recipe.input': return 'input';
    case 'content.heading': return 'h2';
    case 'content.paragraph': return 'p';
    case 'content.list': return 'ul';
    case 'content.code-block': return 'pre';
    case 'content.table': return 'table';
    default: return 'div';
  }
}

function createUsageSnippet(
  asset: CatalogAsset,
  themeId: string,
  selectedVariants: Readonly<Record<string, string>>,
  activeStates: Readonly<Record<string, boolean>>
): string {
  if (asset.asset.level === 'foundation') {
    return `<section data-ds-theme="${themeId}" data-ds-mode="light">\n  <!-- Foundation values resolve within this local scope. -->\n</section>`;
  }

  const tagName = getAssetTag(asset);
  const attributes = [
    `class="${asset.rootClassName}"`,
    ...asset.variantAxes.flatMap(({ id }) => selectedVariants[id] ? [`data-variant-${id}="${selectedVariants[id]}"`] : []),
    ...asset.visualStates.flatMap(({ id, attributeName }) => activeStates[id] ? [`${attributeName}="true"`] : []),
  ].join(' ');
  const demo = tagName === 'input'
    ? `<${tagName} ${attributes} type="text" />`
    : `<${tagName} ${attributes}>Example content</${tagName}>`;

  return `<section data-ds-theme="${themeId}" data-ds-mode="light">\n  ${demo}\n</section>`;
}

function CategoryNavigation({ currentPath }: Readonly<{ currentPath: string }>) {
  return (
    <nav aria-label="Library categories">
      <ul className={styles.categoryNav}>
        {librarySections.map((section) => (
          <li key={section.path}>
            <a
              href={`#${section.path}`}
              aria-current={section.path === currentPath ? 'page' : undefined}
            >
              {section.title}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function AssetBadges({ asset }: Readonly<{ asset: CatalogAsset }>) {
  return (
    <div className={styles.badgeRow}>
      <span className={styles.badge}>{getAssetLevelLabel(asset.asset.level)}</span>
      <span className={styles.badge}>{asset.asset.lifecycle}</span>
      <span className={styles.badge}>{catalogManifest.channel} channel</span>
    </div>
  );
}

function AssetCard({ asset }: Readonly<{ asset: CatalogAsset }>) {
  return (
    <a className={styles.assetCardLink} href={`#${getCatalogAssetPath(asset)}`}>
      <article className={styles.assetCard}>
        <div className={styles.assetCardHeader}>
          <h3>{asset.identity.name}</h3>
          <span className={styles.assetCode}>{getAssetLevelLabel(asset.asset.level)}</span>
        </div>
        <p className={styles.assetPurpose}>{asset.identity.purpose}</p>
        <code className={styles.assetId}>{asset.asset.id}</code>
        <AssetBadges asset={asset} />
      </article>
    </a>
  );
}

function CatalogCategoryPage({
  category,
  isCatalogHome = false,
}: Readonly<{ category: CatalogCategory; isCatalogHome?: boolean }>) {
  const [query, setQuery] = useState('');
  const categoryInfo = categoryContent[category];
  const assets = getCatalogAssets(category);
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const visibleAssets = normalizedQuery
    ? assets.filter(({ asset, identity }) =>
        [asset.id, identity.name, identity.purpose, ...identity.context]
          .join(' ')
          .toLocaleLowerCase()
          .includes(normalizedQuery)
      )
    : assets;

  return (
    <main className={styles.page} data-library-catalog-category={category}>
      <header className={styles.pageHeader}>
        <p className={styles.eyebrow}>{isCatalogHome ? 'Library · primary entry' : 'Library catalog'}</p>
        <h1>{isCatalogHome ? 'UI Patterns' : categoryInfo.title}</h1>
        <p>{isCatalogHome ? 'Browse package-backed interface patterns, read their contracts, and try the published CSS in an isolated scope.' : categoryInfo.purpose}</p>
        {isCatalogHome && (
          <div className={styles.badgeRow}>
            <span className={styles.badge}>{catalogManifest.assets.length} package assets</span>
            <span className={styles.badge}>{catalogManifest.channel} channel</span>
            <span className={styles.badge}>SemVer: {catalogManifest.semverGuarantee}</span>
          </div>
        )}
      </header>

      <CategoryNavigation currentPath={getCategoryPath(category)} />

      {isCatalogHome && (
        <section className={styles.categorySection} aria-labelledby="library-sections-heading">
          <h2 id="library-sections-heading">Explore Library</h2>
          <div className={styles.categoryLinks}>
            {librarySections.map((section) => (
              <a href={`#${section.path}`} key={section.path}>
                <strong>{section.title}</strong>
                <span>{section.purpose}</span>
                {section.category && <span>{getCatalogAssets(section.category).length} metadata assets</span>}
              </a>
            ))}
          </div>
        </section>
      )}

      <section className={styles.categorySection} aria-labelledby="asset-list-heading">
        <div className={styles.assetToolbar}>
          <div>
            <h2 id="asset-list-heading">{categoryInfo.title} assets</h2>
            <p className={styles.mutedText}>{assets.length} entries projected from the experimental package manifest.</p>
          </div>
          <label className={styles.searchField}>
            Search assets
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.currentTarget.value)}
              placeholder="Name, purpose, context, or ID"
            />
          </label>
        </div>
        {visibleAssets.length === 0
          ? <p className={styles.emptyState}>No assets match this search.</p>
          : <div className={styles.assetList}>{visibleAssets.map((asset) => <AssetCard asset={asset} key={asset.asset.id} />)}</div>}
      </section>
    </main>
  );
}

export function LibraryCatalogPage() {
  return <CatalogCategoryPage category="ui-patterns" isCatalogHome />;
}

export function LibraryDesignFoundationsPage() {
  return <CatalogCategoryPage category="design-foundations" />;
}

export function LibraryThemesPresetsPage() {
  return <CatalogCategoryPage category="themes-presets" />;
}

function CatalogExplorer({ asset }: Readonly<{ asset: CatalogAsset }>) {
  const categoryAssets = getCatalogAssets(asset.category);
  return (
    <div className={styles.explorerContent}>
      <a href={`#${getCategoryPath(asset.category)}`}>← {getCategoryTitle(asset.category)}</a>
      <h3>Assets</h3>
      <ul>
        {categoryAssets.map((catalogAsset) => (
          <li key={catalogAsset.asset.id}>
            <a
              className={catalogAsset.asset.id === asset.asset.id ? styles.explorerActive : undefined}
              href={`#${getCatalogAssetPath(catalogAsset)}`}
              aria-current={catalogAsset.asset.id === asset.asset.id ? 'page' : undefined}
            >
              {catalogAsset.identity.name}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

function AssetInspector({
  asset,
  computedStyle,
}: Readonly<{ asset: CatalogAsset; computedStyle: ComputedStyleSnapshot }>) {
  return (
    <div className={styles.inspector}>
      <div className={styles.inspectorHeader}>
        <h2>Inspector</h2>
        <span className={styles.badge}>{catalogManifest.channel}</span>
      </div>
      <code className={styles.assetId}>{asset.asset.id}</code>
      <dl className={styles.computedValues}>
        <div><dt>Background</dt><dd data-library-computed="background">{computedStyle.backgroundColor}</dd></div>
        <div><dt>Text</dt><dd data-library-computed="color">{computedStyle.color}</dd></div>
        <div><dt>Radius</dt><dd data-library-computed="border-radius">{computedStyle.borderRadius}</dd></div>
      </dl>
      <div className={styles.metadataBlock}>
        <h3>Current variants</h3>
        {asset.variantAxes.length === 0
          ? <p className={styles.mutedText}>No variant axes are declared.</p>
          : <ul className={styles.metadataList}>{asset.variantAxes.map(({ id, values }) => <li key={id}><code>{id}</code>: {values.join(', ')}</li>)}</ul>}
      </div>
      <div className={styles.metadataBlock}>
        <h3>Package references</h3>
        {asset.asset.references.length === 0
          ? <p className={styles.mutedText}>No package references are declared.</p>
          : <ul className={styles.referenceList}>{asset.asset.references.map(({ requiredAt, targetId }) => <li key={targetId}><code>{requiredAt}: {targetId}</code></li>)}</ul>}
      </div>
    </div>
  );
}

function getAnatomyClass(asset: CatalogAsset, anatomyId: string): string {
  return asset.anatomy.find(({ id }) => id === anatomyId)?.className ?? '';
}

function RecipeExample({ asset, attributes }: Readonly<{ asset: CatalogAsset; attributes: Record<`data-${string}`, string | undefined> }>) {
  switch (asset.asset.id) {
    case 'recipe.link':
      return <a {...attributes} className={asset.rootClassName} href="https://example.com">{asset.identity.name} example</a>;
    case 'recipe.card':
      return (
        <article {...attributes} className={asset.rootClassName}>
          <h3 className={getAnatomyClass(asset, 'title')}>Project Atlas</h3>
          <p className={getAnatomyClass(asset, 'content')}>A concise summary of a project and its purpose.</p>
        </article>
      );
    case 'recipe.badge':
      return <span {...attributes} className={asset.rootClassName}>Candidate</span>;
    case 'recipe.input':
      return <input {...attributes} className={asset.rootClassName} aria-label="Project search example" placeholder="Search projects" type="search" />;
    default:
      return <button {...attributes} className={asset.rootClassName} type="button">{asset.identity.name} example</button>;
  }
}

function CompositionExample({ asset, attributes }: Readonly<{ asset: CatalogAsset; attributes: Record<`data-${string}`, string | undefined> }>) {
  if (asset.asset.id === 'composition.container') {
    return (
      <div {...attributes} className={asset.rootClassName}>
        <div className={getAnatomyClass(asset, 'content')}>
          <strong>{asset.identity.name}</strong>
          <p>{asset.identity.purpose}</p>
        </div>
      </div>
    );
  }
  if (asset.asset.id === 'composition.grid') {
    const cardAttributes = createDemoAttributes(recipeMetadata.card, getInitialVariants(recipeMetadata.card.variantAxes), {}, true);
    return (
      <div {...attributes} className={asset.rootClassName}>
        {['Project Atlas', 'Project Cedar', 'Project North'].map((title) => (
          <article className={`${getAnatomyClass(asset, 'item')} ${recipeMetadata.card.rootClassName}`} {...cardAttributes} key={title}>
            <h3 className="ds-card__title">{title}</h3>
            <p className="ds-card__content">Grid item example</p>
          </article>
        ))}
      </div>
    );
  }
  return (
    <div {...attributes} className={asset.rootClassName}>
      <p className={getAnatomyClass(asset, 'item')}>{asset.identity.purpose}</p>
      <p className={getAnatomyClass(asset, 'item')}>A second item in the stack.</p>
    </div>
  );
}

function ContentExample({ asset, attributes }: Readonly<{ asset: CatalogAsset; attributes: Record<`data-${string}`, string | undefined> }>) {
  switch (asset.asset.id) {
    case 'content.heading':
      return <h2 {...attributes} className={asset.rootClassName}>A heading with semantic level</h2>;
    case 'content.list':
      return <ul {...attributes} className={asset.rootClassName}><li className={getAnatomyClass(asset, 'item')}>Structured list item</li><li className={getAnatomyClass(asset, 'item')}>Package CSS example</li></ul>;
    case 'content.code-block':
      return (
        <div className={getAnatomyClass(asset, 'scroll')}>
          <pre {...attributes} className={`${asset.rootClassName} ${getAnatomyClass(asset, 'code')}`}><code>import '@yamang/design/experimental/styles/content.css';</code></pre>
        </div>
      );
    case 'content.table':
      return (
        <div className={getAnatomyClass(asset, 'scroll')}>
          <table {...attributes} className={asset.rootClassName}>
            <caption className={getAnatomyClass(asset, 'caption')}>Package metadata example</caption>
            <thead className={getAnatomyClass(asset, 'head')}><tr><th className={getAnatomyClass(asset, 'header-cell')} scope="col">Asset</th><th className={getAnatomyClass(asset, 'header-cell')} scope="col">Channel</th></tr></thead>
            <tbody className={getAnatomyClass(asset, 'body')}><tr><td className={getAnatomyClass(asset, 'cell')}>{asset.identity.name}</td><td className={getAnatomyClass(asset, 'cell')}>{catalogManifest.channel}</td></tr></tbody>
          </table>
        </div>
      );
    default:
      return <p {...attributes} className={asset.rootClassName}>Package content presentation keeps the semantic element and its visual variant separate.</p>;
  }
}

function FoundationExample({ asset, attributes, themeId }: Readonly<{ asset: CatalogAsset; attributes: Record<`data-${string}`, string | undefined>; themeId: string }>) {
  const button = recipeMetadata.button;
  return (
    <div {...attributes} className={styles.foundationExample}>
      <p className={styles.eyebrow}>{asset.asset.level} · {asset.asset.lifecycle}</p>
      <h3>{asset.identity.name}</h3>
      <p>{asset.identity.purpose}</p>
      <div className={styles.badgeRow}>
        <span className="ds-badge">Scoped theme</span>
        <span className="ds-badge">{themeId}</span>
      </div>
      <button
        className={button.rootClassName}
        data-variant-appearance="filled"
        data-variant-size="md"
        type="button"
      >
        Package token action
      </button>
    </div>
  );
}

function AssetExample({
  asset,
  selectedVariants,
  activeStates,
  themeId,
}: Readonly<{
  asset: CatalogAsset;
  selectedVariants: Readonly<Record<string, string>>;
  activeStates: Readonly<Record<string, boolean>>;
  themeId: string;
}>) {
  const attributes = createDemoAttributes(asset, selectedVariants, activeStates, true);
  switch (asset.asset.level) {
    case 'recipe': return <RecipeExample asset={asset} attributes={attributes} />;
    case 'composition': return <CompositionExample asset={asset} attributes={attributes} />;
    case 'content': return <ContentExample asset={asset} attributes={attributes} />;
    case 'foundation': return <FoundationExample asset={asset} attributes={attributes} themeId={themeId} />;
  }
}

function InteractiveArea({
  asset,
  selectedVariants,
  activeStates,
  onVariantChange,
  onStateChange,
  themeId,
  demoFrameRef,
}: Readonly<{
  asset: CatalogAsset;
  selectedVariants: Readonly<Record<string, string>>;
  activeStates: Readonly<Record<string, boolean>>;
  onVariantChange: (axisId: string, value: string) => void;
  onStateChange: (stateId: string, isActive: boolean) => void;
  themeId: string;
  demoFrameRef: RefObject<HTMLDivElement | null>;
}>) {
  const usageSnippet = createUsageSnippet(asset, themeId, selectedVariants, activeStates);

  return (
    <section className={styles.interactiveArea} data-library-interactive-area="true">
      <div className={styles.detailHeading}>
        <div>
          <p className={styles.eyebrow}>Interactive Area</p>
          <h1>{asset.identity.name}</h1>
        </div>
        <AssetBadges asset={asset} />
      </div>
      <p className={styles.mutedText}>This preview uses Package CSS inside its own theme scope. Controls update only this asset example.</p>

      <section className={styles.controls} aria-labelledby="library-controls-heading">
        <div className={styles.controlsHeader}>
          <h2 id="library-controls-heading">Controls</h2>
          <span className={styles.mutedText}>Local preview only</span>
        </div>
        <div className={styles.controlGrid}>
          {asset.variantAxes.map((axis) => (
            <label className={styles.variantControl} key={axis.id}>
              {axis.id}
              <select
                aria-label={`${axis.id} variant`}
                data-library-variant-control={axis.id}
                value={selectedVariants[axis.id] ?? ''}
                onChange={(event) => onVariantChange(axis.id, event.currentTarget.value)}
              >
                {axis.values.map((value) => <option key={value} value={value}>{value}</option>)}
              </select>
            </label>
          ))}
        </div>
        {asset.visualStates.length > 0 && (
          <fieldset className={styles.stateControls}>
            <legend>Visual states</legend>
            {asset.visualStates.map((state) => (
              <label key={state.id}>
                <input
                  checked={activeStates[state.id] ?? false}
                  onChange={(event) => onStateChange(state.id, event.currentTarget.checked)}
                  type="checkbox"
                />
                {state.id}
              </label>
            ))}
          </fieldset>
        )}
        {asset.variantAxes.length === 0 && asset.visualStates.length === 0 && (
          <p className={styles.mutedText}>This asset declares no local variant or visual state controls.</p>
        )}
      </section>

      <div className={styles.exampleStage} ref={demoFrameRef}>
        <div className={styles.exampleScope} data-ds-theme={themeId} data-ds-mode="light">
          <AssetExample
            asset={asset}
            activeStates={activeStates}
            selectedVariants={selectedVariants}
            themeId={themeId}
          />
        </div>
      </div>

      <details className={styles.usageDetails} data-library-usage="true">
        <summary>Usage · CSS import and class/attribute binding</summary>
        <div className={styles.usageContent}>
          <h3>Package CSS imports</h3>
          <pre className={styles.usageCode}><code>{stylesheetImports}</code></pre>
          <h3>HTML usage</h3>
          <pre className={styles.usageCode}><code>{usageSnippet}</code></pre>
        </div>
      </details>
    </section>
  );
}

function DescriptionArea({ asset }: Readonly<{ asset: CatalogAsset }>) {
  return (
    <section className={styles.descriptionArea} data-library-description-area="true">
      <p className={styles.eyebrow}>Description Area</p>
      <h2>Reference</h2>
      <p>{asset.identity.purpose}</p>

      <div className={styles.sectionGrid}>
        <section className={styles.infoCard}>
          <h3>Identity and context</h3>
          <dl className={styles.identityGrid}>
            <div><dt>Name</dt><dd>{asset.identity.name}</dd></div>
            <div><dt>Asset ID</dt><dd><code>{asset.asset.id}</code></dd></div>
            <div><dt>Identity source</dt><dd>{asset.identitySource === 'presentation-metadata' ? 'Presentation metadata' : 'Experimental package manifest'}</dd></div>
          </dl>
          <ul className={styles.referenceList}>{asset.identity.context.map((context) => <li key={context}>{context}</li>)}</ul>
        </section>

        <section className={styles.infoCard}>
          <h3>Anatomy</h3>
          {asset.anatomy.length === 0
            ? <p className={styles.mutedText}>No anatomy parts are declared.</p>
            : <ul className={styles.anatomyList}>{asset.anatomy.map(({ id, className }) => <li key={id}><code>{id}</code> → <code>{className}</code></li>)}</ul>}
        </section>

        <section className={styles.infoCard}>
          <h3>Variants and visual states</h3>
          {asset.variantAxes.length === 0 && asset.visualStates.length === 0
            ? <p className={styles.mutedText}>No variant axes or visual states are declared.</p>
            : <ul className={styles.metadataList}>
                {asset.variantAxes.map(({ id, values }) => <li key={id}><code>data-variant-{id}</code>: {values.join(', ')}</li>)}
                {asset.visualStates.map(({ id, attributeName }) => <li key={id}><code>{attributeName}</code>: {id}</li>)}
              </ul>}
          {asset.variantPresets.length > 0 && <p>Recommended combinations: {asset.variantPresets.map(({ id }) => id).join(', ')}</p>}
        </section>

        <section className={styles.infoCard}>
          <h3>Lifecycle and delivery</h3>
          <p>Lifecycle: <strong>{asset.asset.lifecycle}</strong></p>
          <p>Package channel: <strong>{catalogManifest.channel}</strong></p>
          <p>Stable package inclusion: <strong>{asset.asset.packageIncluded ? 'included' : 'not included'}</strong></p>
          <p>SemVer guarantee: <strong>{catalogManifest.semverGuarantee}</strong></p>
          {catalogManifest.compatibilityNote && <p>{catalogManifest.compatibilityNote}</p>}
        </section>
      </div>

      {asset.constraints.length > 0 && (
        <section className={styles.infoCard}>
          <h3>Constraints</h3>
          <ul className={styles.referenceList}>{asset.constraints.map((constraint) => <li key={constraint}>{constraint}</li>)}</ul>
        </section>
      )}
    </section>
  );
}

export function LibraryAssetDetailPage({ category, assetSlug }: LibraryAssetDetailPageProps) {
  const asset = getCatalogAsset(category, assetSlug);
  const [controlState, setControlState] = useState<AssetControlState>(() => getInitialControlState(asset));
  const [computedStyle, setComputedStyle] = useState<ComputedStyleSnapshot>({
    backgroundColor: '—',
    color: '—',
    borderRadius: '—',
  });
  const demoFrameRef = useRef<HTMLDivElement>(null);
  const currentControlState = asset && controlState.assetId !== asset.asset.id
    ? getInitialControlState(asset)
    : controlState;
  const selectedVariants = currentControlState.selectedVariants;
  const activeStates = currentControlState.activeStates;
  const previewThemeId = asset ? getPreviewThemeId(asset) : 'theme.default';

  useEffect(() => {
    const demo = demoFrameRef.current?.querySelector<HTMLElement>('[data-library-demo="true"]');
    if (!demo) return;
    const computed = window.getComputedStyle(demo);
    setComputedStyle({
      backgroundColor: computed.backgroundColor,
      color: computed.color,
      borderRadius: computed.borderRadius,
    });
  }, [asset?.asset.id, activeStates, previewThemeId, selectedVariants]);

  if (!asset) {
    return (
      <main className={styles.page} data-library-not-found="true">
        <h1>Asset not found</h1>
        <p>The requested Library asset does not exist in the experimental package manifest.</p>
        <a href="#/library">Return to Library</a>
      </main>
    );
  }

  const handleVariantChange = (axisId: string, value: string) => {
    setControlState((current) => {
      const currentAssetState = current.assetId === asset.asset.id ? current : getInitialControlState(asset);
      return {
        ...currentAssetState,
        assetId: asset.asset.id,
        selectedVariants: { ...currentAssetState.selectedVariants, [axisId]: value },
      };
    });
  };
  const handleStateChange = (stateId: string, isActive: boolean) => {
    setControlState((current) => {
      const currentAssetState = current.assetId === asset.asset.id ? current : getInitialControlState(asset);
      return {
        ...currentAssetState,
        assetId: asset.asset.id,
        activeStates: { ...currentAssetState.activeStates, [stateId]: isActive },
      };
    });
  };

  const main = (
    <InteractiveArea
      asset={asset}
      activeStates={activeStates}
      selectedVariants={selectedVariants}
      onVariantChange={handleVariantChange}
      onStateChange={handleStateChange}
      themeId={previewThemeId}
      demoFrameRef={demoFrameRef}
    />
  );

  return (
    <main className={styles.detailPage} data-library-asset-detail="true">
      <p className={styles.eyebrow}><a href="#/library">Library</a> / {getCategoryTitle(category)} / {asset.identity.name}</p>
      <LibraryDetailLayout
        explorer={<CatalogExplorer asset={asset} />}
        main={main}
        inspector={<AssetInspector asset={asset} computedStyle={computedStyle} />}
        description={<DescriptionArea asset={asset} />}
      />
    </main>
  );
}

export function LibraryGettingStartedPage() {
  return (
    <main className={styles.page} data-library-getting-started="true">
      <header className={styles.pageHeader}>
        <p className={styles.eyebrow}>Library · Getting Started</p>
        <h1>Use Yamang Design assets</h1>
        <p>Install the package, import the styles you use, and scope theme tokens around the part of the page that consumes them.</p>
      </header>
      <CategoryNavigation currentPath="/library/getting-started" />

      <div className={styles.gettingStartedContent}>
        <section className={styles.sectionGrid} aria-label="Setup steps">
          <article className={styles.infoCard}>
            <h2>1. Install</h2>
            <pre><code>pnpm add @yamang/design</code></pre>
            <p>The package is currently private and available through this workspace. Registry installation becomes available after a separate publish approval.</p>
          </article>
          <article className={styles.infoCard}>
            <h2>2. Import CSS</h2>
            <p>Import the token layer order, the selected theme preset CSS, and only the asset styles used by the app. The package does not import CSS from its TypeScript entry points.</p>
            <pre><code>{stylesheetImports}</code></pre>
          </article>
          <article className={styles.infoCard}>
            <h2>3. Apply a local scope</h2>
            <p>Place both scope attributes on the preview or feature subtree. Keep the Workbench shell outside this scope.</p>
            <pre><code>{`<section data-ds-theme="theme.default" data-ds-mode="light">\n  <button class="${recipeMetadata.button.rootClassName}" data-variant-appearance="filled" data-variant-size="md">Continue</button>\n</section>`}</code></pre>
          </article>
        </section>

        <aside className={styles.callout}>
          <h2>Experimental channel</h2>
          <p>Current channel: <strong>{catalogManifest.channel}</strong>. SemVer guarantee: <strong>{catalogManifest.semverGuarantee}</strong>.</p>
          <p>{catalogManifest.compatibilityNote}</p>
          <p>Experimental assets may change or be removed in Patch or Minor releases. Check the asset lifecycle and usage details before relying on an asset.</p>
        </aside>

        <section className={styles.categorySection}>
          <h2>Continue exploring</h2>
          <div className={styles.categoryLinks}>
            {librarySections.filter(({ path }) => path !== '/library/getting-started').map((section) => (
              <a href={`#${section.path}`} key={section.path}>
                <strong>{section.title}</strong>
                <span>{section.purpose}</span>
                {section.category && <span>{getCatalogAssets(section.category).length} metadata assets</span>}
              </a>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}

