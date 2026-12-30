import { useEffect, useState } from "react";

const EMPTY = { load: null, data: null, error: null };

// Loads data when a page opens and reports what is happening.
// "load" must come from useCallback, so that it only changes when its inputs change.
export function useFetch(load) {
  const [result, setResult] = useState(EMPTY);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let ignore = false; // true if the user left, or asked for something newer
    load().then(
      (data) => !ignore && setResult({ load, data, error: null }),
      (error) => !ignore && setResult({ load, data: null, error })
    );
    return () => {
      ignore = true;
    };
  }, [load, attempt]);

  return {
    data: result.data,
    error: result.load === load ? result.error : null,
    loading: result.load !== load, // the result we hold is for an older request
    setData: (data) => setResult({ load, data, error: null }),
    retry: () => {
      setResult(EMPTY);
      setAttempt((n) => n + 1);
    },
  };
}
