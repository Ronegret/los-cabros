FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY server server
COPY shared shared
COPY client client
ENV PORT=3000 SAVES_DIR=/datos
RUN mkdir /datos && chown node /datos
USER node
VOLUME /datos
EXPOSE 3000
CMD ["node", "server/index.js"]
