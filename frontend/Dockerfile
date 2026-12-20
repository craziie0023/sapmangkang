# หน้าบ้าน React + Vite → build แล้วเสิร์ฟด้วย nginx — build context = ./frontend
FROM node:22-alpine AS build
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
# URL ของหลังบ้านถูกฝังตอน build (เว้นว่างไว้เพื่อใช้ relative /api/... ผ่าน Nginx Reverse Proxy)
ARG VITE_API_URL=
ENV VITE_API_URL=$VITE_API_URL
RUN npm run build

FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
