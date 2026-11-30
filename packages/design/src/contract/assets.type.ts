export type AssetLevel = 'foundation' | 'recipe' | 'composition' | 'content';

export type AssetLifecycle = 'experimental' | 'candidate' | 'stable';

export type ConsumerFormat = 'css' | 'typescript' | 'json';

export interface AssetReference {
  readonly targetId: string;
  readonly requiredAt: 'build' | 'consumer';
  readonly formats: readonly ConsumerFormat[];
}

export interface AssetRegistryEntry<TLevel extends AssetLevel = AssetLevel> {
  readonly id: string;
  readonly level: TLevel;
  readonly lifecycle: AssetLifecycle;
  readonly isPublic: boolean;
  readonly packageIncluded: boolean;
  readonly references: readonly AssetReference[];
}

export interface PatternIdentity {
  readonly name: string;
  readonly purpose: string;
  readonly context: readonly string[];
}
