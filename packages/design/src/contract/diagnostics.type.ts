export type DiagnosticSeverity = 'error' | 'warning' | 'recommendation';

export interface Diagnostic {
  readonly severity: DiagnosticSeverity;
  readonly code: string;
  readonly message: string;
  readonly assetId?: string;
  readonly path?: string;
  readonly referenceId?: string;
}
