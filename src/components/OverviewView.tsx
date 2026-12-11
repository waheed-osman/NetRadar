import {
  Ban,
  Eye,
  EyeOff,
  KeyRound,
  RefreshCw,
  Router,
  ShieldAlert,
  ShieldCheck,
  Users,
  Wifi,
  ArrowUpLeft,
} from 'lucide-react';
import type {IspProfile, RouterAppState, RouterDevice} from '../data/routers';
import {DeviceIcon} from './DeviceIcon';

export type AppTab = 'overview' | 'devices' | 'wifi' | 'gateway';

interface OverviewViewProps {
  state: RouterAppState;
  isp: IspProfile;
  isScanning: boolean;
  onScanNetwork: () => void;
  onToggleHideWifi: () => void;
  onBlockDevice: (deviceId: string) => void;
  onTrustDevice: (deviceId: string) => void;
  onNavigate: (tab: AppTab) => void;
}

export function OverviewView({
  state,
  isp,
  isScanning,
  onScanNetwork,
  onToggleHideWifi,
  onBlockDevice,
  onTrustDevice,
  onNavigate,
}: OverviewViewProps) {
  const connectedDevices = state.devices.filter((d) => !d.blocked);
  const blockedDevices = state.devices.filter((d) => d.blocked);
  const strangerDevices = connectedDevices.filter((d) => !d.trusted);

  return (
    <div className="space-y-6">
      {/* Focal Anchor: Active Home Router Hero Card */}
      <section className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-7">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span className="font-semibold text-teal-700">{isp.nameAr}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono">{state.routerModel}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{state.gatewayIp}</span>
              </div>

              <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 leading-snug text-balance">
                شبكة البيت جاهزة وتحت سيطرتك
              </h1>

              <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
                راقب جميع الأجهزة المتصلة بالراوتر الآن، احظر أي جهاز غريب بضغطة واحدة، وعدّل اسم الشبكة وكلمة المرور أو أخفِ الواي فاي بسهولة.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onScanNetwork}
                disabled={isScanning}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 active:scale-[0.99] disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center gap-2 transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RefreshCw
                  className={`w-4 h-4 ${isScanning ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>{isScanning ? 'جاري فحص الشبكة...' : 'فحص الأجهزة المتصلة'}</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('gateway')}
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Router className="w-4 h-4 text-slate-600" aria-hidden="true" />
                <span>الدخول التلقائي للراوتر</span>
              </button>
            </div>
          </div>

          {/* Right Panel: Crisp Router Hardware & Live Wi-Fi Summary */}
          <div className="lg:col-span-5 rounded-xl bg-slate-50 border border-slate-200/80 p-5 flex flex-col justify-between gap-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs text-slate-500">اسم شبكة الواي فاي الحالية</div>
                <div className="mt-1 font-mono text-lg font-semibold text-slate-900 break-all">
                  {state.wifi.ssid}
                </div>
              </div>
              <div className="w-11 h-11 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center shrink-0">
                <Wifi className="w-5 h-5 text-teal-700" aria-hidden="true" />
              </div>
            </div>

            <div className="space-y-2.5 border-t border-slate-200 pt-3.5 text-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-600">حالة ظهور الشبكة</span>
                <span className="inline-flex items-center gap-1.5 font-medium text-slate-900">
                  {state.wifi.hidden ? (
                    <>
                      <EyeOff className="w-4 h-4 text-amber-600" aria-hidden="true" />
                      <span>مخفية عن البحث</span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-4 h-4 text-teal-700" aria-hidden="true" />
                      <span>ظاهرة للجميع</span>
                    </>
                  )}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-600">التشفير والنطاق</span>
                <span className="font-mono text-xs sm:text-sm font-medium text-slate-800 tabular-nums">
                  {state.wifi.security} · {state.wifi.bandMode}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-600">آخر فحص للشبكة</span>
                <span className="text-slate-800 font-medium">{state.lastScanAt}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onToggleHideWifi}
              className="min-h-[44px] w-full px-4 py-2.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-900 text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              {state.wifi.hidden ? (
                <>
                  <Eye className="w-4 h-4 text-teal-700" aria-hidden="true" />
                  <span>إظهار شبكة الواي فاي</span>
                </>
              ) : (
                <>
                  <EyeOff className="w-4 h-4 text-slate-700" aria-hidden="true" />
                  <span>إخفاء شبكة الواي فاي بضغطة</span>
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* 4-Column Metric Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <button
          type="button"
          onClick={() => onNavigate('devices')}
          className="text-right rounded-2xl bg-white border border-slate-200 hover:border-slate-300 p-4 sm:p-5 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-slate-500 text-xs">
            <span>الأجهزة المتصلة</span>
            <Users className="w-4 h-4 text-teal-700" aria-hidden="true" />
          </div>
          <div className="mt-2 font-display text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">
            {connectedDevices.length}
          </div>
          <div className="mt-1 text-xs text-slate-500">جهاز نشط على الشبكة</div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('devices')}
          className="text-right rounded-2xl bg-white border border-slate-200 hover:border-slate-300 p-4 sm:p-5 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-slate-500 text-xs">
            <span>أجهزة غير معروفة</span>
            <ShieldAlert
              className={`w-4 h-4 ${
                strangerDevices.length > 0 ? 'text-amber-600' : 'text-teal-700'
              }`}
              aria-hidden="true"
            />
          </div>
          <div
            className={`mt-2 font-display text-2xl sm:text-3xl font-bold tabular-nums ${
              strangerDevices.length > 0 ? 'text-amber-700' : 'text-slate-900'
            }`}
          >
            {strangerDevices.length}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {strangerDevices.length > 0 ? 'يحتاج مراجعة أو حظر' : 'كل الأجهزة موثوقة'}
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('devices')}
          className="text-right rounded-2xl bg-white border border-slate-200 hover:border-slate-300 p-4 sm:p-5 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-slate-500 text-xs">
            <span>الأجهزة المحظورة</span>
            <Ban className="w-4 h-4 text-red-600" aria-hidden="true" />
          </div>
          <div className="mt-2 font-display text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">
            {blockedDevices.length}
          </div>
          <div className="mt-1 text-xs text-slate-500">ممنوع من الاتصال</div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('wifi')}
          className="text-right rounded-2xl bg-white border border-slate-200 hover:border-slate-300 p-4 sm:p-5 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-slate-500 text-xs">
            <span>أمان الشبكة</span>
            <KeyRound className="w-4 h-4 text-teal-700" aria-hidden="true" />
          </div>
          <div className="mt-2 font-display text-lg sm:text-xl font-bold text-slate-900 truncate">
            {state.wifi.hidden ? 'مخفية ومحمية' : 'محمية بكلمة سر'}
          </div>
          <div className="mt-1 text-xs text-slate-500 font-mono">{state.wifi.security}</div>
        </button>
      </section>

      {/* Unknown / Stranger Devices Action Section */}
      <section className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900">
              {strangerDevices.length > 0
                ? 'أجهزة غير معروفة متصلة بالراوتر'
                : 'الأجهزة المتصلة حاليًا'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              {strangerDevices.length > 0
                ? 'إذا لم تتعرف على أي جهاز من القائمة، يمكنك حظره بضغطة واحدة فورًا.'
                : 'جميع الأجهزة المتصلة حاليًا معروفة وموثوقة.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('devices')}
            className="min-h-[44px] px-3 py-2 rounded-lg text-sm font-semibold text-teal-700 hover:bg-teal-50 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>عرض جميع الأجهزة ({connectedDevices.length})</span>
            <ArrowUpLeft className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {strangerDevices.length > 0 ? (
          <div className="divide-y divide-slate-100">
            {strangerDevices.map((device) => (
              <StrangerDeviceRow
                key={device.id}
                device={device}
                onBlock={() => onBlockDevice(device.id)}
                onTrust={() => onTrustDevice(device.id)}
              />
            ))}
          </div>
        ) : (
          <div className="py-8 flex flex-col items-center text-center gap-2">
            <div className="w-11 h-11 rounded-full bg-teal-50 flex items-center justify-center">
              <ShieldCheck className="w-6 h-6 text-teal-700" aria-hidden="true" />
            </div>
            <div className="font-semibold text-slate-900">شبكتك نظيفة تمامًا</div>
            <p className="text-sm text-slate-500 max-w-md">
              لا توجد أجهزة غريبة متصلة في الوقت الحالي. يمكنك عرض قائمة الأجهزة الموثوقة أو فحص الشبكة مجددًا في أي وقت.
            </p>
          </div>
        )}
      </section>

      {/* Quick Tools Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-white border border-slate-200 p-5 flex items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="font-display text-base font-bold text-slate-900">
              تغيير اسم الشبكة وكلمة المرور
            </h3>
            <p className="text-xs sm:text-sm text-slate-500">
              حدّث كلمة السر بسهولة وشاركها عبر رمز QR مع عائلتك بدون إملاء.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('wifi')}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            تعديل الواي فاي
          </button>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-5 flex items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="font-display text-base font-bold text-slate-900">
              الدخول لإعدادات راوتر {isp.shortCode}
            </h3>
            <p className="text-xs sm:text-sm text-slate-500">
              اكتشاف عنوان الراوتر تلقائيًا وفتح لوحة التحكم مع بيانات الدخول الافتراضية.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('gateway')}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            دخول الراوتر
          </button>
        </div>
      </section>
    </div>
  );
}

function StrangerDeviceRow({
  device,
  onBlock,
  onTrust,
}: {
  device: RouterDevice;
  onBlock: () => void;
  onTrust: () => void;
}) {
  return (
    <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-start sm:items-center gap-3.5 min-w-0">
        <div className="w-11 h-11 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700 shrink-0">
          <DeviceIcon category={device.category} className="w-5 h-5" />
        </div>
        <div className="min-w-0 space-y-1">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-900 truncate">{device.name}</span>
            <span className="text-xs font-medium text-amber-700 inline-flex items-center gap-1 shrink-0">
              <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
              <span>غير موثوق</span>
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
            <span className="font-mono tabular-nums">{device.ip}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{device.mac}</span>
            <span aria-hidden="true">·</span>
            <span>{device.vendor}</span>
            <span aria-hidden="true">·</span>
            <span>{device.connectedSince}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onTrust}
          className="min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer"
        >
          تحديد كموثوق
        </button>
        <button
          type="button"
          onClick={onBlock}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
        >
          <Ban className="w-4 h-4" aria-hidden="true" />
          <span>حظر بضغطة</span>
        </button>
      </div>
    </div>
  );
}
