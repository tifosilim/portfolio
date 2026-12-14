"use client";
import { useEffect, useState } from "react";
import { withBasePath } from "@/lib/path";

export const withBase = withBasePath;

// public/data 의 JSON 을 불러오는 훅
export function useJson(path) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  useEffect(() => {
    let alive = true;
    fetch(withBasePath(path))
      .then((r) => {
        if (!r.ok) throw new Error(`${r.status} ${path}`);
        return r.json();
      })
      .then((d) => alive && setData(d))
      .catch((e) => alive && setError(e.message));
    return () => {
      alive = false;
    };
  }, [path]);
  return { data, error };
}
