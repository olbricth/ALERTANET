#!/bin/sh
# Auto-detect current local IP and start the app

IP=$(hostname -I | awk '{print $1}')

if [ -z "$IP" ]; then
  echo "Could not detect IP, falling back to localhost"
  IP="localhost"
fi

echo "Detected IP: $IP"
echo "HOST_IP=$IP" > .env

docker-compose down
docker-compose up -d

echo ""
echo "App is running:"
echo "  Dashboard  -> http://$IP:3000"
echo "  Report Form-> http://$IP:8001"
echo "  API Gateway-> http://$IP:8080"
