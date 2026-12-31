# Etapa 1: compila el front-end
FROM node:22-alpine AS client
WORKDIR /app/client
# Primero solo los package*.json: Docker reutiliza la instalación si no cambian
COPY client/package*.json ./
RUN npm ci
COPY client/ ./
RUN npm run build

# Etapa 2: imagen final, solo con lo necesario para ejecutar
FROM node:22-alpine
ENV NODE_ENV=production
WORKDIR /app/server
COPY server/package*.json ./
RUN npm ci --omit=dev
COPY server/src ./src
# Express sirve el build desde /app/client/dist
COPY --from=client /app/client/dist /app/client/dist
# Sin privilegios de administrador
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s \
  CMD node -e "fetch('http://127.0.0.1:3000/api/health').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"
CMD ["node", "src/server.js"]
