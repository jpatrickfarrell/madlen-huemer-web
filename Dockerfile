FROM nginx:alpine

# Copy static files
COPY index.html /usr/share/nginx/html/
COPY book.html /usr/share/nginx/html/
COPY public/ /usr/share/nginx/html/public/

# Copy custom nginx config
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Expose port 80
EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
