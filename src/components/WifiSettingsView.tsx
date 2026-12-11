import {useEffect, useState} from 'react';
import QRCode from 'qrcode';
import {
  Check,
  Copy,
  Download,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  RefreshCw,
  ShieldCheck,
  Wifi,
} from 'lucide-react';
import type {IspProfile, WifiSettings} from '../data/routers';

interface WifiSettingsViewProps {
  wifi: WifiSettings;
  isp: IspProfile;
  gatewayIp: string;
  onSaveWifi: (nextWifi: WifiSettings) => void;
}

function evaluatePasswordStrength(password: string): {
  label: string;
  score: number;
  colorClass: string;
} {
  if (password.length < 8) {
    return {label: 'ضعيفة جدًا (أقل من 8 أحرف)', score: 1, colorClass: 'bg-red-600'};
  }
  let checks = 0;
  if (password.length >= 10) checks++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) checks++;
  if (/[0-9]/.test(password)) checks++;
  if (/[^A-Za-z0-9]/.test(password)) checks++;

  if (checks <= 1) {
    return {label: 'ضعيفة — أضف أرقامًا ورموزًا', score: 2, colorClass: 'bg-amber-600'};
  }
  if (checks === 2) {
    return {label: 'متوسطة — جيدة للاستخدام اليومي', score: 3, colorClass: 'bg-teal-600'};
  }
  return {label: 'قوية جدًا — محمية من التخمين', score: 4, colorClass: 'bg-teal-700'};
}

