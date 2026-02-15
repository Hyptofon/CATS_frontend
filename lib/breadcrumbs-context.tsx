"use client";

import { createContext, useContext, useState, ReactNode } from "react";

interface BreadcrumbsContextType {
    setLabel: (segment: string, label: string) => void;
    getLabel: (segment: string) => string | undefined;
}

const BreadcrumbsContext = createContext<BreadcrumbsContextType | undefined>(undefined);

export function BreadcrumbsProvider({ children }: { children: ReactNode }) {
    const [labels, setLabels] = useState<Record<string, string>>({});

    const setLabel = (segment: string, label: string) => {
        setLabels((prev) => {
            // Only update if changed to avoid loops
            if (prev[segment] === label) return prev;
            return { ...prev, [segment]: label };
        });
    };

    const getLabel = (segment: string) => labels[segment];

    return (
        <BreadcrumbsContext.Provider value={{ setLabel, getLabel }}>
            {children}
        </BreadcrumbsContext.Provider>
    );
}

export function useBreadcrumbs() {
    const context = useContext(BreadcrumbsContext);
    if (context === undefined) {
        throw new Error("useBreadcrumbs must be used within a BreadcrumbsProvider");
    }
    return context;
}
