import type {
  ComparisonState,
  ContentValue,
  DocumentCodec,
  ExportArtifact,
  PlaygroundBlock,
  PlaygroundComposition,
  ThemeStudioDraft,
  WorkbenchDocument,
} from '@app/workbench-contract/contracts.type';
import { CURRENT_DOCUMENT_SCHEMA } from './document-migrations';

export class InvalidWorkbenchDocumentError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidWorkbenchDocumentError';
  }
}

export class WorkbenchDocumentCodec implements DocumentCodec {
  encode(document: WorkbenchDocument): ExportArtifact {
    assertWorkbenchDocument(document);
    if (document.schemaVersion !== CURRENT_DOCUMENT_SCHEMA[document.kind]) {
      throw new InvalidWorkbenchDocumentError('Only the current document schema can be exported.');
    }

    return {
      fileName: `${safeFileStem(document.title)}.yamang-${document.kind}.json`,
      mediaType: 'application/json',
      contents: `${JSON.stringify(document, null, 2)}\n`,
    };
  }

  decode(contents: string): WorkbenchDocument {
    let parsed: unknown;
    try {
      parsed = JSON.parse(contents) as unknown;
    } catch {
      throw new InvalidWorkbenchDocumentError('The selected file does not contain valid JSON.');
    }

    assertWorkbenchDocument(parsed);
    if (parsed.schemaVersion > CURRENT_DOCUMENT_SCHEMA[parsed.kind]) {
      throw new InvalidWorkbenchDocumentError('This document was created by a newer Workbench version.');
    }
    return parsed;
  }
}