function generateStrongPassword(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789@#$%&';
  let result = '';
  for (let i = 0; i < 14; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

function escapeWifiField(val: string): string {
  return val.replace(/([\\;,:"])/g, '\\$1');
}

export function WifiSettingsView({
  wifi,
  isp,
  gatewayIp,
  onSaveWifi,
}: WifiSettingsViewProps) {
  const [form, setForm] = useState<WifiSettings>(wifi);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);
  const [copiedPass, setCopiedPass] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  useEffect(() => {
    setForm(wifi);
  }, [wifi]);

  useEffect(() => {
    const authType = form.security === 'WPA3-SAE' ? 'SAE' : 'WPA';
    const payload = `WIFI:T:${authType};S:${escapeWifiField(form.ssid)};P:${escapeWifiField(form.password)};H:${form.hidden ? 'true' : 'false'};;`;
    QRCode.toDataURL(payload, {
      width: 240,
      margin: 2,
      color: {
        dark: '#0f172a',
        light: '#ffffff',
      },
    })
      .then((url) => setQrDataUrl(url))
      .catch(() => setQrDataUrl(''));
  }, [form.ssid, form.password, form.hidden, form.security]);

  const strength = evaluatePasswordStrength(form.password);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.ssid.trim()) {
      setError('يجب إدخال اسم شبكة الواي فاي (SSID).');
      return;
    }
    if (form.password.length < 8) {
      setError('كلمة مرور الواي فاي يجب أن تكون 8 أحرف على الأقل.');
      return;
    }
    setError('');
    onSaveWifi({
      ...form,
      ssid: form.ssid.trim(),
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  const handleCopyCredentials = async () => {
    const text = `اسم الشبكة: ${form.ssid}\nكلمة المرور: ${form.password}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedPass(true);
      setTimeout(() => setCopiedPass(false), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">
          إعدادات شبكة الواي فاي
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          غيّر اسم الشبكة وكلمة المرور، وأخفِ شبكة الواي فاي عن المتطفلين مع مشاركة فورية عبر رمز QR.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 space-y-5"
        >
          {/* SSID Input */}
          <div className="space-y-1.5">
            <label htmlFor="wifi-ssid" className="block text-sm font-semibold text-slate-900">
              اسم شبكة الواي فاي (SSID)
            </label>
            <input
              id="wifi-ssid"
              type="text"
              dir="ltr"
              value={form.ssid}
              onChange={(e) => setForm({...form, ssid: e.target.value})}
              placeholder="Home_WiFi"
              className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-mono text-sm text-slate-900 focus:outline-none focus:border-teal-600 focus:bg-white transition-colors"
            />
          </div>

          {/* Password Input */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="wifi-pass" className="block text-sm font-semibold text-slate-900">
                كلمة مرور الواي فاي
              </label>
              <button
                type="button"
                onClick={() =>
                  setForm({...form, password: generateStrongPassword()})
                }
                className="text-xs font-semibold text-teal-700 hover:text-teal-800 inline-flex items-center gap-1 py-1 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>توليد كلمة سر قوية</span>
              </button>
            </div>

            <div className="relative">
              <input
                id="wifi-pass"
                type={showPassword ? 'text' : 'password'}
                dir="ltr"
                value={form.password}
                onChange={(e) => setForm({...form, password: e.target.value})}
                className="w-full min-h-[46px] pl-12 pr-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-mono text-sm text-slate-900 focus:outline-none focus:border-teal-600 focus:bg-white transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                className="absolute left-1 top-1/2 -translate-y-1/2 min-h-[40px] min-w-[40px] rounded-lg text-slate-500 hover:text-slate-800 flex items-center justify-center cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {/* Password Strength Bar */}
            <div className="space-y-1.5 pt-1">
              <div className="grid grid-cols-4 gap-1.5">
                {[1, 2, 3, 4].map((step) => (
                  <div
                    key={step}
                    className={`h-1.5 rounded-full transition-colors ${
                      step <= strength.score ? strength.colorClass : 'bg-slate-200'
                    }`}
                  />
                ))}
              </div>
              <div className="text-xs text-slate-600">{strength.label}</div>
            </div>
          </div>

          {/* Hide Wi-Fi Toggle */}
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-3">
            <div className="flex items-center justify-between gap-4">
              <div className="space-y-0.5">
                <div className="font-semibold text-sm text-slate-900">
                  إخفاء شبكة الواي فاي (Hide SSID)
                </div>
                <p className="text-xs text-slate-600">
                  لن يظهر اسم شبكتك في قائمة الواي فاي لدى الجيران أو الغرباء.
                </p>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={form.hidden}
                aria-label="إخفاء شبكة الواي فاي"
                onClick={() => setForm({...form, hidden: !form.hidden})}
                className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline-2 focus-visible:outline-teal-700 ${
                  form.hidden ? 'bg-teal-700' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-sm transition-transform ${
                    form.hidden ? '-translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {form.hidden && (
              <div className="text-xs text-slate-700 pt-2 border-t border-slate-200 leading-relaxed">
                عند تفعيل الإخفاء، للاتصال من أي موبايل جديد اختر <strong>إضافة شبكة يدويًا</strong>، ثم أدخل الاسم <span className="font-mono font-semibold">{form.ssid || 'SSID'}</span> ونوع الحماية <span className="font-mono font-semibold">{form.security}</span> — أو امسح رمز QR المقابل مباشرة.
              </div>
            )}
          </div>

          {/* Security & Band */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="wifi-security" className="block text-sm font-semibold text-slate-900">
                نوع التشفير والحماية
              </label>
              <select
                id="wifi-security"
                value={form.security}
                onChange={(e) =>
                  setForm({
                    ...form,
                    security: e.target.value as WifiSettings['security'],
                  })
                }
                className="w-full min-h-[46px] px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-mono text-sm text-slate-900 focus:outline-none focus:border-teal-600"
              >
                <option value="WPA2-PSK">WPA2-PSK (متوافق مع الكل)</option>
                <option value="WPA2/WPA3">WPA2/WPA3 (موصى به)</option>
                <option value="WPA3-SAE">WPA3-SAE (أعلى حماية)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="wifi-band" className="block text-sm font-semibold text-slate-900">
                نطاق التردد
              </label>
              <select
                id="wifi-band"
                value={form.bandMode}
                onChange={(e) =>
                  setForm({
                    ...form,
                    bandMode: e.target.value as WifiSettings['bandMode'],
                  })
                }
                className="w-full min-h-[46px] px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-teal-600"
              >
                <option value="Dual Band">مدمج 2.4GHz و 5GHz</option>
                <option value="2.4GHz">2.4GHz (مدى أبعد)</option>
                <option value="5GHz">5GHz (سرعة أعلى)</option>
              </select>
            </div>
          </div>

          {error && <p className="text-sm text-red-600 font-medium">{error}</p>}

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="submit"
              className="min-h-[46px] px-6 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>حفظ وتطبيق الإعدادات</span>
            </button>

            {savedNotice && (
              <span className="text-sm font-medium text-teal-700 inline-flex items-center gap-1.5">
                <Check className="w-4 h-4" aria-hidden="true" />
                <span>تم حفظ إعدادات الواي فاي بنجاح</span>
              </span>
            )}
          </div>
        </form>

        {/* QR Sharing & Router Path Sidebar */}
        <div className="lg:col-span-5 space-y-5">
          <section className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 flex flex-col items-center text-center gap-4">
            <div className="space-y-1">
              <h2 className="font-display text-lg font-bold text-slate-900">
                بطاقة اتصال Wi-Fi السريعة
              </h2>
              <p className="text-xs text-slate-500">
                امسح الكود بكاميرا الموبايل للاتصال فورًا حتى لو كانت الشبكة مخفية.
              </p>
            </div>

            {qrDataUrl ? (
              <div className="p-3 rounded-2xl bg-white border border-slate-200">
                <img
                  src={qrDataUrl}
                  alt={`رمز QR للاتصال بشبكة ${form.ssid}`}
                  className="w-44 h-44 object-contain"
                />
              </div>
            ) : (
              <div className="w-44 h-44 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400">
                <Wifi className="w-8 h-8" />
              </div>
            )}

            <div className="w-full rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs text-slate-700 space-y-1 text-right">
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500">الشبكة:</span>
                <span className="font-mono font-semibold text-slate-900 truncate" dir="ltr">
                  {form.ssid || '—'}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500">الظهور:</span>
                <span className="font-medium text-slate-900">
                  {form.hidden ? 'مخفية' : 'ظاهرة'}
                </span>
              </div>
            </div>

            <div className="w-full grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleCopyCredentials}
                className="min-h-[44px] px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                {copiedPass ? (
                  <>
                    <Check className="w-4 h-4 text-teal-700" aria-hidden="true" />
                    <span>تم النسخ</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" aria-hidden="true" />
                    <span>نسخ البيانات</span>
                  </>
                )}
              </button>

              {qrDataUrl && (
                <a
                  href={qrDataUrl}
                  download={`wifi-${form.ssid || 'network'}.png`}
                  className="min-h-[44px] px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span>حفظ الكود</span>
                </a>
              )}
            </div>
          </section>

          {/* Direct Physical Router Navigation Hint */}
          <section className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <KeyRound className="w-4 h-4 text-teal-700" aria-hidden="true" />
              <span>مسار التعديل داخل راوتر {isp.shortCode}</span>
            </div>
            <div className="text-xs text-slate-600 space-y-2 leading-relaxed">
              <div>
                <span className="text-slate-500 block">تغيير الاسم وكلمة السر:</span>
                <span className="font-mono text-slate-900" dir="ltr">
                  {isp.menuPaths.wifi}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block">إخفاء الشبكة:</span>
                <span className="text-slate-900">{isp.menuPaths.hideSsid}</span>
              </div>
            </div>
            <a
              href={`http://${gatewayIp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] w-full px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Lock className="w-3.5 h-3.5 text-teal-700" aria-hidden="true" />
              <span>فتح صفحة الراوتر ({gatewayIp})</span>
            </a>
          </section>
        </div>
      </div>
    </div>
  );
}
