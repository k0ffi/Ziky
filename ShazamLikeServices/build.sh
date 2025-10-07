#!/bin/bash
docker rm /redis
docker rm /flask_app
docker-compose down --volumes --remove-orphans
docker-compose build
docker-compose up