export function assertWorkbenchDocument(value: unknown): asserts value is WorkbenchDocument {
  if (!isRecord(value)) throw new InvalidWorkbenchDocumentError('Document must be a JSON object.');
  if (typeof value.id !== 'string' || value.id.trim().length === 0) {
    throw new InvalidWorkbenchDocumentError('Document id is required.');
  }
  if (value.kind !== 'theme' && value.kind !== 'composition') {
    throw new InvalidWorkbenchDocumentError('Document kind must be theme or composition.');
  }
  if (!Number.isSafeInteger(value.schemaVersion) || Number(value.schemaVersion) < 1) {
    throw new InvalidWorkbenchDocumentError('Document schemaVersion must be a positive integer.');
  }
  if (
    typeof value.title !== 'string' ||
    value.title.trim().length === 0 ||
    typeof value.createdAt !== 'string' ||
    !Number.isFinite(Date.parse(value.createdAt)) ||
    typeof value.updatedAt !== 'string' ||
    !Number.isFinite(Date.parse(value.updatedAt))
  ) {
    throw new InvalidWorkbenchDocumentError('Document title and timestamps are required.');
  }
  if (value.contractVersion !== undefined && typeof value.contractVersion !== 'string') {
    throw new InvalidWorkbenchDocumentError('Document contractVersion must be a string.');
  }

  if (value.kind === 'theme') {
    if (!isThemeDraft(value.draft)) throw new InvalidWorkbenchDocumentError('Theme document draft is invalid.');
    return;
  }
  if (!isPlaygroundComposition(value.composition)) throw new InvalidWorkbenchDocumentError('Composition document graph is invalid.');
  if (!isComparisonState(value.comparison)) throw new InvalidWorkbenchDocumentError('Composition comparison conditions are invalid.');
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isThemeDraft(value: unknown): value is ThemeStudioDraft {
  if (!isRecord(value) || typeof value.documentId !== 'string') return false;
  if (value.basePresetId !== null && typeof value.basePresetId !== 'string') return false;
  if (!isScalarRecord(value.values) || typeof value.isDirty !== 'boolean') return false;
  if (typeof value.updatedAt !== 'string' || !Number.isFinite(Date.parse(value.updatedAt))) return false;
  if (!['preset', 'color', 'typography', 'space-and-size', 'shape', 'surface', 'motion', 'overrides'].includes(String(value.activeSection))) return false;
  if (!isRecord(value.applyScope) || typeof value.applyScope.kind !== 'string') return false;
  if (value.applyScope.kind === 'preview') return typeof value.applyScope.previewId === 'string';
  if (value.applyScope.kind === 'comparison-side') return value.applyScope.side === 'A' || value.applyScope.side === 'B';
  return value.applyScope.kind === 'all-previews';
}

function isComparisonState(value: unknown): value is ComparisonState {
  if (!isRecord(value) || (value.mode !== 'split' && value.mode !== 'switch')) return false;
  if (value.activeSide !== 'A' && value.activeSide !== 'B') return false;
  if (!isRecord(value.conditions)) return false;
  return isPreviewCondition(value.conditions.A) && isPreviewCondition(value.conditions.B);
}

function isPreviewCondition(value: unknown): boolean {
  return isRecord(value) &&
    (value.themeDocumentId === null || typeof value.themeDocumentId === 'string') &&
    typeof value.modeId === 'string' &&
    typeof value.density === 'string' &&
    typeof value.logicalViewportWidth === 'number' &&
    Number.isFinite(value.logicalViewportWidth) &&
    value.logicalViewportWidth >= 320 &&
    isStringRecord(value.localOverrides);
}

function isPlaygroundComposition(value: unknown): value is PlaygroundComposition {
  if (!isRecord(value) || typeof value.id !== 'string' || typeof value.rootBlockId !== 'string' || !isRecord(value.blocks)) return false;
  const entries = Object.entries(value.blocks);
  if (entries.length === 0) return false;
  const blocks = new Map<string, PlaygroundBlock>();
  for (const [entryId, block] of entries) {
    if (!isPlaygroundBlock(block) || block.id !== entryId) return false;
    blocks.set(entryId, block);
  }

  const root = blocks.get(value.rootBlockId);
  if (!root || root.kind !== 'container' || root.parentId !== null) return false;
  const parentByChild = new Map<string, string>();
  for (const block of blocks.values()) {
    for (const childId of getChildIds(block)) {
      const child = blocks.get(childId);
      if (!child || child.parentId !== block.id || parentByChild.has(childId)) return false;
      parentByChild.set(childId, block.id);
    }
  }

  const visited = new Set<string>();
  const pending = [value.rootBlockId];
  while (pending.length > 0) {
    const blockId = pending.pop();
    if (!blockId || visited.has(blockId)) return false;
    visited.add(blockId);
    const block = blocks.get(blockId);
    if (block) pending.push(...getChildIds(block));
  }
  return visited.size === blocks.size;
}

function isPlaygroundBlock(value: unknown): value is PlaygroundBlock {
  if (!isRecord(value) || typeof value.id !== 'string' || typeof value.label !== 'string') return false;
  if (value.parentId !== null && typeof value.parentId !== 'string') return false;
  if (value.kind === 'container') {
    return isStringArray(value.childBlockIds) && isContainerLayout(value.layout);
  }
  if (value.kind === 'ui-pattern') {
    return typeof value.assetId === 'string' &&
      isStringRecord(value.variants) &&
      Array.isArray(value.slots) &&
      value.slots.every((slot) => isRecord(slot) && typeof slot.slotId === 'string' && typeof slot.label === 'string' && isStringArray(slot.childBlockIds));
  }
  return value.kind === 'content' && isContentValue(value.content);
}

function isContainerLayout(value: unknown): boolean {
  return isRecord(value) &&
    (value.kind === 'stack' || value.kind === 'row' || value.kind === 'grid') &&
    (value.gap === undefined || isNonNegativeNumber(value.gap)) &&
    (value.padding === undefined || isNonNegativeNumber(value.padding)) &&
    (value.width === undefined || typeof value.width === 'number' || value.width === 'auto' || value.width === 'full');
}

function isContentValue(value: unknown): value is ContentValue {
  if (!isRecord(value)) return false;
  if (value.kind === 'text') return typeof value.text === 'string';
  if (value.kind === 'heading') return typeof value.text === 'string' && (value.level === 1 || value.level === 2 || value.level === 3);
  return value.kind === 'image' && typeof value.src === 'string' && typeof value.alt === 'string';
}

function getChildIds(block: PlaygroundBlock): readonly string[] {
  if (block.kind === 'container') return block.childBlockIds;
  if (block.kind === 'ui-pattern') return block.slots.flatMap((slot) => slot.childBlockIds);
  return [];
}

function isScalarRecord(value: unknown): value is Record<string, string | number | boolean> {
  if (!isRecord(value)) return false;
  return Object.values(value).every((entry) => typeof entry === 'string' || typeof entry === 'number' && Number.isFinite(entry) || typeof entry === 'boolean');
}

function isStringRecord(value: unknown): value is Record<string, string> {
  return isRecord(value) && Object.values(value).every((entry) => typeof entry === 'string');
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((entry) => typeof entry === 'string');
}

function isNonNegativeNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

function safeFileStem(title: string): string {
  const stem = Array.from(title)
    .map((character) => {
      const codePoint = character.codePointAt(0) ?? 0;
      return '<>:"/\\|?*'.includes(character) || codePoint < 32 ? '-' : character;
    })
    .join('')
    .normalize('NFC')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[. ]+$/g, '')
    .slice(0, 80);
  return stem.length > 0 ? stem : 'workbench-document';
}
