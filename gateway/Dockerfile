FROM nginx:alpine
RUN apk add --no-cache openssl
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY generate-certs.sh /generate-certs.sh
RUN chmod +x /generate-certs.sh
EXPOSE 80 443
ENTRYPOINT ["/generate-certs.sh"]
