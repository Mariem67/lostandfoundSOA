FROM node:20-alpine
WORKDIR /app
COPY services/activity-service/package.json ./
RUN npm install
COPY shared/proto ./shared/proto
COPY services/activity-service/tsconfig.json ./
COPY services/activity-service/src ./src
RUN npm run build
EXPOSE 50053
CMD ["node", "dist/index.js"]
