FROM node:20-alpine
WORKDIR /app
COPY admin-web-ongmat/package*.json ./
RUN npm install --omit=dev
COPY admin-web-ongmat ./
EXPOSE 3000
CMD ["node", "server.js"]
