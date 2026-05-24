.PHONY: build run stop clean dev logs

# Docker image name
IMAGE_NAME = holistic-alva-embody-her
CONTAINER_NAME = holistic-alva

# Build the Docker image
build:
	docker build -t $(IMAGE_NAME) .

# Run the container on port 8080
run: build
	docker run -d --name $(CONTAINER_NAME) -p 8080:80 $(IMAGE_NAME)
	@echo "Site running at http://localhost:8080"

# Stop and remove the container
stop:
	docker stop $(CONTAINER_NAME) || true
	docker rm $(CONTAINER_NAME) || true

# Clean up - stop container and remove image
clean: stop
	docker rmi $(IMAGE_NAME) || true

# Development mode - run and follow logs
dev: stop run logs

# View container logs
logs:
	docker logs -f $(CONTAINER_NAME)

# Rebuild and restart
restart: stop run

# Open in browser (macOS)
open: run
	@sleep 1
	open http://localhost:8080
