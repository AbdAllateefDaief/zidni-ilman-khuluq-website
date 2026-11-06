# موقع سلسلة زدني علمًا وخلقًا

واجهة React (Vite) وخادم Express مع Prisma وSQLite.

## التشغيل

- أول مرة: `npm install` ثم `npm run setup`
- للتطوير: شغّل `شغّل-الموقع.bat` أو `npm run dev`، ثم افتح http://localhost:5173
- للإنتاج: `npm run build` ثم `npm start` (يتطلب `JWT_SECRET` خاصًا من 32 حرفًا على الأقل في `server/.env`)

الإعدادات في `server/.env` وقالبها `server/.env.example`.

## حساب مدير المشرفين

المدير حساب واحد يضيف المشرفين ويعدّلهم ويوقفهم ويحذفهم من `/admin/team`، وكل مشرف يغيّر كلمة مروره من `/admin/account`.

لإنشاء حساب المدير، أو استعادته عند نسيان كلمة المرور، شغّل على جهاز الموقع:

```
npm run admin:owner
```

## النسخ الاحتياطي

ملفات git لا تشمل قاعدة البيانات (`server/prisma/dev.db`) ولا الصور المرفوعة من لوحة الإدارة (`server/uploads`)، فانسخهما دوريًا إلى مكان آمن.
