# หลังบ้าน FastAPI + SQLModel (รันด้วย uvicorn) — build context = ./backend
FROM python:3.12-slim

WORKDIR /app

# ติดตั้ง dependency ก่อน (ใช้แคชเลเยอร์)
COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

# คัดลอกทั้งแพ็กเกจ app/ (main, models, database, schemas, security, seed, routers)
COPY app ./app

EXPOSE 8000

# lifespan จะสร้างตาราง + seed ข้อมูลตัวอย่าง + แฮชรหัสผ่านให้อัตโนมัติตอนสตาร์ท
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
