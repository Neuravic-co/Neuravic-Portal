/**
 * Reference data a new portal starts with. It is written to the database once, when the tables are empty; after that
 * the database is the source of truth and admins change it from the portal.
 */

export const SEED_ENTITIES = [
  { name: "Neura", description: "" },
  { name: "Nurex", description: "" },
];

/** Teams under the Neura entity, with what they do. */
export const SEED_TEAMS = [
  { name: "Software", entity: "Neura", description: "Builds and runs our products." },
  { name: "AI", entity: "Neura", description: "Models, data and AI features." },
  { name: "DevOps", entity: "Neura", description: "Infrastructure, CI/CD and deployments." },
  { name: "Security", entity: "Neura", description: "Keeps our systems and data safe." },
  { name: "Quality & Testing", entity: "Neura", description: "Quality assurance and test automation." },
  { name: "Customer Support", entity: "Neura", description: "Helps our customers every day." },
  { name: "HR", entity: "Neura", description: "People, hiring and benefits." },
  { name: "Finance", entity: "Neura", description: "Budgets, payroll and invoices." },
];

export type SeedTool = {
  name: string;
  kind: "open" | "paid";
  group: "ai" | "other";
  category: { en: string; ar: string };
  licence: string;
  url: string;
  /** When it was added to the list, YYYY-MM-DD. Tools without a date were there from the start. */
  addedOn?: string;
};

