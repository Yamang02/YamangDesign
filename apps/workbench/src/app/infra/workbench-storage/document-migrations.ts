import type {
  DocumentMigration,
  PersistedDocumentKind,
  WorkbenchDocument,
} from '@app/workbench-contract/contracts.type';

export const CURRENT_DOCUMENT_SCHEMA: Readonly<Record<PersistedDocumentKind, number>> = {
  theme: 1,
  composition: 1,
};

export class DocumentMigrationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DocumentMigrationError';
  }
}

export function migrateDocument(
  document: WorkbenchDocument,
  migrations: readonly DocumentMigration[] = [],
  targetVersion = CURRENT_DOCUMENT_SCHEMA[document.kind],
): WorkbenchDocument {
  if (document.schemaVersion > targetVersion) {
    throw new DocumentMigrationError(
      `Document schema ${document.schemaVersion} is newer than supported schema ${targetVersion}.`,
    );
  }

  let current = document;
  while (current.schemaVersion < targetVersion) {
    const migration = migrations.find(
      (candidate) => candidate.kind === current.kind && candidate.fromSchemaVersion === current.schemaVersion,
    );
    if (!migration || migration.toSchemaVersion !== current.schemaVersion + 1) {
      throw new DocumentMigrationError(
        `No sequential ${current.kind} migration exists for schema ${current.schemaVersion}.`,
      );
    }

    const migrated = migration.migrate(current);
    if (
      migrated.id !== current.id ||
      migrated.kind !== current.kind ||
      migrated.schemaVersion !== migration.toSchemaVersion
    ) {
      throw new DocumentMigrationError('A document migration changed its identity or returned an unexpected schema.');
    }
    current = migrated;
  }

  return current;
}
