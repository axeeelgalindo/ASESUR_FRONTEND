import React, { useEffect } from "react";

export function Drawer({ open, onClose, children, widthClass = "max-w-xl" }) {
    useEffect(() => {
        if (open) {
            document.body.style.overflow = "hidden";
        } else {
            document.body.style.overflow = "";
        }
        return () => {
            document.body.style.overflow = "";
        };
    }, [open]);

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-[70] flex justify-end">
            <div
                className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
                onClick={onClose}
            />
            <div className={`relative ${widthClass} w-full bg-surface-container h-dvh max-h-dvh min-w-0 shadow-2xl overflow-y-auto overscroll-contain animate-in slide-in-from-right duration-300`}>
                {children}
            </div>
        </div>
    );
}
