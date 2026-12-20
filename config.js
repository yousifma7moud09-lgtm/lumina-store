/* ============================================================
   لومينا ستور — الإعدادات
   المكان الوحيد اللي بتعدّل منه. بعد أي تعديل هنا، ارفع الملف
   على الريبو (أو من لوحة التحكم) والتغيير بيظهر في الموقع.
   ============================================================ */
window.LUMINA_CONFIG = {

  /* ---------- Supabase (المنتجات) ----------
     من لوحة Supabase: Project Settings → API
     - SUPABASE_URL: الرابط اللي شكله https://xxxxx.supabase.co
     - SUPABASE_ANON_KEY: المفتاح اللي اسمه anon / public
     لو سيبتهم فاضيين، الموقع ولوحة التحكم بيشتغلوا بالمنتجات
     الافتراضية + مساحة المتصفح (بدون قاعدة بيانات). */
  SUPABASE_URL: "",
  SUPABASE_ANON_KEY: "",

  TABLE: "products",          // اسم جدول المنتجات
  STORAGE_BUCKET: "products", // اسم الـbucket بتاع صور المنتجات

  /* ---------- بيانات المتجر ---------- */
  WHATSAPP: "201000000000",   // رقم واتساب المتجر — بصيغة دولية بدون +
  CURRENCY: "ج.م",
  INSTAGRAM: "https://instagram.com/lumina.store",
  FACEBOOK: "https://facebook.com/lumina.store",
  TIKTOK: "https://tiktok.com/@lumina.store"
};