export const SEED_TOOLS: SeedTool[] = [
  { name: "Ollama", kind: "open", group: "ai", category: { en: "Local LLM runner", ar: "مشغّل نماذج لغوية محلياً" }, licence: "MIT", url: "https://ollama.com" },
  { name: "Hugging Face Transformers", kind: "open", group: "ai", category: { en: "Model library", ar: "مكتبة النماذج" }, licence: "Apache-2.0", url: "https://github.com/huggingface/transformers" },
  { name: "PyTorch", kind: "open", group: "ai", category: { en: "Deep learning", ar: "التعلم العميق" }, licence: "BSD-3-Clause", url: "https://pytorch.org" },
  { name: "TensorFlow", kind: "open", group: "ai", category: { en: "Deep learning", ar: "التعلم العميق" }, licence: "Apache-2.0", url: "https://www.tensorflow.org" },
  { name: "Keras", kind: "open", group: "ai", category: { en: "Deep learning", ar: "التعلم العميق" }, licence: "Apache-2.0", url: "https://keras.io" },
  { name: "LangChain", kind: "open", group: "ai", category: { en: "LLM apps & agents", ar: "تطبيقات وعملاء النماذج اللغوية" }, licence: "MIT", url: "https://www.langchain.com" },
  { name: "vLLM", kind: "open", group: "ai", category: { en: "Model serving", ar: "تشغيل النماذج" }, licence: "Apache-2.0", url: "https://github.com/vllm-project/vllm" },
  { name: "llama.cpp", kind: "open", group: "ai", category: { en: "Local inference", ar: "الاستدلال المحلي" }, licence: "MIT", url: "https://github.com/ggml-org/llama.cpp" },
  { name: "Llama", kind: "open", group: "ai", category: { en: "Open-weight models", ar: "نماذج مفتوحة الأوزان" }, licence: "Llama Community Licence", url: "https://www.llama.com" },
  { name: "Mistral", kind: "open", group: "ai", category: { en: "Open-weight models", ar: "نماذج مفتوحة الأوزان" }, licence: "Apache-2.0 (open models)", url: "https://mistral.ai" },
  { name: "DeepSeek", kind: "open", group: "ai", category: { en: "Open-weight models", ar: "نماذج مفتوحة الأوزان" }, licence: "MIT", url: "https://github.com/deepseek-ai" },
  { name: "Qwen", kind: "open", group: "ai", category: { en: "Open-weight models", ar: "نماذج مفتوحة الأوزان" }, licence: "Apache-2.0 (most models)", url: "https://github.com/QwenLM" },
  { name: "Whisper", kind: "open", group: "ai", category: { en: "Speech to text", ar: "تحويل الكلام إلى نص" }, licence: "MIT", url: "https://github.com/openai/whisper" },
  { name: "ComfyUI", kind: "open", group: "ai", category: { en: "Image generation", ar: "توليد الصور" }, licence: "GPL-3.0", url: "https://github.com/comfyanonymous/ComfyUI" },
  { name: "Jupyter", kind: "open", group: "ai", category: { en: "Notebooks", ar: "دفاتر الملاحظات" }, licence: "BSD-3-Clause", url: "https://jupyter.org" },
  { name: "scikit-learn", kind: "open", group: "ai", category: { en: "Machine learning", ar: "تعلم الآلة" }, licence: "BSD-3-Clause", url: "https://scikit-learn.org" },
  { name: "Git", kind: "open", group: "other", category: { en: "Version control", ar: "التحكم في الإصدارات" }, licence: "GPL-2.0", url: "https://git-scm.com" },
  { name: "VSCodium", kind: "open", group: "other", category: { en: "Code editor", ar: "محرر أكواد" }, licence: "MIT", url: "https://vscodium.com" },
  { name: "Node.js", kind: "open", group: "other", category: { en: "Runtime", ar: "بيئة التشغيل" }, licence: "MIT", url: "https://nodejs.org" },
  { name: "Next.js", kind: "open", group: "other", category: { en: "Web framework", ar: "إطار عمل للويب" }, licence: "MIT", url: "https://nextjs.org" },
  { name: "Python", kind: "open", group: "other", category: { en: "Language", ar: "لغة برمجة" }, licence: "PSF", url: "https://www.python.org" },
  { name: "PostgreSQL", kind: "open", group: "other", category: { en: "Database", ar: "قاعدة بيانات" }, licence: "PostgreSQL", url: "https://www.postgresql.org" },
  { name: "Docker Engine", kind: "open", group: "other", category: { en: "Containers", ar: "الحاويات" }, licence: "Apache-2.0", url: "https://docs.docker.com/engine/" },
  { name: "Kubernetes", kind: "open", group: "other", category: { en: "Orchestration", ar: "تنسيق الحاويات" }, licence: "Apache-2.0", url: "https://kubernetes.io" },
  { name: "Grafana", kind: "open", group: "other", category: { en: "Observability", ar: "المراقبة" }, licence: "AGPL-3.0", url: "https://grafana.com/oss/grafana/" },
  { name: "LibreOffice", kind: "open", group: "other", category: { en: "Office suite", ar: "حزمة مكتبية" }, licence: "MPL-2.0", url: "https://www.libreoffice.org" },
  { name: "GIMP", kind: "open", group: "other", category: { en: "Image editing", ar: "تحرير الصور" }, licence: "GPL-3.0", url: "https://www.gimp.org" },
  { name: "Blender", kind: "open", group: "other", category: { en: "3D & video", ar: "ثلاثي الأبعاد والفيديو" }, licence: "GPL-2.0+", url: "https://www.blender.org" },
  { name: "OBS Studio", kind: "open", group: "other", category: { en: "Recording", ar: "التسجيل" }, licence: "GPL-2.0", url: "https://obsproject.com" },
  { name: "Go", kind: "open", group: "other", category: { en: "Language", ar: "لغة برمجة" }, licence: "BSD-3-Clause", url: "https://go.dev", addedOn: "2026-10-30" },
  { name: "React", kind: "open", group: "other", category: { en: "UI library", ar: "مكتبة واجهات" }, licence: "MIT", url: "https://react.dev", addedOn: "2026-10-28" },
  { name: "Vite", kind: "open", group: "other", category: { en: "Frontend build tool", ar: "أداة بناء الواجهات" }, licence: "MIT", url: "https://vite.dev", addedOn: "2026-10-25" },
  { name: "Django", kind: "open", group: "other", category: { en: "Web framework", ar: "إطار عمل للويب" }, licence: "BSD-3-Clause", url: "https://www.djangoproject.com", addedOn: "2026-10-20" },
  { name: "Hono", kind: "open", group: "other", category: { en: "Web framework (edge & Node)", ar: "إطار عمل للويب (Edge وNode)" }, licence: "MIT", url: "https://hono.dev", addedOn: "2026-11-28" },
  { name: "Helm", kind: "open", group: "other", category: { en: "Kubernetes packages", ar: "حزم Kubernetes" }, licence: "Apache-2.0", url: "https://helm.sh", addedOn: "2026-11-15" },
  { name: "Prometheus", kind: "open", group: "other", category: { en: "Metrics & monitoring", ar: "المقاييس والمراقبة" }, licence: "Apache-2.0", url: "https://prometheus.io", addedOn: "2026-11-10" },
  { name: "SQLite", kind: "open", group: "other", category: { en: "Embedded database", ar: "قاعدة بيانات مدمجة" }, licence: "Public domain", url: "https://sqlite.org", addedOn: "2026-11-05" },
  { name: "Tailwind CSS", kind: "open", group: "other", category: { en: "CSS framework", ar: "إطار CSS" }, licence: "MIT", url: "https://tailwindcss.com", addedOn: "2026-11-25" },
  { name: "ChatGPT", kind: "paid", group: "ai", category: { en: "AI assistant", ar: "مساعد ذكاء اصطناعي" }, licence: "Free tier + paid plans", url: "https://chatgpt.com" },
  { name: "Claude", kind: "paid", group: "ai", category: { en: "AI assistant", ar: "مساعد ذكاء اصطناعي" }, licence: "Free tier + paid plans", url: "https://claude.ai" },
  { name: "Gemini", kind: "paid", group: "ai", category: { en: "AI assistant", ar: "مساعد ذكاء اصطناعي" }, licence: "Free tier + paid plans", url: "https://gemini.google.com" },
  { name: "GitHub Copilot", kind: "paid", group: "ai", category: { en: "Coding assistant", ar: "مساعد برمجة" }, licence: "Paid seats", url: "https://github.com/features/copilot" },
  { name: "Cursor", kind: "paid", group: "ai", category: { en: "AI code editor", ar: "محرر أكواد بالذكاء الاصطناعي" }, licence: "Free tier + paid plans", url: "https://cursor.com" },
  { name: "Perplexity", kind: "paid", group: "ai", category: { en: "AI search", ar: "بحث بالذكاء الاصطناعي" }, licence: "Free tier + paid plans", url: "https://www.perplexity.ai" },
  { name: "Midjourney", kind: "paid", group: "ai", category: { en: "Image generation", ar: "توليد الصور" }, licence: "Subscription", url: "https://www.midjourney.com" },
  { name: "ElevenLabs", kind: "paid", group: "ai", category: { en: "Voice & audio", ar: "الصوت" }, licence: "Free tier + paid plans", url: "https://elevenlabs.io" },
  { name: "GitHub", kind: "paid", group: "other", category: { en: "Code hosting", ar: "استضافة الأكواد" }, licence: "Team plan", url: "https://github.com" },
  { name: "Figma", kind: "paid", group: "other", category: { en: "Design", ar: "التصميم" }, licence: "Paid seats", url: "https://www.figma.com" },
  { name: "Microsoft 365", kind: "paid", group: "other", category: { en: "Email & office", ar: "البريد والمكتب" }, licence: "Business plan", url: "https://www.microsoft.com/microsoft-365" },
  { name: "Slack", kind: "paid", group: "other", category: { en: "Messaging", ar: "المراسلة" }, licence: "Paid plan", url: "https://slack.com" },
  { name: "Jira", kind: "paid", group: "other", category: { en: "Project tracking", ar: "متابعة المشاريع" }, licence: "Cloud plan", url: "https://www.atlassian.com/software/jira" },
  { name: "Linear", kind: "paid", group: "other", category: { en: "Issue tracking", ar: "تتبع المهام" }, licence: "Paid plan", url: "https://linear.app" },
  { name: "Notion", kind: "paid", group: "other", category: { en: "Docs & wiki", ar: "المستندات والويكي" }, licence: "Paid plan", url: "https://www.notion.com" },
  { name: "Zoom", kind: "paid", group: "other", category: { en: "Meetings", ar: "الاجتماعات" }, licence: "Paid plan", url: "https://zoom.us" },
  { name: "1Password", kind: "paid", group: "other", category: { en: "Password manager", ar: "مدير كلمات المرور" }, licence: "Business plan", url: "https://1password.com" },
  { name: "Adobe Creative Cloud", kind: "paid", group: "other", category: { en: "Creative suite", ar: "حزمة الإبداع" }, licence: "Named seats", url: "https://www.adobe.com/creativecloud.html" },
  { name: "Postman", kind: "paid", group: "other", category: { en: "API testing", ar: "اختبار الواجهات البرمجية" }, licence: "Free tier + paid plans", url: "https://www.postman.com", addedOn: "2026-11-20" },
  { name: "Vercel", kind: "paid", group: "other", category: { en: "Hosting & deployment", ar: "الاستضافة والنشر" }, licence: "Free tier + paid plans", url: "https://vercel.com", addedOn: "2026-12-02" },
  { name: "Neon", kind: "paid", group: "other", category: { en: "Serverless Postgres", ar: "PostgreSQL بلا خادم" }, licence: "Free tier + paid plans", url: "https://neon.tech", addedOn: "2026-12-04" },
];

