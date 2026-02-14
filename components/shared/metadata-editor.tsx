"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";

interface MetadataEditorProps {
    value?: Record<string, string> | null;
    onChange: (value: Record<string, string> | null) => void;
}

interface KeyValuePair {
    id: string;
    key: string;
    value: string;
}

export function MetadataEditor({ value, onChange }: MetadataEditorProps) {
    const [pairs, setPairs] = useState<KeyValuePair[]>([]);

    // Initialize pairs from value
    useEffect(() => {
        if (!value || Object.keys(value).length === 0) {
            setPairs([]);
            return;
        }

        const newPairs = Object.entries(value).map(([k, v]) => ({
            id: Math.random().toString(36).substring(7),
            key: k,
            value: v,
        }));
        setPairs(newPairs);
    }, []);

    const updateParent = (currentPairs: KeyValuePair[]) => {
        if (currentPairs.length === 0) {
            onChange(null);
            return;
        }
        const record: Record<string, string> = {};
        currentPairs.forEach((p) => {
            if (p.key.trim()) {
                record[p.key] = p.value;
            }
        });
        onChange(record);
    };

    const addPair = () => {
        const newPairs = [...pairs, { id: Math.random().toString(36).substring(7), key: "", value: "" }];
        setPairs(newPairs);
    };

    const removePair = (id: string) => {
        const newPairs = pairs.filter((p) => p.id !== id);
        setPairs(newPairs);
        updateParent(newPairs);
    };

    const updatePair = (id: string, field: "key" | "value", newValue: string) => {
        const newPairs = pairs.map((p) =>
            p.id === id ? { ...p, [field]: newValue } : p
        );
        setPairs(newPairs);
        updateParent(newPairs);
    };

    return (
        <div className="space-y-2">
            <div className="rounded-md border">
                <div className="grid grid-cols-[1fr,1fr,40px] gap-2 p-2 bg-muted/50 text-xs font-medium text-muted-foreground border-b text-center">
                    <div className="text-left px-2">Параметр</div>
                    <div className="text-left px-2">Значення</div>
                    <div></div>
                </div>
                <div className="p-2 space-y-2">
                    {pairs.length === 0 ? (
                        <div className="text-center py-4 text-sm text-muted-foreground">
                            Немає додаткових параметрів
                        </div>
                    ) : (
                        pairs.map((pair) => (
                            <div key={pair.id} className="grid grid-cols-[1fr,1fr,40px] gap-2 items-center group">
                                <Input
                                    placeholder="Назва"
                                    value={pair.key}
                                    onChange={(e) => updatePair(pair.id, "key", e.target.value)}
                                    className="h-8"
                                />
                                <Input
                                    placeholder="Значення"
                                    value={pair.value}
                                    onChange={(e) => updatePair(pair.id, "value", e.target.value)}
                                    className="h-8"
                                />
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => removePair(pair.id)}
                                    className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                                    title="Видалити"
                                >
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </div>
                        ))
                    )}
                </div>
            </div>
            <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addPair}
                className="w-full border-dashed"
            >
                <Plus className="h-4 w-4 mr-2" />
                Додати параметр
            </Button>
        </div>
    );
}
