# ----------------------
# BUILD STAGE
# ----------------------
FROM node:23-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

RUN npx prisma generate --schema=./src/infrastructure/database/prisma/schema.prisma
RUN npm run build


# ----------------------
# PRODUCTION STAGE
# ----------------------
FROM node:23-alpine AS production

WORKDIR /app

COPY package*.json ./
RUN npm install --only=production
RUN npm install ts-node  -g

COPY --from=builder /app/dist ./dist

COPY --from=builder /app/node_modules/@prisma ./node_modules/@prisma
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/node_modules/@prisma/client ./node_modules/@prisma/client

COPY --from=builder /app/src/infrastructure/database/prisma ./prisma

EXPOSE 3000

CMD ["node", "dist/main"]