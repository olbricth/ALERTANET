#!/bin/sh
# Use relative URLs so the app works from any IP/hostname
cat > /usr/share/nginx/html/config.json <<EOF
{
  "API_URL": "",
  "DJANGO_URL": "/django"
}
EOF

echo "Generated config.json with relative API_URL"

# Start nginx
nginx -g 'daemon off;'
