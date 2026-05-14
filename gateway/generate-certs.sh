#!/bin/sh
if [ ! -f /etc/nginx/certs/cert.pem ]; then
  mkdir -p /etc/nginx/certs
  openssl req -x509 -nodes -days 3650 -newkey rsa:2048 \
    -keyout /etc/nginx/certs/key.pem \
    -out /etc/nginx/certs/cert.pem \
    -subj "/C=PH/ST=LaUnion/L=SanJuan/O=AlertaNet/CN=alertanet.local" \
    -addext "subjectAltName=IP:${HOST_IP:-127.0.0.1},DNS:localhost"
  echo "Certs generated."
else
  echo "Certs already exist."
fi
nginx -g 'daemon off;'
