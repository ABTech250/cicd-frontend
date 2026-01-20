FROM node:24.12.0-slim AS builder

WORKDIR /app

COPY package.json package-lock.json .

RUN npm install

COPY . .

RUN npm run build

FROM nginx:stable-alpine3.23

COPY --from=builder /app/dist/ /usr/share/nginx/html/
