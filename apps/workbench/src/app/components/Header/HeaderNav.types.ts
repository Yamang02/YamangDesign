export interface HeaderNavProps {
  readonly activePage?: string;
  readonly onSelect?: (pageId: string) => void;
  readonly onOpenSettings?: () => void;
}
