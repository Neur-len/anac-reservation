# Étape 1 : build du frontend
FROM node:18-alpine AS build
WORKDIR /app

# Copier les fichiers package.json et package-lock.json pour installer les dépendances
COPY package*.json ./
RUN npm ci

# Copier tout le projet
COPY . .

# Générer le build React
RUN npm run build

# Étape 2 : image finale avec Nginx
FROM nginx:alpine
WORKDIR /app

# Copier le build React
COPY --from=build /app/build /usr/share/nginx/html

# Copier aussi tous les fichiers sources pour pouvoir les voir dans le conteneur
COPY --from=build /app /app

# Copier la config Nginx
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]



