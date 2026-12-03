# Wedding Invitation Scrollytelling & CMS (Production K3s Edition)

ระบบการ์ดเชิญงานแต่งงานออนไลน์แบบ Interactive Scrollytelling (Next.js 15 + Tailwind CSS + GSAP ScrollTrigger) พร้อมระบบหลังบ้าน CMS (`/admin`), ฐานข้อมูล SQLite + Drizzle ORM, สร้าง QR Code พร้อมเพย์มาตรฐาน EMVCo ตามธีมสี และพร้อม Deploy บน K3s + Nginx Proxy

## ฟีเจอร์หลัก

- **Interactive Scrollytelling & Mobile/LINE WebView Friendly:** ซองจดหมาย 3D เปิดออก การ์ดพลิก 180° แกลเลอรีพารัลแลกซ์ และประตูเรือนกระจกเปิดรับแผนที่ รองรับ `100dvh` และปุ่มแตะเปิดการ์ดทันทีสำหรับผู้ใหญ่
- **SQLite (WAL Mode) + Drizzle ORM:** เก็บข้อมูลคำอวยพร (`wishes`), ตอบรับเข้าร่วมงาน (`rsvps`), ตั้งค่าข้อมูลงานแต่ง และธีมสีทั้งหมดไว้ใน PVC เดียว (`/app/data`)
- **Admin CMS (`/admin`):**
  - สรุปยอด RSVP แยกฝ่ายเจ้าบ่าว/เจ้าสาว พร้อมปุ่ม **Export CSV** (รองรับภาษาไทยใน Excel)
  - จัดการคำอวยพร (ซ่อน/แสดง/ลบ)
  - แก้ไขชื่อบ่าวสาว วันเวลา กำหนดการ สถานที่ เลขบัญชี/พร้อมเพย์ และอัปโหลดรูปพรีเวดดิ้ง (แปลงเป็น **WebP** อัตโนมัติด้วย `sharp`), รูปแชร์ LINE (OG), และเพลงประกอบ MP3/OGG
  - เปลี่ยน **ธีมสี** จาก 5 Preset หรือเลือกสีเองแบบ Real-time ผ่าน CSS Variables
- **Real PromptPay QR Code:** สร้าง QR มาตรฐาน EMVCo จากเลขพร้อมเพย์จริง สีเข้าชุดกับธีม และดาวน์โหลดเป็นรูปการ์ด PNG ที่สแกนจ่ายได้จริงทุกธนาคาร
- **Security & Observability:** Zod validation, Honeypot, IP-based Rate Limit (รองรับ `X-Real-IP` / `X-Forwarded-For` จาก Nginx Proxy), Signed HttpOnly Admin Cookie, และ `GET /api/health`

## การรันทดสอบในเครื่อง (Local Development)

```bash
cp .env.example .env.local
npm install
npm run dev
```

- หน้าการ์ดเชิญ: `http://localhost:3000`
- หน้าจัดการหลังบ้าน: `http://localhost:3000/admin` (รหัสผ่านตาม `ADMIN_PASSWORD` ใน `.env.local`)

## การนำขึ้น Production บน K3s + Nginx Proxy

1. สร้างไฟล์ Secret จากตัวอย่าง:
   ```bash
   cp k8s/secret.yaml.example k8s/secret.yaml
   # แก้ไข ADMIN_PASSWORD, SESSION_SECRET และ NEXT_PUBLIC_SITE_URL
   ```
2. Build และ Deploy ด้วยสคริปต์ (ใช้ `sudo -v` นำหน้าเพื่อไม่ให้ไฟล์ใน `$HOME` เป็นสิทธิ์ root):
   ```bash
   sudo -v && bash scripts/deploy-k3s.sh v2.0.0
   ```
3. ตั้งค่า Nginx Proxy ตามตัวอย่างใน `k8s/nginx-proxy.conf.example` โดยชี้ไปที่ `wedding-invitation-svc.wedding.svc.cluster.local:80` (อย่าลืม `client_max_body_size 20M;` สำหรับอัปโหลดรูปพรีเวดดิ้ง)
4. ผูก Uptime Kuma เข้ากับ `https://wedding.yourdomain.com/api/health`
