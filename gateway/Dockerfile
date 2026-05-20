FROM node:20-alpine
WORKDIR /app
COPY gateway/package.json ./
RUN npm install
COPY shared/proto ./shared/proto
COPY gateway/tsconfig.json ./
COPY gateway/src ./src
RUN npm run build
EXPOSE 4000
CMD ["node", "dist/index.js"]
