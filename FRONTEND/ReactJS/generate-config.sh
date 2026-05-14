#!/bin/sh
# Generate runtime config.json with the current host IP
cat > /usr/share/nginx/html/config.json <<EOF
{
  "API_URL": "${REACT_APP_API_URL}",
  "DJANGO_URL": "${REACT_APP_DJANGO_URL}"
}
EOF

echo "Generated config.json with API_URL=${REACT_APP_API_URL}"

# Start nginx
nginx -g 'daemon off;'
