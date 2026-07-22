import "./SearchBar.css";
import { SEARCH_PLACEHOLDER, SEARCH_ARIA, CLEAR_SEARCH } from "../constants/labels";
import { FiX } from "react-icons/fi";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
}

export function SearchBar({ value, onChange }: SearchBarProps) {
  return (
    <div className="search-bar">
      <input
        type="search"
        aria-label={SEARCH_ARIA}
        placeholder={SEARCH_PLACEHOLDER}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      {value && (
        <button type="button" className="search-clear" onClick={() => onChange("")} aria-label={CLEAR_SEARCH}>
          <FiX aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
