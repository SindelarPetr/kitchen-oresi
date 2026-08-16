import { useMemo, useState } from "react";
import { FinishSwatch } from "./FinishSwatch";

export type SwatchItem = {
  id: string;
  color: string;
  label: string;
  image?: string;
  disabled?: boolean;
};

type Filter = { id: string; label: string };

type Props = {
  items: SwatchItem[];
  selected: string;
  onSelect: (id: string) => void;
  searchable?: boolean;
  filters?: Filter[];
  filter?: string;
  onFilter?: (id: string) => void;
  collapsedRows?: number;
  columns?: number;
};

export const SwatchPicker = ({
  items,
  selected,
  onSelect,
  searchable = false,
  filters,
  filter,
  onFilter,
  collapsedRows = 2,
  columns = 4,
}: Props) => {
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState(false);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) => item.label.toLowerCase().includes(q));
  }, [items, query]);

  const limit = collapsedRows * columns;
  const collapsed = !expanded && visible.length > limit;
  const shown = collapsed ? visible.slice(0, limit) : visible;
  const hidden = Math.max(0, visible.length - shown.length);

  return (
    <div className="swatch-picker">
      {filters && filters.length > 1 && onFilter && (
        <div className="seg seg--compact seg--wrap">
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              className={filter === f.id ? "seg-btn active" : "seg-btn"}
              onClick={() => onFilter(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>
      )}
      {searchable && items.length > limit && (
        <input
          type="search"
          className="search-field"
          placeholder="Search finishes"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      )}
      <div className="swatch-grid swatch-grid--dense">
        {shown.map((item) => (
          <FinishSwatch
            key={item.id}
            color={item.color}
            image={item.image}
            label={item.label}
            selected={selected === item.id}
            disabled={item.disabled}
            onClick={() => !item.disabled && onSelect(item.id)}
          />
        ))}
      </div>
      {visible.length > limit && (
        <button
          type="button"
          className="btn btn-sm btn-ghost swatch-more"
          onClick={() => setExpanded((v) => !v)}
        >
          {collapsed ? `Show all (${hidden} more)` : "Show less"}
        </button>
      )}
    </div>
  );
};
