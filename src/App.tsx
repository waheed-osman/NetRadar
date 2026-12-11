import {useEffect, useState} from 'react';
import {
  CheckCircle2,
  Home,
  RefreshCw,
  Router,
  Users,
  Wifi,
} from 'lucide-react';
import {
  DEFAULT_ROUTER_STATE,
  DISCOVERABLE_STRANGER_POOL,
  ISP_PROFILES,
  type IspId,
  type RouterAppState,
  type RouterDevice,
  type WifiSettings,
} from './data/routers';
import {OverviewView, type AppTab} from './components/OverviewView';
import {DevicesView} from './components/DevicesView';
import {WifiSettingsView} from './components/WifiSettingsView';
import {RouterGatewayView} from './components/RouterGatewayView';

const STORAGE_KEY = 'home_router_manager_v1';

function loadInitialState(): RouterAppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_ROUTER_STATE;
    const parsed = JSON.parse(raw) as RouterAppState;
    if (!parsed || !parsed.ispId || !parsed.wifi || !Array.isArray(parsed.devices)) {
      return DEFAULT_ROUTER_STATE;
    }
    return parsed;
  } catch {
    return DEFAULT_ROUTER_STATE;
  }
}

interface ToastMessage {
  text: string;
  undoDeviceId?: string;
}

