# syntax=docker/dockerfile:1
FROM python:3.10-alpine
WORKDIR /code
RUN apk add --no-cache gcc musl-dev linux-headers
RUN python -m venv /code/venv
ENV PATH="/code/venv/bin:$PATH"
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
ENV FLASK_APP=app.py
ENV FLASK_RUN_HOST=0.0.0.0

# Copier le code source
COPY . .
EXPOSE 5000

# Lancer Flask depuis le venv
CMD ["flask", "run"]
