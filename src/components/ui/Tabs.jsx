// src/components/ui/Tabs.jsx
// src/components/ui/Tabs.jsx
import React from 'react';

function cls(...s) {
  return s.filter(Boolean).join(" ");
}

export function Tabs({ tab, setTab, items, value, onChange }) {
  // Support both APIs (tab/setTab vs value/onChange)
  const activeValue = value !== undefined ? value : tab;
  const handleChange = onChange || setTab;

  return (
    <div className="grid grid-cols-2 auto-rows-fr gap-2 lg:flex min-w-0 rounded-2xl border border-outline-variant/20 bg-surface-container-low p-2">
      {items.map((it, index) => {
        const itemKey = it.value !== undefined ? it.value : it.key;
        const active = activeValue === itemKey;
        return (
          <button
            key={itemKey}
            onClick={() => handleChange(itemKey)}
            className={cls(
              "relative flex min-w-0 min-h-16 lg:min-h-12 px-3 flex-1 items-center justify-center gap-2 rounded-xl py-3 text-[11px] sm:text-xs font-semibold leading-snug text-center transition-colors duration-150 motion-reduce:transition-none",
              items.length % 2 === 1 && index === items.length - 1 && "col-span-2 lg:col-auto",
              active
                ? "bg-primary text-on-primary shadow-sm"
                : "text-on-surface-variant hover:bg-on-surface/5"
            )}
            type="button"
          >
            {it.icon && <span className="material-symbols-outlined shrink-0 text-lg" aria-hidden="true">{it.icon}</span>}
            <span className="min-w-0 wrap-break-word">{it.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export default Tabs;
