FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm install --legacy-peer-deps
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/build /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY generate-config.sh /generate-config.sh
RUN chmod +x /generate-config.sh
EXPOSE 80
ENTRYPOINT ["/generate-config.sh"]
