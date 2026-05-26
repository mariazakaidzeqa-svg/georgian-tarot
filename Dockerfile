# Node 20 LTS — ჰოსტინგზე ლაივ გაშვება (Render, Fly, Railway, Koyeb …)
FROM node:20-alpine
WORKDIR /app

COPY package.json ./
COPY server.mjs ./
COPY data ./data
COPY public ./public

ENV NODE_ENV=production
ENV PORT=3456
ENV HOST=0.0.0.0

EXPOSE 3456

CMD ["node", "server.mjs"]
