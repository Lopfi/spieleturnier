FROM node:24-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:24-slim
WORKDIR /app
COPY --from=build /app/build ./build
COPY package.json ./
ENV DATABASE_PATH=/data/turnier.db PORT=3000 BODY_SIZE_LIMIT=4M
VOLUME /data
EXPOSE 3000
CMD ["node", "--disable-warning=ExperimentalWarning", "build"]
