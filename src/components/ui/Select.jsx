import React, { useState, useRef, useEffect, useId } from "react";
import Popper from "@mui/material/Popper";

const menuModifiers = [
    { name: "offset", options: { offset: [0, 6] } },
    { name: "preventOverflow", options: { padding: 8 } },
    {
        name: "matchTriggerWidth",
        enabled: true,
        phase: "beforeWrite",
        requires: ["computeStyles"],
        fn: ({ state }) => { state.styles.popper.width = `${state.rects.reference.width}px`; },
    },
];

function cls(...s) {
    return s.filter(Boolean).join(" ");
}

export function Select({ label, value, onChange, options = [], disabled = false, className, renderOption, ariaLabel }) {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef(null);
    const triggerRef = useRef(null);
    const menuRef = useRef(null);
    const menuId = useId();

    // Find selected option
    const selectedOption = options.find(o => String(o.value) === String(value));
    const displayLabel = selectedOption ? selectedOption.label : "Seleccionar...";

    // Close when clicking outside
    useEffect(() => {
        function handleClickOutside(event) {
            if (!containerRef.current?.contains(event.target) && !menuRef.current?.contains(event.target)) {
                setIsOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleSelect = (val) => {
        if (onChange) {
            onChange(val);
        }
        setIsOpen(false);
        triggerRef.current?.focus();
    };

    const handleKeyDown = (event) => {
        if (event.key === "Escape") {
            event.preventDefault();
            event.stopPropagation();
            setIsOpen(false);
            triggerRef.current?.focus();
        }
        if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
            event.preventDefault();
            const items = Array.from(menuRef.current?.querySelectorAll("button") || []);
            const current = items.indexOf(document.activeElement);
            const next = event.key === "Home" ? 0 : event.key === "End" ? items.length - 1
                : event.key === "ArrowDown" ? (current + 1) % items.length
                : (current <= 0 ? items.length - 1 : current - 1);
            items[next]?.focus();
        }
    };

    return (
        <div ref={containerRef} className={cls("flex min-w-0 flex-col gap-1.5 relative w-full", disabled && "opacity-50", className)}>
            {label && <span className="ml-1 text-[11px] font-black uppercase tracking-wider text-on-surface-variant/70">{label}</span>}
            
            <button
                type="button"
                ref={triggerRef}
                aria-label={ariaLabel ? ariaLabel + ": " + displayLabel : label || displayLabel}
                aria-expanded={isOpen && !disabled}
                aria-controls={isOpen ? menuId : undefined}
                aria-haspopup="listbox"
                disabled={disabled}
                onClick={() => setIsOpen(!isOpen)}
                onKeyDown={event => {
                    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                        event.preventDefault();
                        setIsOpen(true);
                        requestAnimationFrame(() => menuRef.current?.querySelector(event.key === "ArrowUp" ? "button:last-child" : "button")?.focus());
                    }
                }}
                className="h-12 min-w-0 w-full flex items-center justify-between rounded-2xl border border-outline-variant/10 bg-surface-container-low px-4 text-sm font-bold text-on-surface outline-none transition-all hover:bg-surface-container focus:border-primary/50 focus:ring-4 focus:ring-primary/5 shadow-sm text-left disabled:cursor-not-allowed cursor-pointer"
            >
                {renderOption && selectedOption
                    ? renderOption(selectedOption, { trigger: true })
                    : <span className="truncate">{displayLabel}</span>}
                <span className={cls("material-symbols-outlined text-lg transition-transform duration-300 text-on-surface-variant/70", isOpen && "rotate-180")}>
                    keyboard_arrow_down
                </span>
            </button>

            <Popper open={isOpen && !disabled} anchorEl={() => triggerRef.current} placement="bottom-start" modifiers={menuModifiers} popperOptions={{ strategy: "fixed" }} style={{ zIndex: 1300 }}>
                <div ref={menuRef} id={menuId} role="listbox" aria-label={ariaLabel || label || "Opciones"} onKeyDown={handleKeyDown} onBlur={event => {
                    if (!menuRef.current?.contains(event.relatedTarget) && !containerRef.current?.contains(event.relatedTarget)) setIsOpen(false);
                }} className="w-full max-w-[calc(100vw-16px)] max-h-[min(15rem,calc(100dvh-2rem))] overflow-y-auto overscroll-contain bg-surface-container-high border border-outline-variant/20 rounded-2xl shadow-xl py-2">
                    {options.length === 0 ? (
                        <div className="px-4 py-2.5 text-xs font-bold text-on-surface-variant/50 text-center">
                            Sin opciones
                        </div>
                    ) : (
                        options.map((o) => {
                            const isSelected = String(o.value) === String(value);
                            return (
                                <button
                                    key={o.value}
                                    type="button"
                                    role="option"
                                    aria-selected={isSelected}
                                    onClick={() => handleSelect(o.value)}
                                    className={cls(
                                        "w-full text-left px-4 py-2.5 text-sm font-bold transition-colors flex items-center justify-between cursor-pointer",
                                        isSelected 
                                            ? "bg-primary/10 text-primary font-black" 
                                            : "text-on-surface hover:bg-surface-container-highest"
                                    )}
                                >
                                    {renderOption
                                        ? renderOption(o, { trigger: false })
                                        : <span className="truncate">{o.label}</span>}
                                    {isSelected && (
                                        <span className="material-symbols-outlined text-sm font-bold text-primary">
                                            check
                                        </span>
                                    )}
                                </button>
                            );
                        })
                    )}
                </div>
            </Popper>
        </div>
    );
}
