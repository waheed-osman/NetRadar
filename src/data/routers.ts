export type IspId = 'we' | 'vodafone' | 'orange' | 'etisalat';

export type DeviceCategory = 'phone' | 'laptop' | 'tv' | 'console' | 'tablet' | 'unknown';

export interface RouterDevice {
  id: string;
  name: string;
  hostname: string;
  vendor: string;
  ip: string;
  mac: string;
  category: DeviceCategory;
  band: '2.4GHz' | '5GHz' | 'LAN';
  signalStrength: number; // 1 to 4
  connectedSince: string;
  trusted: boolean;
  blocked: boolean;
  isCurrentDevice?: boolean;
  dataRateMbps: number;
}

export interface IspProfile {
  id: IspId;
  nameAr: string;
  nameEn: string;
  shortCode: string;
  defaultGateway: string;
  alternateGateways: string[];
  defaultUsername: string;
  passwordHint: string;
  models: string[];
  menuPaths: {
    devices: string;
    wifi: string;
    macFilter: string;
    hideSsid: string;
  };
}

export interface WifiSettings {
  ssid: string;
  password: string;
  hidden: boolean;
  security: 'WPA2-PSK' | 'WPA2/WPA3' | 'WPA3-SAE';
  bandMode: '2.4GHz' | '5GHz' | 'Dual Band';
  channel: 'تلقائي' | '1' | '6' | '11' | '36' | '44';
  maxClients: number;
}

export interface RouterAppState {
  ispId: IspId;
  routerModel: string;
  gatewayIp: string;
  gatewayConnected: boolean;
  lastScanAt: string;
  wifi: WifiSettings;
  devices: RouterDevice[];
}

export const ISP_PROFILES: Record<IspId, IspProfile> = {
  we: {
    id: 'we',
    nameAr: 'المصرية للاتصالات WE',
    nameEn: 'WE Egypt',
    shortCode: 'WE',
    defaultGateway: '192.168.1.1',
    alternateGateways: ['192.168.1.1', '192.168.0.1', '192.168.1.254'],
    defaultUsername: 'admin',
    passwordHint: 'كلمة المرور الافتراضية مطبوعة على الملصق أسفل الراوتر بجانب Password أو Admin Password.',
    models: [
      'ZTE ZXHN H188A (VDSL)',
      'ZTE ZXHN H168N',
      'Huawei HG630 V2',
      'Huawei DG8045',
      'TP-Link VN020-F3',
    ],
    menuPaths: {
      devices: 'Local Network ← WLAN ← Associated Devices',
      wifi: 'Local Network ← WLAN ← WLAN SSID Configuration',
      macFilter: 'Local Network ← WLAN ← Access Control List (MAC Filter)',
      hideSsid: 'WLAN SSID Configuration ← تفعيل خيار SSID Hide',
    },
  },
  vodafone: {
    id: 'vodafone',
    nameAr: 'فودافون مصر',
    nameEn: 'Vodafone Egypt',
    shortCode: 'VF',
    defaultGateway: '192.168.1.1',
    alternateGateways: ['192.168.1.1', '192.168.0.1'],
    defaultUsername: 'vodafone',
    passwordHint: 'اسم المستخدم غالبًا vodafone أو admin، وكلمة السر موجودة على الملصق الخلفي للراوتر.',
    models: [
      'Vodafone Home DSL DG8045',
      'Huawei HG531 V1',
      'ZTE ZXHN H168N V3.5',
      'ZTE ZXHN H108N',
    ],
    menuPaths: {
      devices: 'Home Network ← LAN Devices / WLAN Clients',
      wifi: 'Home Network ← WLAN Settings ← WLAN Encryption',
      macFilter: 'Home Network ← Access Control ← MAC Filtering',
      hideSsid: 'WLAN Settings ← إلغاء تحديد Broadcast SSID',
    },
  },
  orange: {
    id: 'orange',
    nameAr: 'أورنج مصر',
    nameEn: 'Orange Egypt',
    shortCode: 'OR',
    defaultGateway: '192.168.1.1',
    alternateGateways: ['192.168.1.1', '192.168.1.254'],
    defaultUsername: 'admin',
    passwordHint: 'جرّب admin لاسم المستخدم، وكلمة المرور على الملصق الخلفي أو admin في الراوترات القديمة.',
    models: [
      'ZTE ZXHN H168N (Orange)',
      'Huawei HG532e',
      'Huawei HG658b VDSL',
      'Orange Livebox DSL',
    ],
    menuPaths: {
      devices: 'Status ← LAN / WLAN Connected Devices',
      wifi: 'Basic ← WLAN ← SSID Settings',
      macFilter: 'Security ← MAC Filtering (Deny Mode)',
      hideSsid: 'Basic ← WLAN ← إلغاء خيار Enable SSID Broadcast',
    },
  },
  etisalat: {
    id: 'etisalat',
    nameAr: 'اتصالات مصر',
    nameEn: 'Etisalat Egypt',
    shortCode: 'ET',
    defaultGateway: '192.168.1.1',
    alternateGateways: ['192.168.1.1', '192.168.0.1'],
    defaultUsername: 'etisalat',
    passwordHint: 'اسم المستخدم الافتراضي etisalat أو admin، وكلمة السر مكتوبة أسفل الراوتر.',
    models: [
      'Huawei HG630 V2 (Etisalat)',
      'ZTE ZXHN H188A VDSL',
      'ZTE ZXHN H168N',
      'Huawei HG532n',
    ],
    menuPaths: {
      devices: 'Home Network ← Connected Devices',
      wifi: 'Basic ← WLAN ← Security & Password',
      macFilter: 'Advanced ← Security ← MAC Address Filter',
      hideSsid: 'Basic ← WLAN ← تفعيل خيار Hide Broadcast',
    },
  },
};

