import { App as CapacitorApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Toaster } from 'sonner';
import { Button, Logo } from '../design';
import type { CatalogSnapshot } from '../domain/catalog';
import { calculateTotals } from '../domain/estimate';
import { getEstimateNumber } from '../domain/number';
import { isNewerVersion } from '../domain/version';
import { catalogRepository } from '../infrastructure/catalog/catalogRepository';
import { closeTopBackLayer } from './backLayer';
import { CatalogPanel } from './components/CatalogPanel';
import { EstimateDrawer } from './components/EstimateDrawer';
import { EstimatePanel } from './components/EstimatePanel';
import { SettingsSheet } from './components/SettingsSheet';
import { useEstimateStore } from './estimateStore';
import { UpdateToast } from './UpdateToast';
import { useCatalog } from './useCatalog';

const PROFILE_KEY = 'smeta-next-profile';

type UpdateStatus = 'idle' | 'checking' | 'current' | 'available' | 'applying' | 'error';

export function App() {
  const { snapshot, loading, error, reload } = useCatalog();
  const [profileId, setProfileId] = useState(() => localStorage.getItem(PROFILE_KEY) ?? 'plumbing');
  const [estimateOpen, setEstimateOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [persisted, setPersisted] = useState<boolean | null>(null);
  const [pdfBusy, setPdfBusy] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [backupMessage, setBackupMessage] = useState<string | null>(null);
  const [backupError, setBackupError] = useState<string | null>(null);
  const [updateStatus, setUpdateStatus] = useState<UpdateStatus>('idle');
  const [updateMessage, setUpdateMessage] = useState<string | null>(null);
  const remoteSnapshot = useRef<CatalogSnapshot | null>(null);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    let disposed = false;
    let removeListener: (() => Promise<void>) | undefined;

    void CapacitorApp.addListener('backButton', () => {
      if (!closeTopBackLayer()) void CapacitorApp.exitApp();
    }).then((handle) => {
      if (disposed) {
        void handle.remove();
        return;
      }
      removeListener = () => handle.remove();
    });

    return () => {
      disposed = true;
      void removeListener?.();
    };
  }, []);

  const estimate = useEstimateStore((state) => state.estimate);
  const status = useEstimateStore((state) => state.status);
  const storeError = useEstimateStore((state) => state.error);
  const saveStatus = useEstimateStore((state) => state.saveStatus);
  const lastRemoved = useEstimateStore((state) => state.lastRemoved);
  const initialize = useEstimateStore((state) => state.initialize);
  const addItem = useEstimateStore((state) => state.addItem);
  const updateQuantity = useEstimateStore((state) => state.updateQuantity);
  const updatePrice = useEstimateStore((state) => state.updatePrice);
  const removeLine = useEstimateStore((state) => state.removeLine);
  const undoRemove = useEstimateStore((state) => state.undoRemove);
  const setDiscount = useEstimateStore((state) => state.setDiscount);
  const updateDetails = useEstimateStore((state) => state.updateDetails);
  const clearLines = useEstimateStore((state) => state.clearLines);
  const replaceEstimate = useEstimateStore((state) => state.replaceEstimate);

  const profile = snapshot?.profiles.find((item) => item.id === profileId) ?? snapshot?.profiles[0];
  const catalog = profile && snapshot ? snapshot.catalogs[profile.id] : undefined;

  useEffect(() => {
    if (!snapshot) return;
    if (!snapshot.profiles.some((item) => item.id === profileId)) {
      const first = snapshot.profiles[0];
      if (first) setProfileId(first.id);
    }
  }, [profileId, snapshot]);

  useEffect(() => {
    if (!profile) return;
    void initialize(profile.id, profile.name);
  }, [initialize, profile]);

  useEffect(() => {
    const onHide = () => {
      void useEstimateStore.getState().flush();
    };
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') onHide();
    };
    window.addEventListener('pagehide', onHide);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('pagehide', onHide);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  useEffect(() => {
    if (Capacitor.isNativePlatform()) {
      setPersisted(true);
      return;
    }
    let cancelled = false;
    void (async () => {
      try {
        const already = await navigator.storage.persisted();
        if (cancelled) return;
        if (already) {
          setPersisted(true);
          return;
        }
        const granted = await navigator.storage.persist();
        if (!cancelled) setPersisted(granted);
      } catch {
        if (!cancelled) setPersisted(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const totals = useMemo(
    () => (estimate ? calculateTotals(estimate.items, estimate.discountPercent) : null),
    [estimate],
  );

  const changeProfile = (nextProfileId: string) => {
    setProfileId(nextProfileId);
    localStorage.setItem(PROFILE_KEY, nextProfileId);
  };

  const requestPersistence = async () => {
    try {
      const granted = await navigator.storage.persist();
      setPersisted(granted);
    } catch {
      setPersisted(false);
    }
  };

  const handlePdf = async () => {
    if (!estimate || pdfBusy) return;
    setPdfBusy(true);
    setPdfError(null);
    try {
      const { downloadEstimatePdf } = await import('../infrastructure/export/pdfService');
      await downloadEstimatePdf(estimate);
    } catch (cause) {
      setPdfError(cause instanceof Error ? cause.message : 'Не удалось сформировать PDF');
    } finally {
      setPdfBusy(false);
    }
  };

  const handleExportHtml = () => {
    if (!estimate) return;
    setBackupError(null);
    void import('../infrastructure/export/htmlService')
      .then(async ({ downloadEstimateHtml }) => {
        const saved = await downloadEstimateHtml(estimate);
        setBackupMessage(
          saved.location === 'documents'
            ? `Сохранено в Documents/SmetaPro: ${saved.fileName}`
            : `Скачан файл ${saved.fileName}`,
        );
      })
      .catch((cause: unknown) => {
        setBackupError(cause instanceof Error ? cause.message : 'Не удалось сохранить HTML');
      });
  };

  const handleImportFile = (file: File) => {
    setBackupMessage(null);
    setBackupError(null);
    void (async () => {
      try {
        const text = await file.text();
        const { parseEstimateFile } = await import('../infrastructure/export/htmlService');
        const imported = parseEstimateFile(text);
        replaceEstimate(imported);
        setBackupMessage(`Загружена смета № ${getEstimateNumber(imported)}`);
      } catch (cause) {
        setBackupError(cause instanceof Error ? cause.message : 'Не удалось прочитать бэкап');
      }
    })();
  };

  const checkUpdates = async () => {
    if (!snapshot || updateStatus === 'checking' || updateStatus === 'applying') return;
    setUpdateStatus('checking');
    setUpdateMessage(null);
    try {
      const remote = await catalogRepository.checkRemote();
      remoteSnapshot.current = remote;
      if (isNewerVersion(remote.dataVersion, snapshot.dataVersion)) {
        setUpdateStatus('available');
        setUpdateMessage(`Доступна версия ${remote.dataVersion} (сейчас ${snapshot.dataVersion}).`);
      } else {
        setUpdateStatus('current');
        setUpdateMessage(`Установлена актуальная версия ${snapshot.dataVersion}.`);
      }
    } catch (cause) {
      setUpdateStatus('error');
      setUpdateMessage(cause instanceof Error ? cause.message : 'Не удалось проверить обновления');
    }
  };

  const applyUpdate = async () => {
    const remote = remoteSnapshot.current;
    if (!remote || updateStatus === 'applying') return;
    setUpdateStatus('applying');
    setUpdateMessage(`Скачиваем версию ${remote.dataVersion}…`);
    try {
      await catalogRepository.applyDownloaded(remote);
      setUpdateStatus('idle');
      setUpdateMessage(`База обновлена до версии ${remote.dataVersion}.`);
      reload();
    } catch (cause) {
      setUpdateStatus('error');
      setUpdateMessage(cause instanceof Error ? cause.message : 'Не удалось обновить базу');
    }
  };

  const resetCatalog = async () => {
    try {
      await catalogRepository.resetToBundled();
      setUpdateStatus('idle');
      setUpdateMessage('Возвращена встроенная база каталога.');
      reload();
    } catch (cause) {
      setUpdateStatus('error');
      setUpdateMessage(cause instanceof Error ? cause.message : 'Не удалось вернуть встроенную базу');
    }
  };

  if (loading || status === 'loading') {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-canvas text-ink">
        <Logo className="h-16 w-16" />
        <p className="text-[0.9375rem] text-muted">Загружаем каталог…</p>
      </div>
    );
  }

  if (error || status === 'error' || !snapshot || !profile || !catalog || !estimate || !totals) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-canvas px-6 text-center text-ink">
        <Logo className="h-16 w-16" />
        <h1 className="text-xl font-bold">Не удалось открыть приложение</h1>
        <p className="max-w-md text-[0.875rem] leading-6 text-muted">
          {error ?? storeError ?? 'Попробуйте ещё раз.'}
        </p>
        <Button onClick={() => window.location.reload()}>Перезагрузить</Button>
        <Button variant="ghost" onClick={reload}>
          Перечитать каталог
        </Button>
      </div>
    );
  }

  return (
    <div className="h-dvh overflow-hidden bg-canvas text-ink">
      <div className="h-full min-h-0">
        <CatalogPanel
          profiles={snapshot.profiles}
          profileId={profile.id}
          catalog={catalog}
          catalogs={snapshot.catalogs}
          estimateCount={totals.lineCount}
          estimateTotal={totals.total}
          estimateNumber={getEstimateNumber(estimate)}
          estimateItems={estimate.items}
          onProfileChange={changeProfile}
          onAdd={addItem}
          onOpenEstimate={() => setEstimateOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
        />
      </div>

      <EstimateDrawer open={estimateOpen} onClose={() => setEstimateOpen(false)}>
        <EstimatePanel
          estimate={estimate}
          totals={totals}
          saveStatus={saveStatus}
          lastRemoved={Boolean(lastRemoved)}
          onQuantity={updateQuantity}
          onPrice={updatePrice}
          onRemove={removeLine}
          onUndo={undoRemove}
          onDiscount={setDiscount}
          onDetails={updateDetails}
          onClear={clearLines}
          onGoCatalog={() => setEstimateOpen(false)}
          onPdf={() => {
            void handlePdf();
          }}
          pdfBusy={pdfBusy}
          pdfError={pdfError}
        />
      </EstimateDrawer>

      <SettingsSheet
        open={settingsOpen}
        snapshot={snapshot}
        persisted={persisted}
        onClose={() => setSettingsOpen(false)}
        onRequestPersistence={requestPersistence}
        onExportHtml={handleExportHtml}
        onImportFile={handleImportFile}
        backupMessage={backupMessage}
        backupError={backupError}
        updateStatus={updateStatus}
        updateMessage={updateMessage}
        canResetCatalog={snapshot.source === 'downloaded'}
        onCheckUpdates={() => {
          void checkUpdates();
        }}
        onApplyUpdate={() => {
          void applyUpdate();
        }}
        onResetCatalog={() => {
          void resetCatalog();
        }}
      />

      <UpdateToast />
      <Toaster theme="system" position="bottom-center" mobileOffset={{ bottom: 88 }} richColors />
    </div>
  );
}
