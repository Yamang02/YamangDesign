import { createElement, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { CONTEXT_PUBLICATION_STATUS, isContextPublic } from '@app/content/context/context-publication';
import { CONTEXT_EXAMPLES, getComparisonExample } from './context-catalog';
import { ContextsRootPage } from './contexts-root-page';
import { ContextDetailPage } from './context-detail-page';
import { UNAPPROVED_PROJECT_CASE_FIXTURE } from './context-project-case.fixture';
import { CONTEXT_ROUTE_REGISTRATION_REQUESTS } from './route-registration-request';

// Context previews embed the routed Workbench Header, which needs a Router outside the app shell.
const renderPage = (element: ReactElement) => renderToStaticMarkup(createElement(MemoryRouter, null, element));

describe('Contexts public example catalog', () => {
  it('defines each public example once and gives every comparison a valid target', () => {
    const ids = CONTEXT_EXAMPLES.map((example) => example.id);

    expect(ids).toEqual(['landing', 'dashboard', 'article', 'service', 'shell', 'admin-shell']);
    expect(new Set(ids).size).toBe(ids.length);
    expect(CONTEXT_EXAMPLES.every((example) => example.publicationStatus === CONTEXT_PUBLICATION_STATUS.example)).toBe(true);
    expect(CONTEXT_EXAMPLES.every((example) => getComparisonExample(example) !== undefined)).toBe(true);
  });

  it('keeps an unapproved Project Case out of public listings and the route request set', () => {
    expect(UNAPPROVED_PROJECT_CASE_FIXTURE.publicationStatus).toBe(CONTEXT_PUBLICATION_STATUS.projectCase);
    expect(isContextPublic(UNAPPROVED_PROJECT_CASE_FIXTURE)).toBe(false);
    expect(CONTEXT_EXAMPLES.some((example) => String(example.id) === UNAPPROVED_PROJECT_CASE_FIXTURE.id)).toBe(false);
    expect(CONTEXT_ROUTE_REGISTRATION_REQUESTS.some((request) => request.path.endsWith(UNAPPROVED_PROJECT_CASE_FIXTURE.id))).toBe(false);
  });

  it('allows a Project Case only when user approval is explicit', () => {
    expect(isContextPublic({ publicationStatus: CONTEXT_PUBLICATION_STATUS.projectCase, userApproved: false })).toBe(false);
    expect(isContextPublic({ publicationStatus: CONTEXT_PUBLICATION_STATUS.projectCase, userApproved: true })).toBe(true);
    expect(isContextPublic({ publicationStatus: CONTEXT_PUBLICATION_STATUS.example })).toBe(true);
  });

  it('derives canonical root and detail route requests from the case catalog', () => {
    expect(CONTEXT_ROUTE_REGISTRATION_REQUESTS[0]).toMatchObject({
      routeId: 'workbench.contexts',
      path: '/workbench/contexts',
      owner: 'p23',
      area: 'workbench',
      target: 'page',
    });
    expect(CONTEXT_ROUTE_REGISTRATION_REQUESTS.slice(1).map((request) => request.path)).toEqual(
      CONTEXT_EXAMPLES.map((example) => `/workbench/contexts/${example.id}`),
    );
  });
});

describe('Contexts pages', () => {
  it('places the representative Example before the single-source list', () => {
    const markup = renderPage(createElement(ContextsRootPage));

    expect(markup.indexOf('대표 Example')).toBeLessThan(markup.indexOf('사례 목록'));
    expect(markup).toContain('data-featured-context="landing"');
    expect(markup.match(/data-context-card=/g)).toHaveLength(CONTEXT_EXAMPLES.length);
  });

  it('renders every legacy screen in the actual preview and gives UI comparisons', () => {
    for (const example of CONTEXT_EXAMPLES) {
      const markup = renderPage(createElement(ContextDetailPage, { contextId: example.id }));

      expect(markup).toContain(`data-context-preview="${example.id}"`);
      expect(markup).toContain('UI 비교');
      expect(markup).toContain(example.title);
      expect(markup).toContain(getComparisonExample(example)?.title ?? '');
    }
  });

  it('shows comparison controls only for layouts and gives an unknown case a safe fallback', () => {
    const layoutMarkup = renderPage(createElement(ContextDetailPage, { contextId: 'landing' }));
    const serviceMarkup = renderPage(createElement(ContextDetailPage, { contextId: 'service' }));
    const unknownMarkup = renderPage(createElement(ContextDetailPage, { contextId: 'unknown' }));

    expect(layoutMarkup).toContain('data-context-controls');
    expect(layoutMarkup).toContain('Palette (Brand)');
    expect(serviceMarkup).not.toContain('data-context-controls');
    expect(unknownMarkup).toContain('사례를 찾을 수 없습니다');
  });

  it('does not render the unapproved fixture marker into any public case page', () => {
    const rootMarkup = renderPage(createElement(ContextsRootPage));
    const detailMarkup = CONTEXT_EXAMPLES
      .map((example) => renderPage(createElement(ContextDetailPage, { contextId: example.id })))
      .join('');

    expect(rootMarkup).not.toContain(UNAPPROVED_PROJECT_CASE_FIXTURE.privateContentMarker);
    expect(detailMarkup).not.toContain(UNAPPROVED_PROJECT_CASE_FIXTURE.privateContentMarker);
  });
});
