"use client";

import { createContext, useCallback, useContext, useRef, useState } from "react";
import styles from "./Toast.module.css";

const ToastContext = createContext(null);
export const useToast = () => useContext(ToastContext);

const variants = {
    success: ["check_circle", 4, "text-emerald-700 dark:text-emerald-300"],
    info: ["info", 4, "text-sky-700 dark:text-sky-300"],
    warning: ["warning", 6, "text-amber-700 dark:text-amber-300"],
    error: ["error", 8, "text-red-700 dark:text-red-300"],
};

function Toast({ item, remove }) {
    const [closing, setClosing] = useState(false);
    const [icon, seconds, color] = variants[item.type];
    return (
        <div className={`${styles.card} ${color} pointer-events-auto flex gap-3 overflow-hidden relative rounded-2xl border border-outline-variant/30 bg-white dark:bg-surface-container-high p-4 shadow-xl`}
            data-closing={closing}
            onAnimationEnd={e => {
                if (closing && e.target === e.currentTarget) remove(item.id);
            }}>
            <span aria-hidden="true" className="material-symbols-outlined">{icon}</span>
            <div className="min-w-0 flex-1 break-words" role={item.type === "error" ? "alert" : "status"} aria-atomic="true">
                <div className="text-sm font-bold text-on-surface">{item.title}</div>
                <div className="mt-1 text-sm leading-5 text-on-surface-variant">{item.detail}</div>
            </div>
            <button type="button" aria-label="Cerrar aviso" onClick={() => setClosing(true)}
                className="flex size-8 -m-1 items-center justify-center rounded-lg text-on-surface-variant hover:bg-surface-container-highest focus-visible:outline-primary">
                <span className="material-symbols-outlined" aria-hidden="true">close</span>
            </button>
            <span aria-hidden="true" className={styles.progress} style={{ animationDuration: seconds + "s" }}
                onAnimationEnd={() => setClosing(true)} />
        </div>
    );
}

export function ToastProvider({ children }) {
    const [items, setItems] = useState([]);
    const nextId = useRef(0);
    const toast = useCallback((type, title, detail) => {
        const item = { id: ++nextId.current, type, title, detail };
        setItems(queue => [...queue, item]);
    }, []);
    const remove = id => setItems(queue => queue.filter(item => item.id !== id));

    return (
        <ToastContext.Provider value={toast}>
            {children}
            <div className="pointer-events-none fixed inset-x-3 top-[max(1rem,env(safe-area-inset-top))] z-[100000] mx-auto flex max-w-sm flex-col gap-3 sm:left-auto sm:right-5 sm:w-96">
                {items.slice(0, 3).map(item => <Toast key={item.id} item={item} remove={remove} />)}
            </div>
        </ToastContext.Provider>
    );
}
