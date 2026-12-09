export type ItCategory = "remote" | "hardware" | "network" | "recovery" | "security" | "utilities";
export type Availability = "open" | "free" | "paid";

export type ItTool = {
  name: string;
  category: ItCategory;
  availability: Availability;
  description: { en: string; ar: string };
  url: string;
};

/** Tools IT uses for remote help, diagnostics and recovery, shown on Support › IT tools. */
export const IT_TOOLKIT: ItTool[] = [
  { name: "RustDesk", category: "remote", availability: "open", url: "https://rustdesk.com", description: { en: "Open source remote desktop. Can run on our own relay server.", ar: "سطح مكتب بعيد مفتوح المصدر. يمكن تشغيله على خادم الترحيل الخاص بنا." } },
  { name: "AnyDesk", category: "remote", availability: "paid", url: "https://anydesk.com", description: { en: "Fast remote desktop for quick support sessions.", ar: "سطح مكتب بعيد سريع لجلسات الدعم السريعة." } },
  { name: "TeamViewer", category: "remote", availability: "paid", url: "https://www.teamviewer.com", description: { en: "Remote access and support with device management.", ar: "وصول ودعم عن بُعد مع إدارة الأجهزة." } },
  { name: "Quick Assist", category: "remote", availability: "free", url: "https://learn.microsoft.com/windows/client-management/client-tools/quick-assist", description: { en: "Microsoft's built-in screen sharing for Windows 10 and 11.", ar: "مشاركة الشاشة المدمجة من Microsoft لنظامي Windows 10 و11." } },
  { name: "HWiNFO", category: "hardware", availability: "free", url: "https://www.hwinfo.com", description: { en: "Detailed hardware information with live sensor readings.", ar: "معلومات أجهزة مفصّلة مع قراءات حية للمستشعرات." } },
  { name: "CrystalDiskInfo", category: "hardware", availability: "open", url: "https://crystalmark.info/en/software/crystaldiskinfo/", description: { en: "Reads SMART data to warn about failing drives early.", ar: "يقرأ بيانات SMART للتنبيه المبكر إلى تعطل الأقراص." } },
  { name: "Memtest86+", category: "hardware", availability: "open", url: "https://www.memtest.org", description: { en: "Boots from USB and tests RAM for errors behind random crashes.", ar: "يقلع من USB ويفحص الذاكرة بحثاً عن الأخطاء المسببة للأعطال العشوائية." } },
  { name: "Wireshark", category: "network", availability: "open", url: "https://www.wireshark.org", description: { en: "Captures and inspects network traffic packet by packet.", ar: "يلتقط حركة الشبكة ويفحصها حزمةً حزمة." } },
  { name: "Nmap", category: "network", availability: "free", url: "https://nmap.org", description: { en: "Scans networks to find hosts, open ports and services.", ar: "يفحص الشبكات لإيجاد الأجهزة والمنافذ المفتوحة والخدمات." } },
  { name: "Angry IP Scanner", category: "network", availability: "open", url: "https://angryip.org", description: { en: "Quick scan of a subnet to see what is online.", ar: "فحص سريع لشبكة فرعية لمعرفة ما هو متصل." } },
  { name: "PuTTY", category: "network", availability: "open", url: "https://www.chiark.greenend.org.uk/~sgtatham/putty/", description: { en: "SSH and serial client for servers and network gear.", ar: "عميل SSH والمنفذ التسلسلي للخوادم ومعدات الشبكات." } },
  { name: "Ventoy", category: "recovery", availability: "open", url: "https://www.ventoy.net", description: { en: "One USB stick that boots many ISO files, no re-flashing.", ar: "فلاشة واحدة تقلع العديد من ملفات ISO دون إعادة تهيئتها." } },
  { name: "Rufus", category: "recovery", availability: "open", url: "https://rufus.ie", description: { en: "Creates bootable Windows and Linux USB drives.", ar: "ينشئ فلاشات USB قابلة للإقلاع لنظامي Windows وLinux." } },
  { name: "Clonezilla", category: "recovery", availability: "open", url: "https://clonezilla.org", description: { en: "Clones and images whole disks for backup or replacement.", ar: "ينسخ الأقراص كاملة ويصنع صورها للنسخ الاحتياطي أو الاستبدال." } },
  { name: "TestDisk & PhotoRec", category: "recovery", availability: "open", url: "https://www.cgsecurity.org", description: { en: "Repairs partition tables and recovers deleted files.", ar: "يصلح جداول الأقسام ويستعيد الملفات المحذوفة." } },
  { name: "Malwarebytes", category: "security", availability: "paid", url: "https://www.malwarebytes.com", description: { en: "Finds and removes malware that other tools miss.", ar: "يكتشف البرمجيات الخبيثة التي تفوتها الأدوات الأخرى ويزيلها." } },
  { name: "KeePassXC", category: "security", availability: "open", url: "https://keepassxc.org", description: { en: "Offline password manager with an encrypted database.", ar: "مدير كلمات مرور بلا اتصال بقاعدة بيانات مشفّرة." } },
  { name: "Bitwarden", category: "security", availability: "open", url: "https://bitwarden.com", description: { en: "Password manager with shared vaults for teams.", ar: "مدير كلمات مرور مع خزائن مشتركة للفرق." } },
  { name: "Sysinternals Suite", category: "utilities", availability: "free", url: "https://learn.microsoft.com/sysinternals/", description: { en: "Process Explorer, Autoruns and more for deep Windows troubleshooting.", ar: "Process Explorer وAutoruns وأدوات أخرى لاستكشاف أعطال Windows بعمق." } },
  { name: "7-Zip", category: "utilities", availability: "open", url: "https://www.7-zip.org", description: { en: "Opens and creates zip, 7z, rar and most other archives.", ar: "يفتح وينشئ ملفات zip وrar و7z ومعظم الأرشيفات الأخرى." } },
  { name: "Notepad++", category: "utilities", availability: "open", url: "https://notepad-plus-plus.org", description: { en: "Lightweight editor for logs, configs and scripts.", ar: "محرر خفيف للسجلات والإعدادات والنصوص البرمجية." } },
  { name: "Everything", category: "utilities", availability: "free", url: "https://www.voidtools.com", description: { en: "Finds any file on a Windows machine instantly by name.", ar: "يجد أي ملف على جهاز Windows فوراً بالاسم." } },
];
