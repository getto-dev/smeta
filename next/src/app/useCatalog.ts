import { useCallback, useEffect, useState } from 'react';
import type { CatalogSnapshot } from '../domain/catalog';
import { catalogRepository } from '../infrastructure/catalog/catalogRepository';

interface CatalogState {
  snapshot: CatalogSnapshot | null;
  loading: boolean;
  error: string | null;
}

export function useCatalog() {
  const [state, setState] = useState<CatalogState>({ snapshot: null, loading: true, error: null });
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    void reloadToken;
    let cancelled = false;
    setState((current) => ({ ...current, loading: true, error: null }));

    catalogRepository
      .load()
      .then((snapshot) => {
        if (!cancelled) setState({ snapshot, loading: false, error: null });
      })
      .catch((cause: unknown) => {
        if (!cancelled) {
          setState({
            snapshot: null,
            loading: false,
            error: cause instanceof Error ? cause.message : 'Не удалось загрузить каталог',
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [reloadToken]);

  const reload = useCallback(() => {
    catalogRepository.invalidate();
    setReloadToken((value) => value + 1);
  }, []);

  return { ...state, reload };
}
