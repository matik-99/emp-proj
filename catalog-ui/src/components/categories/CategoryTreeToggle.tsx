export function CategoryTreeToggle({
  categoryName,
  expanded,
  onToggle,
}: {
  categoryName: string;
  expanded: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      className="categories-tree-toggle"
      aria-label={`${expanded ? 'Collapse' : 'Expand'} ${categoryName}`}
      aria-expanded={expanded}
      onClick={onToggle}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        className={`categories-tree-icon${expanded ? ' is-expanded' : ''}`}
      >
        <path d="m5 6 3 3 3-3" />
      </svg>
    </button>
  );
}
