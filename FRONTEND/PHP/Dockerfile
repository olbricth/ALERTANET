FROM php:8.2-apache
RUN echo "date.timezone = Asia/Manila" > /usr/local/etc/php/conf.d/timezone.ini
COPY report_form.php /var/www/html/index.php
EXPOSE 80