export const INITIAL_DEVICES: RouterDevice[] = [
  {
    id: 'dev-1',
    name: 'موبايلي (هذا الجهاز)',
    hostname: 'Galaxy-S24-Home',
    vendor: 'Samsung Electronics',
    ip: '192.168.1.4',
    mac: 'A4:77:33:9B:12:4E',
    category: 'phone',
    band: '5GHz',
    signalStrength: 4,
    connectedSince: 'منذ 3 ساعات',
    trusted: true,
    blocked: false,
    isCurrentDevice: true,
    dataRateMbps: 148,
  },
  {
    id: 'dev-2',
    name: 'موبايل سارة',
    hostname: 'iPhone-Sara',
    vendor: 'Apple Inc.',
    ip: '192.168.1.7',
    mac: 'F0:18:98:4C:71:A2',
    category: 'phone',
    band: '5GHz',
    signalStrength: 4,
    connectedSince: 'منذ 5 ساعات',
    trusted: true,
    blocked: false,
    dataRateMbps: 112,
  },
  {
    id: 'dev-3',
    name: 'جهاز غير معروف',
    hostname: 'android-9f32b81a',
    vendor: 'Xiaomi Communications',
    ip: '192.168.1.19',
    mac: '64:CC:2E:81:05:D9',
    category: 'unknown',
    band: '2.4GHz',
    signalStrength: 2,
    connectedSince: 'منذ 18 دقيقة',
    trusted: false,
    blocked: false,
    dataRateMbps: 42,
  },
  {
    id: 'dev-4',
    name: 'شاشة الصالة الذكية',
    hostname: 'LG-WebOS-TV',
    vendor: 'LG Electronics',
    ip: '192.168.1.11',
    mac: 'C8:02:8F:5A:30:11',
    category: 'tv',
    band: '5GHz',
    signalStrength: 3,
    connectedSince: 'منذ يومين',
    trusted: true,
    blocked: false,
    dataRateMbps: 65,
  },
  {
    id: 'dev-5',
    name: 'لابتوب العمل',
    hostname: 'ThinkPad-X1',
    vendor: 'Intel Corporate',
    ip: '192.168.1.14',
    mac: 'D8:BB:C1:4E:90:7B',
    category: 'laptop',
    band: '5GHz',
    signalStrength: 4,
    connectedSince: 'منذ ساعة',
    trusted: true,
    blocked: false,
    dataRateMbps: 210,
  },
  {
    id: 'dev-6',
    name: 'جهاز غريب (متصل الآن)',
    hostname: 'DESKTOP-7K2M9Q',
    vendor: 'Realtek Semiconductor',
    ip: '192.168.1.27',
    mac: '00:E0:4C:68:1A:F4',
    category: 'unknown',
    band: '2.4GHz',
    signalStrength: 1,
    connectedSince: 'منذ 7 دقائق',
    trusted: false,
    blocked: false,
    dataRateMbps: 29,
  },
  {
    id: 'dev-7',
    name: 'بلايستيشن 5',
    hostname: 'PS5-LivingRoom',
    vendor: 'Sony Interactive',
    ip: '192.168.1.16',
    mac: 'BC:60:A7:2D:88:3C',
    category: 'console',
    band: 'LAN',
    signalStrength: 4,
    connectedSince: 'منذ 4 ساعات',
    trusted: true,
    blocked: false,
    dataRateMbps: 300,
  },
];

export const DISCOVERABLE_STRANGER_POOL: Omit<RouterDevice, 'id'>[] = [
  {
    name: 'جهاز غريب مكتشف',
    hostname: 'OPPO-A78-Guest',
    vendor: 'OPPO Mobile',
    ip: '192.168.1.33',
    mac: '48:8F:5A:19:C3:80',
    category: 'unknown',
    band: '2.4GHz',
    signalStrength: 2,
    connectedSince: 'الآن',
    trusted: false,
    blocked: false,
    dataRateMbps: 18,
  },
  {
    name: 'جهاز غير مسمى',
    hostname: 'realme-RMX3630',
    vendor: 'Realme Chongqing',
    ip: '192.168.1.41',
    mac: '9C:2E:A1:77:4B:15',
    category: 'unknown',
    band: '2.4GHz',
    signalStrength: 1,
    connectedSince: 'الآن',
    trusted: false,
    blocked: false,
    dataRateMbps: 12,
  },
];

export const DEFAULT_ROUTER_STATE: RouterAppState = {
  ispId: 'we',
  routerModel: 'ZTE ZXHN H188A (VDSL)',
  gatewayIp: '192.168.1.1',
  gatewayConnected: true,
  lastScanAt: 'منذ قليل',
  wifi: {
    ssid: 'Home_WiFi_5G',
    password: 'Home@2026#Secure',
    hidden: false,
    security: 'WPA2/WPA3',
    bandMode: 'Dual Band',
    channel: 'تلقائي',
    maxClients: 32,
  },
  devices: INITIAL_DEVICES,
};
