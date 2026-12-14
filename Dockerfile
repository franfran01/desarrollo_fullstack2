# Etapa 1: instala dependencias y compila Angular para producción.
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npx ng build

# Etapa 2: imagen final liviana, sin node_modules. server.js no tiene dependencias:
# sirve la app compilada y la API REST (/api) en el mismo puerto.
FROM node:22-alpine
WORKDIR /app
COPY server.js ./
COPY api ./api
COPY --from=build /app/dist/dado-loco/browser ./dist/dado-loco/browser
ENV PORT=80
EXPOSE 80
CMD ["node", "server.js"]
