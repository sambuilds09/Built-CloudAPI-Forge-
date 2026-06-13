FROM node:24-alpine

WORKDIR /app

ENV PORT=8080

COPY package.json server.mjs index.html styles.css app.js ./

USER node

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/healthz || exit 1

CMD ["node", "server.mjs"]
