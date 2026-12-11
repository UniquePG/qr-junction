"use client";

import { useEffect, useRef, useState } from "react";

type DeliveryAddressLike = {
  postalCode: string;
  city: string;
  district: string;
  state: string;
  country: string;
};

/**
 * When a 6-digit India PIN is entered, fill city / district / state from India Post.
 */
export function useDeliveryPinLookup<T extends DeliveryAddressLike>(
  delivery: T | undefined,
  onDelivery: ((next: T) => void) | undefined,
) {
  const [looking, setLooking] = useState(false);
  const [note, setNote] = useState("");
  const lastLookup = useRef("");
  const seq = useRef(0);
  const deliveryRef = useRef(delivery);
  const onDeliveryRef = useRef(onDelivery);
  deliveryRef.current = delivery;
  onDeliveryRef.current = onDelivery;

  const pin = delivery?.postalCode.replace(/\s+/g, "") || "";

  useEffect(() => {
    if (!deliveryRef.current || !onDeliveryRef.current) return;
    if (!/^\d{6}$/.test(pin)) {
      if (pin.length > 0 && pin.length < 6) setNote("Enter the 6-digit PIN code.");
      else if (!pin) setNote("");
      return;
    }
    if (lastLookup.current === pin) return;

    const id = ++seq.current;
    const timer = window.setTimeout(async () => {
      lastLookup.current = pin;
      setLooking(true);
      setNote("Looking up this PIN…");
      try {
        const res = await fetch(`/api/public/address?pin=${encodeURIComponent(pin)}`);
        const json = await res.json().catch(() => ({}));
        if (id !== seq.current) return;
        if (!res.ok) {
          lastLookup.current = "";
          setNote(json.error || "No post office found. Type city, district, and state.");
          return;
        }
        const current = deliveryRef.current;
        const apply = onDeliveryRef.current;
        if (!current || !apply) return;
        // Only apply if the guest is still on the same PIN.
        if (current.postalCode.replace(/\s+/g, "") !== pin) return;
        apply({
          ...current,
          postalCode: pin,
          city: json.city || current.city,
          district: json.district || current.district,
          state: json.state || current.state,
          country: json.country || current.country || "India",
        });
        const districtLabel =
          json.district && json.district !== json.city ? `${json.district} district` : null;
        const place = [json.city, districtLabel, json.state].filter(Boolean).join(", ");
        setNote(place ? `Filled from PIN: ${place}` : "PIN matched.");
      } catch {
        if (id !== seq.current) return;
        lastLookup.current = "";
        setNote("PIN lookup unavailable. Type city, district, and state.");
      } finally {
        if (id === seq.current) setLooking(false);
      }
    }, 400);

    return () => window.clearTimeout(timer);
  }, [pin]);

  return { looking, note };
}
