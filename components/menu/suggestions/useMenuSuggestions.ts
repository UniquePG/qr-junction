"use client";

import { useEffect, useRef, useState } from "react";
import type { GuestSuggestionItem, SuggestionMode } from "@/lib/menu/suggestions/types";

type State = {
  loading: boolean;
  mode: SuggestionMode;
  items: GuestSuggestionItem[];
};

function sessionKey() {
  if (typeof window === "undefined") return null;
  try {
    const key = "qj-suggest-session";
    const existing = localStorage.getItem(key);
    if (existing) return existing;
    const next = `s_${Math.random().toString(36).slice(2)}_${Date.now().toString(36)}`;
    localStorage.setItem(key, next);
    return next;
  } catch {
    return null;
  }
}

export function useMenuSuggestions(input: {
  enabled: boolean;
  restaurantId: number;
  menuId: number;
  itemId: number | null;
  plateItemIds?: number[];
}) {
  const canFetch = Boolean(input.enabled && input.itemId && input.restaurantId && input.menuId);
  const [state, setState] = useState<State>(() => ({
    loading: canFetch,
    mode: "off",
    items: [],
  }));
  const plateKey = (input.plateItemIds || []).slice().sort((a, b) => a - b).join(",");
  const reqRef = useRef(0);

  useEffect(() => {
    if (!input.enabled || !input.itemId || !input.restaurantId || !input.menuId) {
      setState({ loading: false, mode: "off", items: [] });
      return;
    }

    const req = ++reqRef.current;
    setState((prev) => ({ ...prev, loading: true }));

    const params = new URLSearchParams({
      restaurantId: String(input.restaurantId),
      menuId: String(input.menuId),
      itemId: String(input.itemId),
    });
    if (plateKey) params.set("plateItemIds", plateKey);
    const session = sessionKey();
    if (session) params.set("sessionKey", session);

    fetch(`/api/public/menu-suggestions?${params.toString()}`)
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (req !== reqRef.current) return;
        if (!res.ok) {
          setState({ loading: false, mode: "off", items: [] });
          return;
        }
        setState({
          loading: false,
          mode: data.mode === "manual" || data.mode === "ai" || data.mode === "off" ? data.mode : "off",
          items: Array.isArray(data.items) ? data.items : [],
        });
      })
      .catch(() => {
        if (req !== reqRef.current) return;
        setState({ loading: false, mode: "off", items: [] });
      });
  }, [input.enabled, input.restaurantId, input.menuId, input.itemId, plateKey]);

  return state;
}

export function logSuggestionEvent(input: {
  restaurantId: number;
  menuId: number;
  sourceItemId: number;
  suggestedItemId: number;
  event: "ADD" | "DISMISS";
}) {
  const session = sessionKey();
  void fetch("/api/public/menu-suggestions/events", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...input, sessionKey: session }),
  }).catch(() => undefined);
}
