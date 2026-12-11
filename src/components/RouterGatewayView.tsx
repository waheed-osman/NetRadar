import {useState} from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Info,
  RefreshCw,
  RotateCcw,
  Router,
  ShieldCheck,
} from 'lucide-react';
import {ISP_PROFILES, type IspId, type IspProfile} from '../data/routers';

interface RouterGatewayViewProps {
  ispId: IspId;
  routerModel: string;
  gatewayIp: string;
  onChangeIsp: (ispId: IspId) => void;
  onChangeModel: (model: string) => void;
  onChangeGatewayIp: (ip: string) => void;
  onResetAll: () => void;
}

const ISP_LIST: IspProfile[] = [
  ISP_PROFILES.we,
  ISP_PROFILES.vodafone,
  ISP_PROFILES.orange,
  ISP_PROFILES.etisalat,
];

export function RouterGatewayView({
  ispId,
  routerModel,
  gatewayIp,
  onChangeIsp,
  onChangeModel,
  onChangeGatewayIp,
  onResetAll,
}: RouterGatewayViewProps) {
  const currentIsp = ISP_PROFILES[ispId];
  const [customIp, setCustomIp] = useState(gatewayIp);
  const [probing, setProbing] = useState(false);
  const [probeStep, setProbeStep] = useState<string>('');
  const [probeComplete, setProbeComplete] = useState(false);
  const [copiedField, setCopiedField] = useState<'ip' | 'user' | null>(null);

  const handleCopy = async (value: string, field: 'ip' | 'user') => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleAutoDetectGateway = async () => {
    setProbing(true);
    setProbeComplete(false);
    const candidates = Array.from(
      new Set([customIp.trim() || currentIsp.defaultGateway, ...currentIsp.alternateGateways]),
    );

    for (const candidate of candidates) {
      setProbeStep(`فحص البوابة ${candidate} ...`);
      await new Promise((resolve) => setTimeout(resolve, 350));
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 700);
        await fetch(`http://${candidate}`, {
          mode: 'no-cors',
          signal: controller.signal,
        });
        clearTimeout(timer);
        setCustomIp(candidate);
        onChangeGatewayIp(candidate);
        setProbeStep(`تم تحديد عنوان الراوتر: ${candidate}`);
        setProbing(false);
        setProbeComplete(true);
        return;
      } catch {
        // Browsers on HTTPS may block local HTTP fetches; fall back cleanly to ISP default gateway
      }
    }

    const chosen = customIp.trim() || currentIsp.defaultGateway;
    setCustomIp(chosen);
    onChangeGatewayIp(chosen);
    setProbeStep(`العنوان الجاهز لراوتر ${currentIsp.shortCode} هو ${chosen}`);
    setProbing(false);
    setProbeComplete(true);
  };

  const handleSaveCustomIp = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customIp.trim();
    if (!trimmed) return;
    onChangeGatewayIp(trimmed);
    setProbeComplete(true);
    setProbeStep(`تم ضبط عنوان الراوتر على ${trimmed}`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">
          الدخول لإعدادات الراوتر تلقائيًا
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          اختر شركة الإنترنت ونوع الراوتر للاتصال التلقائي بالبوابة المحلية وفتح لوحة التحكم بضغطة واحدة.
        </p>
      </div>

      {/* ISP Selector */}
      <section className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 space-y-5">
        <div className="space-y-2">
          <h2 className="font-display text-lg font-bold text-slate-900">
            1. اختر شركة الإنترنت والراوتر
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {ISP_LIST.map((profile) => {
              const active = profile.id === ispId;
              return (
                <button
                  key={profile.id}
                  type="button"
                  onClick={() => {
                    onChangeIsp(profile.id);
                    setCustomIp(profile.defaultGateway);
                    setProbeComplete(false);
                    setProbeStep('');
                  }}
                  className={`min-h-[52px] px-4 py-3 rounded-xl border text-right transition-colors cursor-pointer ${
                    active
                      ? 'bg-teal-700 border-teal-700 text-white'
                      : 'bg-slate-50 border-slate-200 text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <div className="font-mono text-xs font-semibold opacity-80">
                    {profile.shortCode}
                  </div>
                  <div className="text-sm font-bold truncate mt-0.5">{profile.nameAr}</div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
          <div className="space-y-1.5">
            <label htmlFor="router-model" className="block text-sm font-semibold text-slate-900">
              موديل الراوتر
            </label>
            <select
              id="router-model"
              value={routerModel}
              onChange={(e) => onChangeModel(e.target.value)}
              className="w-full min-h-[46px] px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-mono text-sm text-slate-900 focus:outline-none focus:border-teal-600"
            >
              {currentIsp.models.map((model) => (
                <option key={model} value={model}>
                  {model}
                </option>
              ))}
            </select>
          </div>

          <form onSubmit={handleSaveCustomIp} className="space-y-1.5">
            <label htmlFor="gateway-ip" className="block text-sm font-semibold text-slate-900">
              عنوان دخول الراوتر (Gateway IP)
            </label>
            <div className="flex items-center gap-2">
              <input
                id="gateway-ip"
                type="text"
                dir="ltr"
                value={customIp}
                onChange={(e) => setCustomIp(e.target.value)}
                placeholder="192.168.1.1"
                className="flex-1 min-h-[46px] px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 font-mono text-sm text-slate-900 focus:outline-none focus:border-teal-600 focus:bg-white"
              />
              <button
                type="submit"
                className="min-h-[46px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors"
              >
                حفظ
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Automatic Gateway Probe & Direct Launch */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                2. الاتصال التلقائي وفتح صفحة الراوتر
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                تأكد أن موبايلك متصل بنفس شبكة الواي فاي المنزلية قبل فتح صفحة الإعدادات.
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center shrink-0">
              <Router className="w-5 h-5 text-teal-700" aria-hidden="true" />
            </div>
          </div>

          {/* Preset Quick IPs */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-500">عناوين شائعة:</span>
            {currentIsp.alternateGateways.map((ip) => (
              <button
                key={ip}
                type="button"
                onClick={() => {
                  setCustomIp(ip);
                  onChangeGatewayIp(ip);
                }}
                className={`min-h-[38px] px-3 py-1.5 rounded-lg font-mono text-xs border transition-colors cursor-pointer ${
                  gatewayIp === ip
                    ? 'bg-teal-50 border-teal-300 text-teal-800 font-semibold'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {ip}
              </button>
            ))}
          </div>

          {probeStep && (
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-sm text-slate-800 flex items-center gap-2.5">
              {probeComplete ? (
                <ShieldCheck className="w-4 h-4 text-teal-700 shrink-0" aria-hidden="true" />
              ) : (
                <RefreshCw className="w-4 h-4 text-teal-700 animate-spin shrink-0" aria-hidden="true" />
              )}
              <span>{probeStep}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleAutoDetectGateway}
              disabled={probing}
              className="min-h-[46px] px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-60 text-slate-900 text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap cursor-pointer transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${probing ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span>{probing ? 'جاري البحث عن الراوتر...' : 'اكتشاف عنوان الراوتر تلقائيًا'}</span>
            </button>

            <a
              href={`http://${gatewayIp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[46px] px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap transition-colors"
            >
              <span>فتح صفحة الراوتر ({gatewayIp})</span>
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>

          {/* Default Credentials Assistant */}
          <div className="pt-4 border-t border-slate-100 space-y-3">
            <h3 className="text-sm font-bold text-slate-900">
              بيانات الدخول الافتراضية لراوتر {currentIsp.shortCode}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 flex items-center justify-between gap-2">
                <div>
                  <div className="text-xs text-slate-500">عنوان الدخول</div>
                  <div className="font-mono text-sm font-semibold text-slate-900 mt-0.5">
                    {gatewayIp}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(gatewayIp, 'ip')}
                  aria-label="نسخ عنوان الراوتر"
                  className="min-h-[40px] min-w-[40px] rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
                >
                  {copiedField === 'ip' ? (
                    <Check className="w-4 h-4 text-teal-700" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>

              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 flex items-center justify-between gap-2">
                <div>
                  <div className="text-xs text-slate-500">اسم المستخدم الافتراضي</div>
                  <div className="font-mono text-sm font-semibold text-slate-900 mt-0.5">
                    {currentIsp.defaultUsername}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(currentIsp.defaultUsername, 'user')}
                  aria-label="نسخ اسم المستخدم"
                  className="min-h-[40px] min-w-[40px] rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
                >
                  {copiedField === 'user' ? (
                    <Check className="w-4 h-4 text-teal-700" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">{currentIsp.passwordHint}</p>
          </div>
        </section>

        {/* ISP Quick Paths & Privacy */}
        <div className="lg:col-span-5 space-y-5">
          <section className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3.5">
            <h2 className="font-display text-base font-bold text-slate-900">
              دليل القوائم داخل {currentIsp.nameAr}
            </h2>
            <div className="space-y-3 text-xs leading-relaxed">
              <div>
                <div className="text-slate-500 font-medium">معرفة الأجهزة المتصلة:</div>
                <div className="font-mono text-slate-900 mt-0.5" dir="ltr">
                  {currentIsp.menuPaths.devices}
                </div>
              </div>
              <div className="pt-2 border-t border-slate-100">
                <div className="text-slate-500 font-medium">حظر جهاز غريب (MAC Filter):</div>
                <div className="font-mono text-slate-900 mt-0.5" dir="ltr">
                  {currentIsp.menuPaths.macFilter}
                </div>
              </div>
              <div className="pt-2 border-t border-slate-100">
                <div className="text-slate-500 font-medium">تغيير الشبكة وكلمة المرور:</div>
                <div className="font-mono text-slate-900 mt-0.5" dir="ltr">
                  {currentIsp.menuPaths.wifi}
                </div>
              </div>
              <div className="pt-2 border-t border-slate-100">
                <div className="text-slate-500 font-medium">إخفاء شبكة الواي فاي:</div>
                <div className="text-slate-900 mt-0.5">{currentIsp.menuPaths.hideSsid}</div>
              </div>
            </div>
          </section>

          <section className="rounded-2xl bg-slate-50 border border-slate-200 p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Info className="w-4 h-4 text-teal-700" aria-hidden="true" />
              <span>خصوصية كاملة وبدون حساب</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              هذا التطبيق مجاني بالكامل وبدون إعلانات ولا يطلب تسجيل حساب أو أي بيانات شخصية. تُحفظ إعدادات شبكتك وقائمة الأجهزة محليًا على جهازك فقط.
            </p>
            <button
              type="button"
              onClick={onResetAll}
              className="min-h-[42px] px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>استعادة البيانات الافتراضية</span>
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}
