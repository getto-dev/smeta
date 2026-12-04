import { Capacitor } from '@capacitor/core';
import { Database, Download, HardDrive, Info, RefreshCw, Upload } from 'lucide-react';
import { useState } from 'react';
import { APP_VERSION } from '../../config';
import { Badge, Button, Card, SectionLabel, SegmentedControl, Sheet } from '../../design';
import type { CatalogSnapshot } from '../../domain/catalog';
import { resolvedTheme, setThemePreference, type ThemePreference, themePreference } from '../theme';

interface SettingsSheetProps {
  open: boolean;
  snapshot: CatalogSnapshot | null;
  persisted: boolean | null;
  onClose: () => void;
  onRequestPersistence: () => Promise<void>;
  onExportHtml: () => void;
  onImportFile: (file: File) => void;
  backupMessage: string | null;
  backupError: string | null;
  updateStatus: 'idle' | 'checking' | 'current' | 'available' | 'applying' | 'error';
  updateMessage: string | null;
  canResetCatalog: boolean;
  onCheckUpdates: () => void;
  onApplyUpdate: () => void;
  onResetCatalog: () => void;
}

export function SettingsSheet({
  open,
  snapshot,
  persisted,
  onClose,
  onRequestPersistence,
  onExportHtml,
  onImportFile,
  backupMessage,
  backupError,
  updateStatus,
  updateMessage,
  canResetCatalog,
  onCheckUpdates,
  onApplyUpdate,
  onResetCatalog,
}: SettingsSheetProps) {
  const native = Capacitor.isNativePlatform();
  const [theme, setTheme] = useState<ThemePreference>(() => themePreference());
  const currentTheme = resolvedTheme(theme);
  const itemCount = snapshot
    ? Object.values(snapshot.catalogs).reduce((total, catalog) => total + catalog.items.length, 0)
    : 0;

  return (
    <Sheet
      open={open}
      title="Настройки"
      description="Каталог, хранение и тема приложения."
      onClose={onClose}
      footer={
        <Button className="w-full" onClick={onClose}>
          Готово
        </Button>
      }
    >
      <div className="space-y-4">
        <Card className="p-4">
          <SectionLabel>Тема</SectionLabel>
          <div className="mt-2">
            <SegmentedControl
              label="Тема оформления"
              options={[
                { value: 'auto', label: 'Авто' },
                { value: 'dusk', label: 'Тёмная' },
                { value: 'paper', label: 'Светлая' },
              ]}
              value={theme}
              onChange={(value) => {
                setTheme(value);
                setThemePreference(value);
              }}
            />
            <p className="mt-2 text-[0.8125rem] leading-5 text-muted">
              Авто следует системной теме. Сейчас:{' '}
              <span className="font-semibold text-ink">
                {currentTheme === 'dusk' ? 'Тёмная тема' : 'Светлая тема'}
              </span>
              .
            </p>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <SectionLabel>База каталога</SectionLabel>
              <p className="mt-1 text-[0.9375rem] font-semibold text-ink">
                Версия {snapshot?.dataVersion ?? '—'}
              </p>
            </div>
            <Badge tone="success">
              <Database className="h-3.5 w-3.5" />
              {snapshot?.source === 'downloaded' ? 'скачанная' : 'встроенная'}
            </Badge>
          </div>
          <dl className="mt-3 space-y-2 text-[0.875rem]">
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Профилей</dt>
              <dd className="font-mono tabular-nums text-ink">{snapshot?.profiles.length ?? 0}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Позиций</dt>
              <dd className="font-mono tabular-nums text-ink">{itemCount}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Обновлена</dt>
              <dd className="text-ink">
                {snapshot ? new Date(snapshot.builtAt).toLocaleDateString('ru-RU') : '—'}
              </dd>
            </div>
          </dl>
          <p className="mt-3 flex items-start gap-2 text-[0.8125rem] leading-5 text-muted">
            <RefreshCw className="mt-0.5 h-4 w-4 shrink-0 text-subtle" />
            Каталог встроен в приложение и работает офлайн. Обновление скачивается с GitHub и сохраняется на
            устройстве.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button
              variant="secondary"
              onClick={onCheckUpdates}
              disabled={updateStatus === 'checking' || updateStatus === 'applying'}
            >
              <RefreshCw className="h-4 w-4" />
              {updateStatus === 'checking' ? 'Проверяем…' : 'Проверить обновления'}
            </Button>
            {updateStatus === 'available' ? (
              <Button onClick={onApplyUpdate}>
                <Download className="h-4 w-4" />
                Обновить базу
              </Button>
            ) : null}
            {canResetCatalog ? (
              <Button variant="ghost" onClick={onResetCatalog}>
                Вернуть встроенную
              </Button>
            ) : null}
          </div>
          {updateMessage ? (
            <p
              role={updateStatus === 'error' ? 'alert' : 'status'}
              className={`mt-3 text-[0.8125rem] font-medium ${
                updateStatus === 'error'
                  ? 'text-danger'
                  : updateStatus === 'current' || updateStatus === 'available'
                    ? 'text-success'
                    : 'text-muted'
              }`}
            >
              {updateMessage}
            </p>
          ) : null}
        </Card>

        <Card className="p-4">
          <SectionLabel>Хранение</SectionLabel>
          <p className="mt-1 flex items-center gap-2 text-[0.9375rem] font-semibold text-ink">
            <HardDrive className="h-4 w-4 text-subtle" />
            IndexedDB на устройстве
          </p>
          <p className="mt-2 text-[0.8125rem] leading-5 text-muted">
            {native
              ? 'Сметы хранятся в памяти приложения и не очищаются браузером. Для переноса используйте HTML-бэкап.'
              : 'Смета сохраняется автоматически. Браузер может очистить данные при нехватке места — закрепите их.'}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <Badge tone={native || persisted ? 'success' : 'neutral'}>
              {native
                ? 'память приложения'
                : persisted === null
                  ? 'проверяем…'
                  : persisted
                    ? 'закреплено'
                    : 'не закреплено'}
            </Badge>
            {!native && persisted === false ? (
              <Button
                variant="secondary"
                onClick={() => {
                  void onRequestPersistence();
                }}
              >
                Закрепить данные
              </Button>
            ) : null}
          </div>
        </Card>

        <Card className="p-4">
          <SectionLabel>Резервная копия</SectionLabel>
          <p className="mt-2 text-[0.8125rem] leading-5 text-muted">
            Автономный HTML со сметой и данными для восстановления. Откройте его в браузере или загрузите
            обратно в приложение.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button variant="secondary" onClick={onExportHtml}>
              <Download className="h-4 w-4" />
              Скачать HTML
            </Button>
            <label className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-control border border-line-strong bg-raised px-4 text-[0.9375rem] font-semibold text-ink transition hover:bg-sunken focus-within:ring-2 focus-within:ring-accent/40">
              <Upload className="h-4 w-4" />
              Загрузить бэкап
              <input
                type="file"
                accept=".html,.json,text/html,application/json"
                className="sr-only"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) onImportFile(file);
                  event.target.value = '';
                }}
              />
            </label>
          </div>
          {backupMessage ? (
            <p role="status" className="mt-3 text-[0.8125rem] font-medium text-success">
              {backupMessage}
            </p>
          ) : null}
          {backupError ? (
            <p role="alert" className="mt-3 text-[0.8125rem] font-medium text-danger">
              {backupError}
            </p>
          ) : null}
        </Card>

        <Card className="p-4">
          <SectionLabel>О приложении</SectionLabel>
          <p className="mt-1 flex items-center gap-2 text-[0.8125rem] leading-5 text-muted">
            <Info className="h-4 w-4 shrink-0 text-subtle" />
            СметаПро · {APP_VERSION} · PWA, офлайн-каталог, PDF и HTML-бэкап.
          </p>
        </Card>
      </div>
    </Sheet>
  );
}
