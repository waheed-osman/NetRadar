import {useState} from 'react';
import {
  Ban,
  Check,
  Edit3,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Unlock,
  X,
} from 'lucide-react';
import type {RouterDevice} from '../data/routers';
import {DeviceIcon, SignalBars} from './DeviceIcon';

type DeviceFilter = 'all' | 'connected' | 'unknown' | 'blocked';

interface DevicesViewProps {
  devices: RouterDevice[];
  isScanning: boolean;
  onScanNetwork: () => void;
  onBlockDevice: (deviceId: string) => void;
  onUnblockDevice: (deviceId: string) => void;
  onTrustDevice: (deviceId: string) => void;
  onRenameDevice: (deviceId: string, newName: string) => void;
  onAddManualBlock: (mac: string, label: string) => void;
}

export function DevicesView({
  devices,
  isScanning,
  onScanNetwork,
  onBlockDevice,
  onUnblockDevice,
  onTrustDevice,
  onRenameDevice,
  onAddManualBlock,
}: DevicesViewProps) {
  const [filter, setFilter] = useState<DeviceFilter>('all');
  const [query, setQuery] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState('');
  const [manualMac, setManualMac] = useState('');
  const [manualLabel, setManualLabel] = useState('');
  const [macError, setMacError] = useState('');

  const connectedCount = devices.filter((d) => !d.blocked).length;
  const strangerCount = devices.filter((d) => !d.blocked && !d.trusted).length;
  const blockedCount = devices.filter((d) => d.blocked).length;

  const filteredDevices = devices.filter((device) => {
    if (filter === 'connected' && device.blocked) return false;
    if (filter === 'unknown' && (device.blocked || device.trusted)) return false;
    if (filter === 'blocked' && !device.blocked) return false;

    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      device.name.toLowerCase().includes(q) ||
      device.hostname.toLowerCase().includes(q) ||
      device.ip.toLowerCase().includes(q) ||
      device.mac.toLowerCase().includes(q) ||
      device.vendor.toLowerCase().includes(q)
    );
  });

  const handleStartRename = (device: RouterDevice) => {
    setEditingId(device.id);
    setDraftName(device.name);
  };

  const handleConfirmRename = (deviceId: string) => {
    const trimmed = draftName.trim();
    if (trimmed) {
      onRenameDevice(deviceId, trimmed);
    }
    setEditingId(null);
    setDraftName('');
  };

  const handleManualMacSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = manualMac.trim().toUpperCase();
    const macRegex = /^([0-9A-F]{2}[:-]){5}([0-9A-F]{2})$/;
    if (!macRegex.test(cleaned)) {
      setMacError('أدخل عنوان MAC صحيح مثل AA:BB:CC:11:22:33');
      return;
    }
    setMacError('');
    onAddManualBlock(cleaned.replace(/-/g, ':'), manualLabel.trim() || 'جهاز محظور يدويًا');
    setManualMac('');
    setManualLabel('');
    setFilter('blocked');
  };

  return (
    <div className="space-y-6">
      {/* Header & Scan CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            الأجهزة المتصلة بالراوتر
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            تعرّف على كل جهاز متصل بشبكتك، أعد تسميته، أو احظر أي جهاز غريب بضغطة واحدة.
          </p>
        </div>

        <button
          type="button"
          onClick={onScanNetwork}
          disabled={isScanning}
          className="min-h-[44px] px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
        >
          <RefreshCw className={`w-4 h-4 ${isScanning ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>{isScanning ? 'جاري الفحص...' : 'فحص الشبكة الآن'}</span>
        </button>
      </div>

      {/* Filter Segmented Bar & Search */}
      <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div
            className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl overflow-x-auto"
            role="tablist"
            aria-label="تصفية الأجهزة"
          >
            <FilterTab
              active={filter === 'all'}
              onClick={() => setFilter('all')}
              label={`الكل (${devices.length})`}
            />
            <FilterTab
              active={filter === 'connected'}
              onClick={() => setFilter('connected')}
              label={`متصل (${connectedCount})`}
            />
            <FilterTab
              active={filter === 'unknown'}
              onClick={() => setFilter('unknown')}
              label={`غريب (${strangerCount})`}
            />
            <FilterTab
              active={filter === 'blocked'}
              onClick={() => setFilter('blocked')}
              label={`محظور (${blockedCount})`}
            />
          </div>

          <div className="relative w-full lg:w-72">
            <Search
              className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث بالاسم أو IP أو MAC..."
              aria-label="ابحث في الأجهزة"
              className="w-full min-h-[44px] pr-10 pl-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-teal-600 focus:bg-white transition-colors"
            />
          </div>
        </div>

        {/* Device List */}
        {filteredDevices.length === 0 ? (
          <div className="py-12 text-center space-y-2">
            <div className="font-semibold text-slate-900">لا توجد أجهزة مطابقة</div>
            <p className="text-sm text-slate-500">
              {filter === 'blocked'
                ? 'لم تقم بحظر أي جهاز حتى الآن.'
                : 'جرّب تغيير التصفية أو فحص الشبكة من جديد.'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredDevices.map((device) => {
              const isEditing = editingId === device.id;
              return (
                <div
                  key={device.id}
                  className="py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div
                      className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 ${
                        device.blocked
                          ? 'bg-red-50 border-red-200 text-red-700'
                          : !device.trusted
                            ? 'bg-amber-50 border-amber-200 text-amber-700'
                            : 'bg-slate-50 border-slate-200 text-slate-700'
                      }`}
                    >
                      <DeviceIcon category={device.category} className="w-5 h-5" />
                    </div>

                    <div className="min-w-0 flex-1 space-y-1">
                      {isEditing ? (
                        <div className="flex items-center gap-2 max-w-sm">
                          <input
                            type="text"
                            value={draftName}
                            onChange={(e) => setDraftName(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleConfirmRename(device.id);
                              if (e.key === 'Escape') setEditingId(null);
                            }}
                            autoFocus
                            aria-label="اسم الجهاز الجديد"
                            className="flex-1 min-h-[40px] px-3 py-1.5 rounded-lg border border-teal-600 bg-white text-sm text-slate-900 focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => handleConfirmRename(device.id)}
                            aria-label="حفظ الاسم"
                            className="min-h-[40px] min-w-[40px] rounded-lg bg-teal-700 text-white flex items-center justify-center hover:bg-teal-800 cursor-pointer"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            aria-label="إلغاء"
                            className="min-h-[40px] min-w-[40px] rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center hover:bg-slate-200 cursor-pointer"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                          <span className="font-semibold text-slate-900">{device.name}</span>

                          {device.blocked ? (
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-red-700">
                              <Ban className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>محظور</span>
                            </span>
                          ) : device.trusted ? (
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-teal-700">
                              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>موثوق</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-700">
                              <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>جهاز غريب</span>
                            </span>
                          )}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                        <span className="font-mono tabular-nums text-slate-700">{device.ip}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{device.mac}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono">{device.band}</span>
                        <span aria-hidden="true">·</span>
                        <span>{device.vendor}</span>
                        {!device.blocked && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1.5">
                              <SignalBars strength={device.signalStrength} />
                              <span className="font-mono tabular-nums">{device.dataRateMbps} Mbps</span>
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Action Controls */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleStartRename(device)}
                      className="min-h-[44px] px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>تسمية</span>
                    </button>

                    {!device.blocked && !device.trusted && (
                      <button
                        type="button"
                        onClick={() => onTrustDevice(device.id)}
                        className="min-h-[44px] px-3.5 py-2 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>موثوق</span>
                      </button>
                    )}

                    {device.blocked ? (
                      <button
                        type="button"
                        onClick={() => onUnblockDevice(device.id)}
                        className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                      >
                        <Unlock className="w-4 h-4" aria-hidden="true" />
                        <span>فك الحظر</span>
                      </button>
                    ) : device.isCurrentDevice ? (
                      <span className="min-h-[44px] px-3.5 py-2 text-xs font-medium text-slate-400 inline-flex items-center whitespace-nowrap shrink-0">
                        جهازك الحالي
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onBlockDevice(device.id)}
                        className="min-h-[44px] px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                      >
                        <Ban className="w-4 h-4" aria-hidden="true" />
                        <span>حظر بضغطة</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Manual MAC Address Block Box */}
      <section className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6">
        <h2 className="font-display text-lg font-bold text-slate-900">
          حظر يدوي عبر عنوان MAC
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          إذا كنت تعرف عنوان الـ MAC الخاص بجهاز معين، أضفه لقائمة الحظر لمنعه نهائيًا من الاتصال بالواي فاي.
        </p>

        <form onSubmit={handleManualMacSubmit} className="mt-4 grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-5">
            <label htmlFor="manual-mac" className="sr-only">
              عنوان MAC
            </label>
            <input
              id="manual-mac"
              type="text"
              dir="ltr"
              value={manualMac}
              onChange={(e) => {
                setManualMac(e.target.value);
                if (macError) setMacError('');
              }}
              placeholder="AA:BB:CC:11:22:33"
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-teal-600 focus:bg-white"
            />
          </div>
          <div className="sm:col-span-4">
            <label htmlFor="manual-label" className="sr-only">
              وصف اختياري
            </label>
            <input
              id="manual-label"
              type="text"
              value={manualLabel}
              onChange={(e) => setManualLabel(e.target.value)}
              placeholder="اسم تعريفي (اختياري)"
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-teal-600 focus:bg-white"
            />
          </div>
          <div className="sm:col-span-3">
            <button
              type="submit"
              className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>إضافة للحظر</span>
            </button>
          </div>
        </form>
        {macError && <p className="mt-2 text-xs text-red-600 font-medium">{macError}</p>}
      </section>
    </div>
  );
}

function FilterTab({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
        active
          ? 'bg-white text-slate-900 shadow-xs'
          : 'text-slate-600 hover:text-slate-900'
      }`}
    >
      {label}
    </button>
  );
}
