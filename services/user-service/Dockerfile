FROM node:20-alpine
RUN apk add --no-cache python3 make g++
WORKDIR /app
COPY services/user-service/package.json ./
RUN npm install
COPY shared/proto ./shared/proto
COPY services/user-service/tsconfig.json ./
COPY services/user-service/src ./src
RUN npm run build
RUN mkdir -p /app/data
EXPOSE 50051
CMD ["node", "dist/index.js"]