export default function App() {
  const [state, setState] = useState<RouterAppState>(loadInitialState);
  const [activeTab, setActiveTab] = useState<AppTab>('overview');
  const [isScanning, setIsScanning] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const showToast = (text: string, undoDeviceId?: string) => {
    setToast({text, undoDeviceId});
  };

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  const isp = ISP_PROFILES[state.ispId];

  const handleScanNetwork = () => {
    if (isScanning) return;
    setIsScanning(true);
    setTimeout(() => {
      setState((prev) => {
        const existingMacs = new Set(prev.devices.map((d) => d.mac));
        const nextStranger = DISCOVERABLE_STRANGER_POOL.find(
          (candidate) => !existingMacs.has(candidate.mac),
        );

        const updatedDevices = nextStranger
          ? [
              {
                ...nextStranger,
                id: `dev-${Date.now()}`,
              },
              ...prev.devices,
            ]
          : prev.devices.map((d) =>
              !d.blocked
                ? {
                    ...d,
                    dataRateMbps: Math.max(
                      12,
                      d.dataRateMbps + Math.floor(Math.random() * 19) - 9,
                    ),
                  }
                : d,
            );

        return {
          ...prev,
          lastScanAt: 'الآن',
          devices: updatedDevices,
        };
      });
      setIsScanning(false);
      showToast('تم فحص الشبكة وتحديث قائمة الأجهزة المتصلة');
    }, 850);
  };

  const handleBlockDevice = (deviceId: string) => {
    const target = state.devices.find((d) => d.id === deviceId);
    if (!target || target.isCurrentDevice) return;
    setState((prev) => ({
      ...prev,
      devices: prev.devices.map((d) =>
        d.id === deviceId ? {...d, blocked: true} : d,
      ),
    }));
    showToast(`تم حظر "${target.name}" وفصله عن الشبكة`, deviceId);
  };

  const handleUnblockDevice = (deviceId: string) => {
    const target = state.devices.find((d) => d.id === deviceId);
    setState((prev) => ({
      ...prev,
      devices: prev.devices.map((d) =>
        d.id === deviceId ? {...d, blocked: false} : d,
      ),
    }));
    if (target) {
      showToast(`تم فك الحظر عن "${target.name}"`);
    }
  };

  const handleTrustDevice = (deviceId: string) => {
    setState((prev) => ({
      ...prev,
      devices: prev.devices.map((d) =>
        d.id === deviceId ? {...d, trusted: true} : d,
      ),
    }));
    showToast('تم تمييز الجهاز كجهاز موثوق');
  };

  const handleRenameDevice = (deviceId: string, newName: string) => {
    setState((prev) => ({
      ...prev,
      devices: prev.devices.map((d) =>
        d.id === deviceId ? {...d, name: newName} : d,
      ),
    }));
    showToast(`تم تغيير اسم الجهاز إلى "${newName}"`);
  };

  const handleAddManualBlock = (mac: string, label: string) => {
    const existing = state.devices.find((d) => d.mac.toUpperCase() === mac);
    if (existing) {
      setState((prev) => ({
        ...prev,
        devices: prev.devices.map((d) =>
          d.id === existing.id ? {...d, blocked: true, name: label || d.name} : d,
        ),
      }));
      showToast(`تم حظر عنوان ${mac}`);
      return;
    }

    const newBlocked: RouterDevice = {
      id: `dev-manual-${Date.now()}`,
      name: label,
      hostname: 'Manual-MAC-Rule',
      vendor: 'قائمة الحظر اليدوية',
      ip: '—',
      mac,
      category: 'unknown',
      band: '2.4GHz',
      signalStrength: 0,
      connectedSince: 'محظور مسبقًا',
      trusted: false,
      blocked: true,
      dataRateMbps: 0,
    };

    setState((prev) => ({
      ...prev,
      devices: [newBlocked, ...prev.devices],
    }));
    showToast(`تمت إضافة ${mac} إلى قائمة الحظر`);
  };

  const handleToggleHideWifi = () => {
    setState((prev) => {
      const nextHidden = !prev.wifi.hidden;
      showToast(
        nextHidden
          ? 'تم إخفاء شبكة الواي فاي عن البحث العام'
          : 'تم إظهار شبكة الواي فاي مجددًا',
      );
      return {
        ...prev,
        wifi: {
          ...prev.wifi,
          hidden: nextHidden,
        },
      };
    });
  };

  const handleSaveWifi = (nextWifi: WifiSettings) => {
    setState((prev) => ({
      ...prev,
      wifi: nextWifi,
    }));
    showToast('تم حفظ اسم الشبكة وكلمة المرور');
  };

  const handleChangeIsp = (ispId: IspId) => {
    const profile = ISP_PROFILES[ispId];
    setState((prev) => ({
      ...prev,
      ispId,
      routerModel: profile.models[0],
      gatewayIp: profile.defaultGateway,
    }));
    showToast(`تم التحويل إلى إعدادات راوتر ${profile.nameAr}`);
  };

  const handleChangeModel = (model: string) => {
    setState((prev) => ({
      ...prev,
      routerModel: model,
    }));
  };

  const handleChangeGatewayIp = (ip: string) => {
    setState((prev) => ({
      ...prev,
      gatewayIp: ip,
    }));
  };

  const handleResetAll = () => {
    setState(DEFAULT_ROUTER_STATE);
    showToast('تمت استعادة الإعدادات والأجهزة الافتراضية');
  };

  const navItems: {id: AppTab; label: string; mobileLabel: string; icon: typeof Home}[] = [
    {id: 'overview', label: 'نظرة عامة', mobileLabel: 'الرئيسية', icon: Home},
    {id: 'devices', label: 'الأجهزة المتصلة', mobileLabel: 'الأجهزة', icon: Users},
    {id: 'wifi', label: 'إعدادات الواي فاي', mobileLabel: 'الواي فاي', icon: Wifi},
    {id: 'gateway', label: 'دخول الراوتر', mobileLabel: 'الراوتر', icon: Router},
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Desktop Top Bar (3-zone contract) + Compact Mobile Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-13 md:h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className="font-display text-lg sm:text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            مدير الراوتر
          </button>

          {/* Zone 2: Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-6" aria-label="التنقل الرئيسي">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 ${
                    active
                      ? 'text-teal-700 border-teal-700 font-semibold'
                      : 'text-slate-600 border-transparent hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={handleScanNetwork}
              disabled={isScanning}
              className="min-h-[40px] md:min-h-[42px] px-3.5 md:px-4 py-1.5 rounded-xl bg-teal-700 hover:bg-teal-800 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${isScanning ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>{isScanning ? 'جاري الفحص...' : 'فحص الشبكة'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 pb-24 md:pb-12">
        {activeTab === 'overview' && (
          <OverviewView
            state={state}
            isp={isp}
            isScanning={isScanning}
            onScanNetwork={handleScanNetwork}
            onToggleHideWifi={handleToggleHideWifi}
            onBlockDevice={handleBlockDevice}
            onTrustDevice={handleTrustDevice}
            onNavigate={setActiveTab}
          />
        )}

        {activeTab === 'devices' && (
          <DevicesView
            devices={state.devices}
            isScanning={isScanning}
            onScanNetwork={handleScanNetwork}
            onBlockDevice={handleBlockDevice}
            onUnblockDevice={handleUnblockDevice}
            onTrustDevice={handleTrustDevice}
            onRenameDevice={handleRenameDevice}
            onAddManualBlock={handleAddManualBlock}
          />
        )}

        {activeTab === 'wifi' && (
          <WifiSettingsView
            wifi={state.wifi}
            isp={isp}
            gatewayIp={state.gatewayIp}
            onSaveWifi={handleSaveWifi}
          />
        )}

        {activeTab === 'gateway' && (
          <RouterGatewayView
            ispId={state.ispId}
            routerModel={state.routerModel}
            gatewayIp={state.gatewayIp}
            onChangeIsp={handleChangeIsp}
            onChangeModel={handleChangeModel}
            onChangeGatewayIp={handleChangeGatewayIp}
            onResetAll={handleResetAll}
          />
        )}
      </main>

      {/* Desktop Quiet Footer */}
      <footer className="hidden md:block border-t border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between gap-4 text-xs text-slate-500">
          <span>مدير الراوتر · مجاني بالكامل وبدون إعلانات · بدون تسجيل حساب</span>
          <span>يدعم WE · Vodafone · Orange · Etisalat</span>
        </div>
      </footer>

      {/* Toast Notification (with Undo for Device Blocking) */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 left-4 right-4 md:left-6 md:right-auto md:max-w-md z-50 rounded-xl bg-slate-900 text-white px-4 py-3 shadow-lg flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5 text-xs sm:text-sm">
            <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0" aria-hidden="true" />
            <span>{toast.text}</span>
          </div>
          {toast.undoDeviceId && (
            <button
              type="button"
              onClick={() => {
                handleUnblockDevice(toast.undoDeviceId!);
                setToast(null);
              }}
              className="px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              تراجع
            </button>
          )}
        </div>
      )}

      {/* Mobile Bottom Tab Bar (Thumb Zone, compact 60px + safe-area) */}
      <nav
        aria-label="شريط التنقل السفلي"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 pb-safe"
      >
        <div className="grid grid-cols-4 h-[60px]">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center gap-1 min-h-[44px] transition-colors cursor-pointer ${
                  active ? 'text-teal-700 font-semibold' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Icon className="w-5 h-5" strokeWidth={active ? 2.25 : 1.75} aria-hidden="true" />
                <span className="text-[11px] leading-none whitespace-nowrap">
                  {item.mobileLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
