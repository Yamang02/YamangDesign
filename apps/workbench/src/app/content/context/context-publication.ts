export const CONTEXT_PUBLICATION_STATUS = {
  example: 'Example',
  projectCase: 'Project Case (approval required)',
} as const;

export type ContextPublicationStatus = (typeof CONTEXT_PUBLICATION_STATUS)[keyof typeof CONTEXT_PUBLICATION_STATUS];

export interface ContextPublicationRecord {
  readonly publicationStatus: ContextPublicationStatus;
  readonly userApproved?: boolean;
}

export function isContextPublic(record: ContextPublicationRecord): boolean {
  return record.publicationStatus === CONTEXT_PUBLICATION_STATUS.example ||
    (record.publicationStatus === CONTEXT_PUBLICATION_STATUS.projectCase && record.userApproved === true);
}
