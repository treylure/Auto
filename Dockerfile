FROM node:22-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY . .
ENV THU_MUC=/du-lieu
RUN mkdir /du-lieu && chown node /du-lieu
USER node
VOLUME /du-lieu
EXPOSE 3000
CMD ["node", "--no-warnings", "server.mjs"]
