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
