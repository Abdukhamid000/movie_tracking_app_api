FROM node:24-slim AS builder

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .
RUN npm run build

RUN npm prune --omit=dev

FROM node:24-slim AS runner
WORKDIR /app

# Copy only runtime files
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package.json ./

EXPOSE 3000
CMD ["npm", "run", "start:prod"]
