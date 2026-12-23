import { useCallback, useEffect, useState } from 'react';
import { getWeather } from '../services/weatherService';

// Loads weather for the given coordinates. Pass null to skip.
// `loading` is derived: true while the stored result belongs to a different
// request (other coordinates or an earlier reload) than the current one.
export default function useWeather(coords) {
  const lat = coords?.lat;
  const lon = coords?.lon;
  const [reloadCount, setReloadCount] = useState(0);
  const [result, setResult] = useState({ key: null, data: null, error: null });

  const requestKey = lat == null || lon == null ? null : `${lat},${lon}#${reloadCount}`;

  useEffect(() => {
    if (requestKey == null) return undefined;

    const controller = new AbortController();
    getWeather({ lat, lon }, { signal: controller.signal })
      .then((data) => setResult({ key: requestKey, data, error: null }))
      .catch((error) => {
        if (!controller.signal.aborted) setResult({ key: requestKey, data: null, error });
      });

    return () => controller.abort();
  }, [requestKey, lat, lon]);

  const reload = useCallback(() => setReloadCount((n) => n + 1), []);

  const isCurrent = requestKey != null && result.key === requestKey;
  return {
    data: isCurrent ? result.data : null,
    error: isCurrent ? result.error : null,
    loading: requestKey != null && !isCurrent,
    reload,
  };
}
