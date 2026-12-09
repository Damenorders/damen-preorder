"use client";

// Client-name search for a module's submissions page. Writes the text into the
// `client` query param (after a short pause in typing); the server component
// re-renders with only that client's orders.

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export default function ClientSearch() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const urlValue = searchParams.get("client") ?? "";
  const [value, setValue] = useState(urlValue);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Follow the URL when it changes from outside (sort pill, back button).
  // Compared trimmed, so a space typed mid-name is not wiped by our own push.
  useEffect(() => {
    setValue((current) => (current.trim() === urlValue ? current : urlValue));
  }, [urlValue]);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  function push(next: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (next.trim()) params.set("client", next.trim());
    else params.delete("client");
    const qs = params.toString();
    router.replace(`${pathname}${qs ? `?${qs}` : ""}`, { scroll: false });
  }

  function onChange(next: string) {
    setValue(next);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => push(next), 300);
  }

  return (
    <div className="relative w-full sm:w-64">
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search client…"
        aria-label="Search client"
        className="block w-full rounded-full border border-neutral-300 bg-white px-3.5 py-2 text-sm outline-none focus:border-accent-600"
      />
    </div>
  );
}
