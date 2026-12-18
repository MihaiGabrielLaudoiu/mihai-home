"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { Search, X } from "lucide-react";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

const DEBOUNCE_MS = 150;

export default function SearchBar({
  value,
  onChange,
  placeholder = "Buscar servicio...",
}: SearchBarProps) {
  const [localValue, setLocalValue] = useState(value);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (value === "") setLocalValue("");
  }, [value]);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const next = e.target.value;
      setLocalValue(next);
      if (timerRef.current !== null) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => onChange(next), DEBOUNCE_MS);
    },
    [onChange]
  );

  const handleClear = useCallback(() => {
    if (timerRef.current !== null) clearTimeout(timerRef.current);
    setLocalValue("");
    onChange("");
  }, [onChange]);

  return (
    <div className="relative w-full max-w-sm">
      <Search
        size={14}
        className="absolute left-3 top-1/2 -translate-y-1/2 text-tn-text-secondary pointer-events-none"
        aria-hidden="true"
      />
      <input
        type="text"
        value={localValue}
        onChange={handleChange}
        placeholder={placeholder}
        className="w-full pl-9 pr-8 py-2 rounded-lg text-sm bg-tn-bg-card border border-tn-border text-tn-text-primary placeholder:text-tn-text-secondary outline-none focus:border-tn-accent-blue/60 focus:ring-1 focus:ring-tn-accent-blue/20 transition-colors duration-150"
        aria-label="Buscar servicio"
      />
      {localValue !== "" && (
        <button
          type="button"
          onClick={handleClear}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-tn-text-secondary hover:text-tn-text-primary transition-colors p-0.5 rounded"
          aria-label="Limpiar búsqueda"
        >
          <X size={12} />
        </button>
      )}
    </div>
  );
}
