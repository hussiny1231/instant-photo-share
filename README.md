# Instant Photo Share

منصة لمشاركة صور الألبومات والبحث عن الصور باستخدام السيلفي. يتكون المشروع من واجهة Next.js وخادم FastAPI، مع PostgreSQL لتخزين البيانات وCloudflare R2 للصور.

## التشغيل المحلي

1. انسخ `backend/.env.example` إلى `backend/.env` وأدخل بيانات PostgreSQL وR2.
2. شغّل الخادم:

   ```bash
   cd backend
   python -m venv .venv
   source .venv/bin/activate
   pip install -r requirements.txt
   uvicorn app.main:app --reload
   ```

3. انسخ `frontend/.env.example` إلى `frontend/.env.local` واضبط عنوان API.
4. شغّل الواجهة:

   ```bash
   cd frontend
   npm ci
   npm run dev
   ```

واجهة المصور متاحة على `/admin`. يلزم ضبط `ADMIN_TOKEN` في الخادم وإدخاله عند رفع الصور.

## النشر

- **Render:** أنشئ Web Service جديداً من ملف `render.yaml`، وأدخل متغيرات البيئة المطلوبة من `backend/.env.example`.
- **Vercel:** استورد المستودع، واضبط Root Directory على `frontend`، وأضف `NEXT_PUBLIC_API_URL` بعنوان خدمة Render. ملف `vercel.json` يهيئ Next.js.
- اضبط `CORS_ORIGINS` في Render على نطاق Vercel الفعلي، و`DEFAULT_BASE_URL` على عنوان الواجهة.
- ملفات الشعار والخلفية موجودة في `frontend/public/logo.png` و`frontend/public/intro-bg.jpg` وتُستخدم مباشرة في الواجهة.

## متغيرات البيئة

انظر إلى `backend/.env.example` و`frontend/.env.example`. لا ترفع ملفات `.env` أو المفاتيح السرية إلى GitHub.