export type BenefitCategory = "food" | "home" | "tech" | "fitness" | "shopping" | "travel";
export type BenefitCity = "dubai" | "cairo" | "both";

export type SeedBenefit = {
  category: BenefitCategory;
  partner: string;
  city: BenefitCity;
  deal: { en: string; ar: string };
  text: { en: string; ar: string };
  howTo: { en: string; ar: string };
  addedOn: string;
};

export const SEED_BENEFITS: SeedBenefit[] = [
  { category: "food", partner: "Starbucks", city: "both", deal: { en: "15% off", ar: "خصم 15%" }, text: { en: "Coffee and pastries at any branch.", ar: "القهوة والمخبوزات في أي فرع." }, howTo: { en: "Show your Neuravic ID at the counter.", ar: "أظهر بطاقة Neuravic عند الدفع." }, addedOn: "2026-12-03" },
  { category: "food", partner: "McDonald's", city: "both", deal: { en: "10% off", ar: "خصم 10%" }, text: { en: "Meals and drinks.", ar: "وجبات ومشروبات." }, howTo: { en: "Show your Neuravic ID when you order.", ar: "أظهر بطاقة Neuravic عند الطلب." }, addedOn: "2026-10-14" },
  { category: "food", partner: "KFC", city: "cairo", deal: { en: "10% off", ar: "خصم 10%" }, text: { en: "Meals and family buckets.", ar: "وجبات ووجبات عائلية." }, howTo: { en: "Show your Neuravic ID when you order.", ar: "أظهر بطاقة Neuravic عند الطلب." }, addedOn: "2026-09-01" },
  { category: "home", partner: "IKEA", city: "both", deal: { en: "10% off", ar: "خصم 10%" }, text: { en: "Desks, chairs and home furniture.", ar: "مكاتب وكراسٍ وأثاث منزلي." }, howTo: { en: "Use the code from the People team online or in store.", ar: "استخدم الرمز من فريق الموارد البشرية عبر الإنترنت أو في المتجر." }, addedOn: "2026-11-20" },
  { category: "tech", partner: "Samsung", city: "both", deal: { en: "12% off", ar: "خصم 12%" }, text: { en: "Phones, TVs and home appliances.", ar: "هواتف وشاشات وأجهزة منزلية." }, howTo: { en: "Order through the Samsung corporate store.", ar: "اطلب من متجر سامسونج للشركات." }, addedOn: "2026-12-05" },
  { category: "tech", partner: "LG", city: "cairo", deal: { en: "10% off", ar: "خصم 10%" }, text: { en: "Home appliances and screens.", ar: "أجهزة منزلية وشاشات." }, howTo: { en: "Ask the People team for a voucher.", ar: "اطلب قسيمة من فريق الموارد البشرية." }, addedOn: "2026-07-02" },
  { category: "tech", partner: "Dell", city: "dubai", deal: { en: "15% off", ar: "خصم 15%" }, text: { en: "Laptops, monitors and accessories.", ar: "حواسيب محمولة وشاشات وإكسسوارات." }, howTo: { en: "Buy through the Dell member purchase page.", ar: "اشترِ من صفحة مشتريات الأعضاء لدى Dell." }, addedOn: "2026-11-27" },
  { category: "fitness", partner: "Fitbit", city: "dubai", deal: { en: "15% off", ar: "خصم 15%" }, text: { en: "Fitness trackers and smartwatches.", ar: "أجهزة تتبع اللياقة وساعات ذكية." }, howTo: { en: "Use the partner code at checkout.", ar: "استخدم رمز الشريك عند الدفع." }, addedOn: "2026-06-18" },
  { category: "fitness", partner: "Adidas", city: "both", deal: { en: "20% off", ar: "خصم 20%" }, text: { en: "Sportswear and running shoes.", ar: "ملابس رياضية وأحذية جري." }, howTo: { en: "Sign up with your work email.", ar: "سجّل ببريدك الإلكتروني للعمل." }, addedOn: "2026-10-30" },
  { category: "shopping", partner: "Carrefour", city: "both", deal: { en: "5% off", ar: "خصم 5%" }, text: { en: "Groceries and household items.", ar: "البقالة ومستلزمات المنزل." }, howTo: { en: "Link your work email in the app.", ar: "اربط بريد العمل في التطبيق." }, addedOn: "2026-09-22" },
  { category: "shopping", partner: "Zara", city: "dubai", deal: { en: "10% off", ar: "خصم 10%" }, text: { en: "Clothing and shoes.", ar: "ملابس وأحذية." }, howTo: { en: "Show your Neuravic ID in store.", ar: "أظهر بطاقة Neuravic في المتجر." }, addedOn: "2026-12-01" },
  { category: "shopping", partner: "Nike", city: "both", deal: { en: "15% off", ar: "خصم 15%" }, text: { en: "Sportswear and sneakers.", ar: "ملابس وأحذية رياضية." }, howTo: { en: "Use the partner code at checkout.", ar: "استخدم رمز الشريك عند الدفع." }, addedOn: "2026-05-09" },
  { category: "travel", partner: "Uber", city: "both", deal: { en: "15% off", ar: "خصم 15%" }, text: { en: "Rides to and from work.", ar: "رحلات من وإلى العمل." }, howTo: { en: "Join the Neuravic business profile in the app.", ar: "انضم إلى حساب Neuravic للأعمال في التطبيق." }, addedOn: "2026-11-30" },
  { category: "travel", partner: "Emirates", city: "dubai", deal: { en: "8% off", ar: "خصم 8%" }, text: { en: "Flights for you and your family.", ar: "رحلات طيران لك ولعائلتك." }, howTo: { en: "Book with the corporate code.", ar: "احجز برمز الشركة." }, addedOn: "2026-08-15" },
  { category: "travel", partner: "Booking.com", city: "both", deal: { en: "10% off", ar: "خصم 10%" }, text: { en: "Hotels and stays worldwide.", ar: "فنادق وإقامات حول العالم." }, howTo: { en: "Book through the Neuravic link.", ar: "احجز عبر رابط Neuravic." }, addedOn: "2026-10-02" },
  { category: "travel", partner: "Marriott", city: "both", deal: { en: "15% off", ar: "خصم 15%" }, text: { en: "Hotel stays across the region.", ar: "إقامات فندقية في المنطقة." }, howTo: { en: "Book with the corporate rate code.", ar: "احجز برمز سعر الشركات." }, addedOn: "2026-11-12" },
  { category: "food", partner: "Costa Coffee", city: "both", deal: { en: "10% off", ar: "خصم 10%" }, text: { en: "Coffee, tea and cakes.", ar: "القهوة والشاي والكيك." }, howTo: { en: "Show your Neuravic ID at the counter.", ar: "أظهر بطاقة Neuravic عند الدفع." }, addedOn: "2026-04-12" },
  { category: "food", partner: "Domino's", city: "both", deal: { en: "12% off", ar: "خصم 12%" }, text: { en: "Pizza, sides and desserts.", ar: "بيتزا ومقبلات وحلويات." }, howTo: { en: "Use the partner code when you order online.", ar: "استخدم رمز الشريك عند الطلب عبر الإنترنت." }, addedOn: "2026-03-30" },
  { category: "food", partner: "Pizza Hut", city: "dubai", deal: { en: "10% off", ar: "خصم 10%" }, text: { en: "Pizza and family meals.", ar: "بيتزا ووجبات عائلية." }, howTo: { en: "Show your Neuravic ID when you order.", ar: "أظهر بطاقة Neuravic عند الطلب." }, addedOn: "2026-04-02" },
  { category: "home", partner: "Home Centre", city: "dubai", deal: { en: "12% off", ar: "خصم 12%" }, text: { en: "Furniture, decor and kitchenware.", ar: "أثاث وديكور وأدوات مطبخ." }, howTo: { en: "Show your Neuravic ID in store.", ar: "أظهر بطاقة Neuravic في المتجر." }, addedOn: "2026-03-18" },
  { category: "home", partner: "HomeBox", city: "both", deal: { en: "10% off", ar: "خصم 10%" }, text: { en: "Home basics and storage.", ar: "أساسيات المنزل والتخزين." }, howTo: { en: "Use the code from the People team.", ar: "استخدم الرمز من فريق الموارد البشرية." }, addedOn: "2026-02-26" },
  { category: "home", partner: "Bosch", city: "both", deal: { en: "10% off", ar: "خصم 10%" }, text: { en: "Kitchen appliances and power tools.", ar: "أجهزة مطبخ وعدد كهربائية." }, howTo: { en: "Order through the Bosch partner store.", ar: "اطلب من متجر Bosch للشركاء." }, addedOn: "2026-03-05" },
  { category: "tech", partner: "Apple", city: "both", deal: { en: "8% off", ar: "خصم 8%" }, text: { en: "Mac, iPad and accessories.", ar: "أجهزة Mac وiPad وإكسسوارات." }, howTo: { en: "Order through the Apple corporate store.", ar: "اطلب من متجر Apple للشركات." }, addedOn: "2026-02-12" },
  { category: "tech", partner: "Sony", city: "dubai", deal: { en: "10% off", ar: "خصم 10%" }, text: { en: "TVs, audio and cameras.", ar: "تلفزيونات وصوتيات وكاميرات." }, howTo: { en: "Use the partner code at checkout.", ar: "استخدم رمز الشريك عند الدفع." }, addedOn: "2026-02-20" },
  { category: "tech", partner: "Lenovo", city: "both", deal: { en: "12% off", ar: "خصم 12%" }, text: { en: "Laptops, tablets and monitors.", ar: "حواسيب محمولة وأجهزة لوحية وشاشات." }, howTo: { en: "Buy through the Lenovo partner page.", ar: "اشترِ من صفحة شركاء Lenovo." }, addedOn: "2026-01-27" },
  { category: "fitness", partner: "Garmin", city: "both", deal: { en: "10% off", ar: "خصم 10%" }, text: { en: "Sports watches and trackers.", ar: "ساعات رياضية وأجهزة تتبع." }, howTo: { en: "Use the partner code at checkout.", ar: "استخدم رمز الشريك عند الدفع." }, addedOn: "2026-04-22" },
  { category: "fitness", partner: "Puma", city: "both", deal: { en: "15% off", ar: "خصم 15%" }, text: { en: "Training gear and sneakers.", ar: "ملابس تدريب وأحذية رياضية." }, howTo: { en: "Sign up with your work email.", ar: "سجّل ببريدك الإلكتروني للعمل." }, addedOn: "2026-04-08" },
  { category: "fitness", partner: "Gold's Gym", city: "both", deal: { en: "25% off", ar: "خصم 25%" }, text: { en: "Gym membership with classes.", ar: "اشتراك نادٍ مع حصص جماعية." }, howTo: { en: "Show your Neuravic ID at reception.", ar: "أظهر بطاقة Neuravic عند الاستقبال." }, addedOn: "2026-03-12" },
  { category: "fitness", partner: "Fitness First", city: "dubai", deal: { en: "20% off", ar: "خصم 20%" }, text: { en: "Gyms, pools and group classes.", ar: "نوادٍ ومسابح وحصص جماعية." }, howTo: { en: "Join with your work email.", ar: "اشترك ببريدك الإلكتروني للعمل." }, addedOn: "2026-02-03" },
  { category: "shopping", partner: "H&M", city: "both", deal: { en: "10% off", ar: "خصم 10%" }, text: { en: "Clothing and home.", ar: "ملابس ومستلزمات المنزل." }, howTo: { en: "Show your Neuravic ID in store.", ar: "أظهر بطاقة Neuravic في المتجر." }, addedOn: "2026-05-02" },
  { category: "shopping", partner: "Noon", city: "both", deal: { en: "8% off", ar: "خصم 8%" }, text: { en: "Online shopping and electronics.", ar: "تسوق إلكتروني وإلكترونيات." }, howTo: { en: "Use the partner code at checkout.", ar: "استخدم رمز الشريك عند الدفع." }, addedOn: "2026-04-27" },
  { category: "shopping", partner: "Amazon", city: "both", deal: { en: "5% off", ar: "خصم 5%" }, text: { en: "Books, tech and household items.", ar: "كتب وتقنية ومستلزمات منزلية." }, howTo: { en: "Link your work email in your account.", ar: "اربط بريد العمل في حسابك." }, addedOn: "2026-03-24" },
  { category: "travel", partner: "Airbnb", city: "both", deal: { en: "7% off", ar: "خصم 7%" }, text: { en: "Stays and experiences.", ar: "إقامات وتجارب." }, howTo: { en: "Book through the Neuravic business account.", ar: "احجز عبر حساب Neuravic للأعمال." }, addedOn: "2026-02-17" },
  { category: "travel", partner: "Hilton", city: "both", deal: { en: "12% off", ar: "خصم 12%" }, text: { en: "Hotel stays across the region.", ar: "إقامات فندقية في المنطقة." }, howTo: { en: "Book with the corporate rate code.", ar: "احجز برمز سعر الشركات." }, addedOn: "2026-01-15" },
];
