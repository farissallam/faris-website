(function () {
  "use strict";

  var WHATSAPP = "201092849400";
  // Web3Forms delivers submissions to faressallam1000@gmail.com (the address the key was issued to).
  var FORM_ENDPOINT = "https://api.web3forms.com/submit";
  var WEB3FORMS_KEY = "4aca7ae5-48d2-47a8-bdf3-53bb4cfa486a";

  var AR = {
    "skip": "تخطَّ إلى المحتوى",
    "nav.work": "الأعمال",
    "nav.services": "الخدمات",
    "nav.process": "المنهجية",
    "nav.about": "عنّي",
    "cta.whatsappShort": "واتساب",
    "cta.whatsapp": "تواصل على واتساب",
    "cta.audit": "احكِ لي عن حسابك",
    "cta.mid": "أريد نتائج مثل هذه",

    "hero.pill": "مسوّق أداء",
    "hero.title1": "مستخدمين يدفعون",
    "hero.title2": "لا مجرد تنزيلات",
    "hero.lede": "أساعد مؤسسي تطبيقات الموبايل والبراندات النامية على تحويل الإنفاق الإعلاني إلى مستخدمين يدفعون فعلًا، عبر تتبّع دقيق واختبار منظّم للإعلانات وتوسّع مبني على الأرقام.",
    "hero.note": "Meta · TikTok · Snapchat · Google Ads · AppsFlyer · SKAN · GA4 · Mixpanel",
    "hero.st1": "ريال تكلفة التنزيل",
    "hero.st3": "نمو المبيعات الشهرية",

    "stat.spend.l": "إنفاق إعلاني تمت إدارته",
    "stat.spend.n": "على Meta و TikTok و Snapchat و Google.",
    "stat.rev.l": "إيرادات حققتها للعملاء",
    "stat.rev.n": "لتطبيقات ومتاجر إلكترونية وعقارات وشركات خدمات.",
    "stat.mkt.l": "الأسواق",
    "stat.mkt.v": "مصر · الخليج",
    "stat.mkt.n": "وأعمل مع مؤسسين وفرق نمو حول العالم.",

    "pain.title": "هل هذا مألوف؟",
    "pain.sub": "«تطبيقي يحصل على تنزيلات، لكن لا أعرف هل إنفاقي الإعلاني يبني بزنس مستدام أم لا.»",
    "pain.1.q": "تنزيلات كثيرة ومشتركين قليلين",
    "pain.1.a": "نقيّم الحملات بتكلفة المستخدم الذي يدفع، لا بتكلفة التنزيل.",
    "pain.2.q": "كل منصة تعطي أرقامًا مختلفة",
    "pain.2.a": "نصلح التتبّع ونربط الأحداث ونفهم حدود الإسناد قبل أن ننفق أكثر.",
    "pain.3.q": "النتائج تضعف كلما زادت الميزانية",
    "pain.3.a": "نشخّص سبب الضعف قبل التوسّع، لا بعده.",
    "pain.4.q": "الإعلانات فقدت فعاليتها",
    "pain.4.a": "نبني نظامًا لاختبار زوايا الإعلانات بدل التخمين.",
    "pain.5.q": "المشكلة في الإعلان أم في التطبيق؟",
    "pain.5.a": "نتتبّع الرحلة من نقرة الإعلان حتى الحدث الذي يجلب لك المال.",

    "work.title": "نتائج، لا وعود",
    "work.sub": "حسابات حقيقية وأرقام حقيقية، وكل نتيجة معروضة بسياقها.",
    "filter.all": "الكل",
    "filter.app": "تطبيقات وتعليم",
    "filter.ecom": "تجارة إلكترونية",
    "filter.lead": "عملاء محتملون وخدمات",
    "more": "كيف تحقّق ذلك",

    "cat.app": "تطبيق موبايل",
    "cat.edtech": "تقنيات تعليم",
    "cat.ecom": "تجارة إلكترونية",
    "cat.re": "عقارات",
    "cat.edu": "تعليم",
    "cat.clinic": "تجميل طبي",
    "cat.brand": "براند · شركة عالمية",

    "cb.meta": "الخليج · TikTok و Snapchat و Meta",
    "cb.h": "أعدت بناء تتبّع التطبيق المعطّل، ثم وسّعت التنزيلات حتى تجاوز الطلب طاقة التشغيل.",
    "cb.r1": "تنزيلات TikTok عبر SKAN",
    "cb.r2": "أفضل تكلفة تنزيل (إناث · iOS 14+)",
    "cb.r3": "نسبة النقر على Snapchat من أكثر من 2M ظهور",
    "cb.d1": "ضبط قيم تحويل SKAdNetwork والـPostbacks عبر AppsFlyer، بعد أن كان iOS غير مرئي تمامًا.",
    "cb.d2": "ربط أحداث الإضافة للسلة والشراء بكل SDK للمنصات مع فريق التطوير.",
    "cb.d3": "فصل الحملات بين iOS و Android مع اتجاه إبداعي خاص بكل منصة.",
    "cb.d4": "أوقف العميل الحملات في اليوم الوطني لأن الطلبات تجاوزت طاقة التشغيل.",

    "th.meta": "الخليج · TikTok",
    "th.h": "بناء قمع اكتساب كامل لمنصة تعلّم الأطفال الذكاء الاصطناعي والبرمجة، بدءًا من وعي شبه معدوم.",
    "th.r1": "عملاء محتملون مؤهلون",
    "th.r2": "تكلفة العميل المحتمل",
    "th.r3": "معدل التحويل",
    "th.d1": "قمع كامل: وعي، اهتمام، جمع عملاء، تحويل.",
    "th.d2": "اختبار شرائح أولياء الأمور على TikTok لاكتشاف الجماهير والزوايا الرابحة.",
    "th.d3": "إعادة استهداف عبر واتساب وصفحة هبوط محسّنة من بيانات الأداء.",
    "th.d4": "إجمالي الإنفاق 6,288 ريال مقابل 1.47M ظهور.",

    "re.meta": "الخليج · Google و Snapchat و TikTok و Meta",
    "re.h": "أعطيت كل منصة دورًا واضحًا، فتضاعفت المبيعات الشهرية تقريبًا لبراند رائد في السلع الاستهلاكية.",
    "re.r1": "المبيعات الشهرية",
    "re.r2": "العائد على الإنفاق في Google Ads",
    "re.r3": "العائد على الإنفاق في Snapchat",
    "re.d1": "Mixpanel ولوحات متابعة لفهم دور كل منصة في القمع.",
    "re.d2": "خمس نسخ من كل إعلان رابح، واختبار نبرات وزوايا مختلفة.",
    "re.d3": "إعادة بناء Google بحملات Performance Max و Shopping وحصة ظهور 100% للبراند.",
    "re.d4": "نمت الطلبات من 679 إلى 1,230 والزيارات من 26K إلى 84K.",

    "eb.meta": "مصر · Meta",
    "eb.h": "فتحت شريحة B2B لم تُستهدف من قبل، فارتفع سقف إيرادات متجر أدوات منزلية فاخرة.",
    "eb.r1": "العائد على الإنفاق لحملة الكتالوج",
    "eb.r2": "قيمة التحويلات لأفضل حملة",
    "eb.r3": "محادثات من الإعلانات",
    "eb.d1": "مطابقة فئات المنتجات مع الجماهير، مع حملات رمضان والمواسم.",
    "eb.d2": "إضافة طبقة B2B: مشترو الجملة والفنادق وهدايا الشركات.",
    "eb.d3": "أفضل حملة: 1,304 عملية شراء بعائد 7.74x.",

    "at.meta": "مصر · Shopify",
    "at.h": "حملة فبراير لمنتج مرتفع السعر غطّت تكلفتها أكثر من 12 مرة.",
    "at.r1": "العائد على الإنفاق للحملة",
    "at.r2": "إجمالي المبيعات في شهر",
    "at.r3": "متوسط قيمة الطلب",

    "ve.meta": "الخليج · Snapchat",
    "ve.h": "نقلت مطوّرًا عقاريًا معروفًا على الأرض إلى الديجيتال، وجلبت مشترين جادّين لمشروعي فيرساي 14 و15.",
    "ve.r1": "عملاء محتملون",
    "ve.r2": "نسبة التأهيل",
    "ve.r3": "تكلفة العميل المحتمل",
    "ve.d1": "اختبار صيغ وزوايا متعددة للوصول إلى ما يجلب المشترين الجادّين.",
    "ve.d2": "بيع 13 وحدة رغم أن فريق المبيعات كان يواجه صعوبة في الإغلاق.",

    "co.meta": "الخليج · TikTok و Snapchat",
    "co.h": "أصلحت التتبّع ودرّبت فريق مبيعات واتساب وفتحت جمهورين جديدين لمعهد إنجليزي عريق.",
    "co.r1": "تحويلات TikTok",
    "co.r2": "متوسط تكلفة التحويل",
    "co.r3": "إيرادات أول شهر طبيعي",
    "co.d1": "إطار مكالمات للافتتاح والتعامل مع الاعتراضات والإغلاق.",
    "co.d2": "زوايا جديدة: التطور المهني للشباب، ودخل إضافي لربّات البيوت.",
    "co.d3": "أفضل حملة: 3,215 تحويلًا بتكلفة 1.47 ريال للتحويل.",

    "bm.meta": "الخليج · Google Search",
    "bm.h": "أعدت هيكلة واحدة من أغلى فئات البحث في الخليج، بحيث تُحسَّن كل خدمة على حدة.",
    "bm.r1": "حجوزات مؤكدة في الذروة",
    "bm.perday": "/يوم",
    "bm.r2": "نسبة النقر في البحث",
    "bm.r3": "نقرات خلال 30 يومًا",
    "bm.d1": "إصلاح أحداث الحجز والنماذج حتى يحصل Google على إشارة نظيفة.",
    "bm.d2": "مجموعة إعلانية لكل خدمة مع قوائم كلمات سلبية متدرّجة.",
    "bm.d3": "مسار احتفاظ عبر واتساب على قاعدة العملاء لزيادة الحجوزات المتكررة.",

    "jo.h": "الركيزة الرقمية لحملة 360° تخدم أكثر من 600 فرع، شاملة إطلاق Jotun Etirna و Gotha Shield.",
    "jo.s1": "جنيه مبيعات عبر الموزعين",
    "jo.s2": "محادثة استشارة ألوان",
    "jo.s3": "تفاعل على أفضل الحملات",

    "svc.title": "كيف أساعدك",
    "svc.sub": "ابدأ بالتشخيص، أو سلّمني محرّك الاكتساب بالكامل.",
    "svc.1.t": "تشخيص الاكتساب المدفوع",
    "svc.1.d": "مراجعة عميقة لحساباتك والتتبّع والقمع، توضّح بالضبط أين يتعثّر الأداء.",
    "svc.2.t": "إدارة الحملات",
    "svc.2.d": "إدارة مباشرة على Meta و TikTok و Snapchat و Google، محسّنة على الأحداث التي تجلب المال.",
    "svc.3.t": "القياس والتتبّع",
    "svc.3.d": "إعداد AppsFlyer و SKAN و GA4 و Mixpanel و GTM حتى تتحسن كل منصة على إشارة نظيفة.",
    "svc.4.t": "نظام اختبار الإعلانات",
    "svc.4.d": "فرضيات وزوايا ونسخ بجدول واضح، لاكتشاف الرابح وتوسيعه قبل أن يُستهلك الإعلان.",
    "svc.5.t": "خطة التوسّع",
    "svc.5.d": "زيادة الميزانية مرتبطة بالأدلة وبالطريقة التي يكسب بها تطبيقك أو متجرك المال.",

    "proc.title": "المنهجية",
    "proc.sub": "أربعة مبادئ وراء كل حساب أعمل عليه.",
    "proc.1.t": "نتائج البزنس",
    "proc.1.d": "تكلفة المستخدم الذي يدفع والعائد أهم من الاحتفال بالتنزيلات.",
    "proc.2.t": "وضوح القياس",
    "proc.2.d": "أرقام واضحة بتعريفات واضحة هي أساس كل قرار.",
    "proc.3.t": "اختبارات منظّمة",
    "proc.3.d": "لكل اختبار فرضية ومقياس وقرار.",
    "proc.4.t": "توسّع مسؤول",
    "proc.4.d": "الإنفاق يزيد مع الأدلة ومع اقتصاديات وحدتك.",
    "proc.quote": "«تكلفة تنزيل أقل تبدو جميلة في لوحة التحكم. راجع تكلفة المستخدم الذي يدفع قبل أن تعتبرها مكسبًا.»",

    "about.title": "أهلًا، أنا فارس",
    "about.p1": "أنا مسوّق أداء متخصص في تطبيقات الموبايل. أساعد المؤسسين على ربط الاكتساب المدفوع بنتائج بزنس حقيقية من خلال تحسين الحملات ووضوح القياس واختبار منظّم للإعلانات.",
    "about.p2": "أدرت أكثر من 5 ملايين دولار إنفاقًا إعلانيًا لتطبيقات ومتاجر إلكترونية وعقارات وتعليم وشركات خدمات في مصر والخليج، وأعمل مع عملاء حول العالم بالعربية والإنجليزية.",
    "about.l1": "أبدأ بإصلاح التتبّع، لأن أي ميزانية لا تنجح بدون إشارة نظيفة.",
    "about.l2": "أنظر لما بعد الإعلان: صفحات الهبوط ومسارات واتساب ومتابعة المبيعات.",
    "about.l3": "أقدّم التقارير بلغة واضحة، ومع سياق لكل رقم.",

    "ct.title": "لنكتشف أين التعثّر",
    "ct.lede": "تدير إعلانات مدفوعة لتطبيقك أو متجرك؟ أخبرني أين أنت الآن، وسأرد عليك بأول مكان سأبحث فيه.",
    "ct.wa.t": "الأسرع: واتساب",
    "ct.wa.d": "راسلني مباشرة وأخبرني عن تطبيقك أو متجرك.",
    "ct.li": "تواصل على LinkedIn",

    "f.title": "أو أرسل بياناتك",
    "f.name": "اسمك",
    "f.email": "البريد الإلكتروني",
    "f.phone": "رقم واتساب",
    "f.site": "رابط التطبيق أو الموقع",
    "f.type": "نوع البزنس",
    "f.type.app": "تطبيق موبايل",
    "f.type.ecom": "تجارة إلكترونية",
    "f.type.lead": "عملاء محتملون / خدمات",
    "f.type.other": "أخرى",
    "f.spend": "الإنفاق الإعلاني الشهري",
    "f.spend.0": "لم أبدأ الإعلانات بعد",
    "f.msg": "ما المشكلة الأساسية الآن؟",
    "f.send": "أرسل",

    "work.more": "اعرض 4 دراسات حالة أخرى",
    "jo.meta": "مصر · Meta و TikTok و YouTube و Google",
    "jo.d1": "حملات براند مستمرة بإبداع مخصص لكل منصة: قصص على Meta، ومحتوى قصير على TikTok، وإعلانات قبل الفيديو على YouTube.",
    "jo.d2": "مراحل تشويق وإطلاق واستمرار لمنتجي Jotun Etirna (داخلي) و Gotha Shield (خارجي).",
    "jo.d3": "حملة رسائل ربطت المشترين بخدمة استشارة الألوان من Jotun.",
    "jo.d4": "إنفاق إعلاني يتجاوز 10 ملايين جنيه عبر القنوات، بدون بيع إلكتروني مباشر: البيع تم في أكثر من 600 فرع.",
    "next.t": "ماذا يحدث بعد ذلك",
    "next.1": "أرد خلال ساعات قليلة، ودائمًا خلال 24 ساعة.",
    "next.2": "نراجع أرقامك والقمع معًا.",
    "next.3": "تحصل على رأيي في مكان تعثّر الأداء وما سأصلحه أولًا.",
    "ct.qualify": "أعمل بأفضل شكل مع البراندات التي تنفق 5 آلاف دولار أو أكثر شهريًا على الإعلانات.",
    "f.note": "أرد خلال ساعات قليلة، ودائمًا خلال 24 ساعة.",
    "web.hint": "اسحب أي مهارة، واضغط على مجموعة لتظهر مهاراتها.",
    "svc.6.t": "وكلاء ذكاء اصطناعي وأتمتة التسويق",
    "svc.6.d": "مسارات عمل على n8n و Make، و Claude مع MCP، ووكلاء ذكاء اصطناعي يرفعون عن فريقك التقارير ومتابعة العملاء والبحث.",
    "about.p3": "أبني أيضًا الأنظمة حول الإعلانات: وكلاء ذكاء اصطناعي وأتمتة على n8n و Make و Claude (MCP) تتولى التقارير وتوزيع العملاء ومتابعات واتساب والبحث.",
    "mbar.form": "أرسل بياناتك",
    "foot.tag": "التنزيلات مجرد بداية. النمو المربح هو الهدف."
  };

  var MSG = {
    en: {
      wa: {
        header: "Hi Faris, I found your website and want to talk about my ads.",
        hero: "Hi Faris, I'm running paid ads and I'd like your read on where performance is stuck.",
        work: "Hi Faris, I saw your case studies and I want results like these for my app / store.",
        contact: "Hi Faris, here's my situation: ",
        fab: "Hi Faris, quick question about my paid acquisition.",
        sticky: "Hi Faris, I'm on your website and want to talk about my ads."
      },
      sending: "Sending…",
      ok: "Thanks! Your details were sent. I'll get back to you soon.",
      err: "The form couldn’t be sent right now. Your details are still here — send them to me on WhatsApp in one tap:",
      errBtn: "Send these details on WhatsApp",
      lead: ["New inquiry from the website", "Name", "Email", "WhatsApp", "Link", "Business type", "Monthly ad spend", "Main problem"],
      invalid: "Please fill in your name, a valid email and the main problem.",
      title: "Faris Sallam · Performance Marketer for Mobile Apps"
    },
    ar: {
      wa: {
        header: "أهلًا فارس، وصلت لموقعك وحابب أتكلم معك عن إعلاناتي.",
        hero: "أهلًا فارس، عندي إعلانات مدفوعة شغالة وحابب أعرف رأيك أين يتعثّر الأداء.",
        work: "أهلًا فارس، شفت دراسات الحالة وأريد نتائج مثلها لتطبيقي / متجري.",
        contact: "أهلًا فارس، هذا وضعي باختصار: ",
        fab: "أهلًا فارس، عندي سؤال سريع عن إعلاناتي المدفوعة.",
        sticky: "أهلًا فارس، أنا على موقعك وحابب أتكلم معك عن إعلاناتي."
      },
      sending: "جارٍ الإرسال…",
      ok: "شكرًا! وصلتني بياناتك وسأتواصل معك قريبًا.",
      err: "تعذّر إرسال النموذج الآن. بياناتك ما زالت هنا، أرسلها لي على واتساب بضغطة واحدة:",
      errBtn: "أرسل هذه البيانات على واتساب",
      lead: ["استفسار جديد من الموقع", "الاسم", "البريد الإلكتروني", "واتساب", "الرابط", "نوع البزنس", "الإنفاق الإعلاني الشهري", "المشكلة الأساسية"],
      invalid: "من فضلك اكتب اسمك وبريدًا صحيحًا والمشكلة الأساسية.",
      title: "فارس سلّام · مسوّق أداء لتطبيقات الموبايل"
    }
  };

  var nodes = document.querySelectorAll("[data-i18n]");
  var EN = {};
  nodes.forEach(function (el) { EN[el.getAttribute("data-i18n")] = el.textContent; });

  var lang = "en";
  var saved = null;
  try { saved = localStorage.getItem("fs-lang"); } catch (e) {}
  lang = saved || ((navigator.language || "").slice(0, 2) === "ar" ? "ar" : "en");
  if (/[?&]lang=ar/.test(location.search)) lang = "ar";
  if (/[?&]lang=en/.test(location.search)) lang = "en";

  // Analytics: events go to GTM's dataLayer (GTM-57KBQXFK)
  window.dataLayer = window.dataLayer || [];
  function track(event, params) {
    var o = { event: event, page_language: lang };
    for (var k in params) o[k] = params[k];
    window.dataLayer.push(o);
  }

  // Each WhatsApp button pre-fills its own message, so the chat shows where the lead came from
  function setWhatsApp() {
    document.querySelectorAll(".wa-link").forEach(function (a) {
      var src = a.getAttribute("data-wa") || "fab";
      a.href = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(MSG[lang].wa[src] || MSG[lang].wa.fab);
      a.target = "_blank"; a.rel = "noopener";
    });
  }
  document.querySelectorAll(".wa-link").forEach(function (a) {
    a.addEventListener("click", function () { track("whatsapp_click", { wa_location: a.getAttribute("data-wa") || "fab" }); });
  });

  function apply(next) {
    lang = next;
    var dict = lang === "ar" ? AR : EN;
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    nodes.forEach(function (el) {
      var v = dict[el.getAttribute("data-i18n")];
      if (v != null) el.textContent = v;
    });
    document.title = MSG[lang].title;
    document.getElementById("langToggle").textContent = lang === "ar" ? "English" : "عربي";
    setWhatsApp();
    try { localStorage.setItem("fs-lang", lang); } catch (e) {}
  }

  document.getElementById("langToggle").addEventListener("click", function () {
    apply(lang === "ar" ? "en" : "ar");
    track("language_switch", {});
  });
  apply(lang);

  // Case study filters
  var chips = document.querySelectorAll(".chip");
  var cases = document.querySelectorAll(".case");
  var caseGrid = document.querySelector(".cases");
  var moreBtn = document.getElementById("showMore");
  var moreWrap = moreBtn.parentNode;
  caseGrid.classList.add("is-collapsed");
  moreBtn.addEventListener("click", function () {
    caseGrid.classList.remove("is-collapsed");
    moreWrap.hidden = true;
    moreBtn.setAttribute("aria-expanded", "true");
    track("case_studies_show_more", {});
  });
  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      var f = chip.getAttribute("data-filter");
      chips.forEach(function (c) {
        var on = c === chip;
        c.classList.toggle("is-active", on);
        c.setAttribute("aria-selected", on ? "true" : "false");
      });
      cases.forEach(function (card) {
        card.hidden = !(f === "all" || card.getAttribute("data-cat") === f);
      });
      // a filtered view shows every match; "All" goes back to the short list unless already expanded
      if (f !== "all") { caseGrid.classList.remove("is-collapsed"); moreWrap.hidden = true; }
      else if (moreBtn.getAttribute("aria-expanded") !== "true") { caseGrid.classList.add("is-collapsed"); moreWrap.hidden = false; }
      track("case_filter", { filter: f });
    });
  });

  document.querySelectorAll("details.more").forEach(function (d) {
    d.addEventListener("toggle", function () {
      if (!d.open) return;
      var card = d.closest(".case, .jotun");
      var name = card && card.querySelector(".case-name");
      track("case_study_expand", { case_name: name ? name.textContent.trim() : "" });
    });
  });

  var scrolled75 = false;
  window.addEventListener("scroll", function () {
    if (scrolled75) return;
    var max = document.documentElement.scrollHeight - innerHeight;
    if (max > 0 && scrollY / max >= 0.75) { scrolled75 = true; track("scroll_75", {}); }
  }, { passive: true });

  // Mobile sticky bar: visible after the hero buttons leave the screen, hidden over the contact section
  var mbar = document.getElementById("mbar");
  if (mbar && "IntersectionObserver" in window) {
    var heroOut = false, contactIn = false;
    var syncBar = function () {
      var on = heroOut && !contactIn;
      mbar.classList.toggle("is-on", on);
      mbar.setAttribute("aria-hidden", on ? "false" : "true");
      mbar.querySelectorAll("a").forEach(function (a) { a.tabIndex = on ? 0 : -1; });
    };
    new IntersectionObserver(function (es) { heroOut = !es[0].isIntersecting && es[0].boundingClientRect.top < 0; syncBar(); })
      .observe(document.querySelector(".hero-ctas"));
    new IntersectionObserver(function (es) { contactIn = es[0].isIntersecting; syncBar(); }, { rootMargin: "0px 0px -30% 0px" })
      .observe(document.getElementById("contact"));
  }

  // Reveal on scroll
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll(".section .card, .stats .card").forEach(function (el) {
      el.classList.add("reveal"); io.observe(el);
    });
  }

  // Lead form → FormSubmit
  var form = document.getElementById("leadForm");
  var status = document.getElementById("formStatus");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    status.className = "form-status"; status.textContent = "";
    var name = form.elements.name, email = form.elements.email, msg = form.elements.message;
    var bad = [];
    if (!name.value.trim()) bad.push(name);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) bad.push(email);
    if (!msg.value.trim()) bad.push(msg);
    [name, email, msg].forEach(function (f) { f.classList.toggle("invalid", bad.indexOf(f) > -1); });
    if (bad.length) { status.className = "form-status err"; status.textContent = MSG[lang].invalid; bad[0].focus(); return; }
    if (form.elements.botcheck.checked) return;

    var btn = form.querySelector("button[type=submit]");
    var label = btn.textContent;
    btn.disabled = true; btn.textContent = MSG[lang].sending;

    var data = {
      name: name.value.trim(),
      email: email.value.trim(),
      whatsapp: form.elements.whatsapp.value.trim(),
      link: form.elements.link.value.trim(),
      business_type: form.elements.business_type.value,
      monthly_spend: form.elements.monthly_spend.value,
      message: msg.value.trim(),
      language: lang,
      access_key: WEB3FORMS_KEY,
      subject: "New lead from farissallam website: " + name.value.trim(),
      from_name: "Faris Sallam website",
      replyto: email.value.trim()
    };

    // If the form service fails, hand the same details to WhatsApp so the lead isn't lost.
    function showFallback() {
      var L = MSG[lang].lead;
      var lines = [L[0], "", L[1] + ": " + data.name, L[2] + ": " + data.email];
      if (data.whatsapp) lines.push(L[3] + ": " + data.whatsapp);
      if (data.link) lines.push(L[4] + ": " + data.link);
      lines.push(L[5] + ": " + data.business_type, L[6] + ": " + data.monthly_spend, "", L[7] + ":", data.message);
      var text = lines.join("\n");
      track("form_error", {});
      status.className = "form-status err";
      status.textContent = MSG[lang].err + " ";
      var a = document.createElement("a");
      a.className = "btn btn-primary btn-sm fallback-btn";
      a.href = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(text);
      a.target = "_blank"; a.rel = "noopener";
      a.textContent = MSG[lang].errBtn;
      a.addEventListener("click", function () { track("whatsapp_click", { wa_location: "form_fallback" }); });
      status.appendChild(a);
    }

    var ctrl = "AbortController" in window ? new AbortController() : null;
    var timer = ctrl && setTimeout(function () { ctrl.abort(); }, 15000);

    fetch(FORM_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify(data),
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (res) {
        if (res.ok && String(res.j.success) !== "false") {
          status.className = "form-status ok"; status.textContent = MSG[lang].ok; form.reset();
          track("form_submit", { business_type: data.business_type, monthly_spend: data.monthly_spend });
        } else { throw new Error(res.j && res.j.message); }
      })
      .catch(showFallback)
      .then(function () { clearTimeout(timer); btn.disabled = false; btn.textContent = label; });
  });

  document.getElementById("year").textContent = new Date().getFullYear();
})();
