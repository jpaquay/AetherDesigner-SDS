# Stage 1: Build the Flutter Web app on the native host platform for speed
FROM --platform=$BUILDPLATFORM ghcr.io/cirruslabs/flutter:3.19.0 AS builder

WORKDIR /app
USER root

COPY pubspec.yaml ./
RUN flutter pub get

COPY . .
RUN flutter build web --release --base-href /a2ui/


# Stage 2: Serve using Nginx targeted for ARM64 (matching Raspberry Pi nodes)
FROM --platform=linux/arm64 nginx:alpine

# Configure nginx to run on port 3000 and write to cache/pid directories as non-root
RUN sed -i 's/listen\(.*\)80;/listen 3000;/g' /etc/nginx/conf.d/default.conf && \
    sed -i 's|/run/nginx.pid|/tmp/nginx.pid|g' /etc/nginx/nginx.conf && \
    chown -R nginx:nginx /usr/share/nginx/html && \
    chown -R nginx:nginx /var/cache/nginx && \
    chown -R nginx:nginx /var/log/nginx && \
    chown -R nginx:nginx /etc/nginx/conf.d

COPY --from=builder --chown=nginx:nginx /app/build/web /usr/share/nginx/html

USER nginx

EXPOSE 3000

CMD ["nginx", "-g", "daemon off;"]
