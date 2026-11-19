// ملف خارجي لا سكربت مضمَّن: سياسة CSP في الإنتاج تحجب السكربتات المضمَّنة
try {
  var saved = localStorage.getItem("zidni-theme");
  var theme =
    saved === "dark" || saved === "light"
      ? saved
      : matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
} catch {
  // التخزين قد يكون محظورًا، فتبقى السمة الافتراضية
}

// صورة الشعار العريضة هي أول ما يظهر في الرئيسية فقط، فتُطلب مبكرًا هناك دون بقية الصفحات
if (location.pathname === "/") {
  var preload = document.createElement("link");
  preload.rel = "preload";
  preload.as = "image";
  preload.href = "/banner-hero-1024.webp";
  preload.setAttribute("imagesrcset", "/banner-hero-640.webp 640w, /banner-hero-1024.webp 1024w");
  preload.setAttribute("imagesizes", "(max-width: 1100px) 92vw, 1040px");
  preload.setAttribute("fetchpriority", "high");
  document.head.appendChild(preload);
}
