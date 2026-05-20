FROM node:20-alpine
RUN apk add --no-cache python3 make g++
WORKDIR /app
COPY services/item-service/package.json ./
RUN npm install
COPY shared/proto ./shared/proto
COPY services/item-service/tsconfig.json ./
COPY services/item-service/src ./src
RUN npm run build
RUN mkdir -p /app/data
EXPOSE 50052
CMD ["node", "dist/index.js"]
