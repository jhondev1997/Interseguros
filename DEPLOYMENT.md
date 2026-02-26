# DEPLOYMENT.md - Guía de Despliegue en Producción

## 📋 Tabla de Contenidos

- [Pre-Despliegue](#pre-despliegue)
- [Despliegue Local](#despliegue-local)
- [Despliegue Docker](#despliegue-docker)
- [Despliegue en Cloud](#despliegue-en-cloud)
- [Configuración de Producción](#configuración-de-producción)
- [Monitoreo y Mantenimiento](#monitoreo-y-mantenimiento)
- [Rollback](#rollback)
- [Checklist](#checklist)

---

## Pre-Despliegue

### Validaciones Críticas

```bash
# 1. Verificar variables de entorno
echo "JWT_SECRET debe tener mínimo 32 caracteres"
echo "Longitud actual: ${#JWT_SECRET}"

# 2. Validar credenciales
export JWT_SECRET="your-256-bit-secret-key-here" # CAMBIAR
export ENVIRONMENT=production
export LOG_LEVEL=info

# 3. Pruebas unitarias
cd matrix-rotation-api-go && go test ./... -v
cd ../matrix-stats-api-nodejs && npm test

# 4. Build Docker
docker-compose build --no-cache

# 5. Health checks manuales
curl http://localhost:8080/health
curl http://localhost:3001/health
```

### Requisitos Previos

- [ ] Docker >= 20.10
- [ ] Docker Compose >= 2.0
- [ ] Variables de entorno configuradas
- [ ] Certificados HTTPS (si aplica)
- [ ] Backup de base de datos (si aplica)
- [ ] Plan de rollback documentado
- [ ] Monitoreo setup
- [ ] Alertas configuradas

---

## Despliegue Local

### 1. Instalación Inicial

```bash
# Clonar repositorio
git clone <repo-url> Interseguros
cd Interseguros

# Crear archivo .env
cp shared-infrastructure/.env.example shared-infrastructure/.env

# Editar variables (IMPORTANTE)
nano shared-infrastructure/.env
```

### 2. Variables Críticas a Configurar

```env
# Cambiar obligatoriamente:
JWT_SECRET=your-actual-256-bit-secret-key-here
ENVIRONMENT=production
LOG_LEVEL=info

# Considerar cambiar:
CORS_ORIGIN=https://yourdomain.com
NODE_API_URL=http://matrix-stats-api:3001
```

### 3. Levantar Servicios

```bash
cd shared-infrastructure

# Levantamiento completo
docker-compose up -d

# Verificar servicios
docker-compose ps

# Ver logs (primeros 100 líneas)
docker-compose logs -n 100

# Watch en tiempo real
docker-compose logs -f
```

### 4. Validaciones Post-Despliegue

```bash
# Health check API Go
curl -v http://localhost:8080/health

# Health check API Node.js
curl -v http://localhost:3001/health

# Generar token
curl http://localhost:8080/api/v1/auth/token

# Prueba de funcionamiento
TOKEN=$(curl -s http://localhost:8080/api/v1/auth/token | jq -r '.token')
curl -X POST http://localhost:8080/api/v1/matrices/qr \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"matrix": [[1,2],[3,4]]}'
```

---

## Despliegue Docker

### 1. Build de Imágenes

```bash
# Build individual
docker build -t interseguros/matrix-rotation-api:1.0.0 matrix-rotation-api-go/
docker build -t interseguros/matrix-stats-api:1.0.0 matrix-stats-api-nodejs/

# Push a registry (privado o público)
docker login [your-registry]
docker push interseguros/matrix-rotation-api:1.0.0
docker push interseguros/matrix-stats-api:1.0.0

# Verificar imágenes
docker images | grep interseguros
```

### 2. Run con Docker Compose

```bash
# Producción - sin rebuild
docker-compose -f shared-infrastructure/docker-compose.yml up -d

# Con rebuild
docker-compose -f shared-infrastructure/docker-compose.yml up -d --build

# Verificar servicios
docker-compose ps
docker-compose logs
```

### 3. Comandos Útiles

```bash
# Parar servicios
docker-compose stop

# Parar y eliminar
docker-compose down

# Eliminar volúmenes (CUIDADO)
docker-compose down -v

# Reiniciar un servicio
docker-compose restart matrix-rotation-api
docker-compose restart matrix-stats-api

# Ver logs de un servicio específico
docker-compose logs matrix-rotation-api
docker-compose logs matrix-stats-api

# Ejecutar comando en contenedor
docker-compose exec matrix-rotation-api go test ./...
docker-compose exec matrix-stats-api npm test
```

---

## Despliegue en Cloud

### AWS - Elastic Container Service (ECS)

#### 1. Crear Task Definitions

```bash
# Para API Go
aws ecs register-task-definition \
  --family matrix-rotation-api \
  --container-definitions '[
    {
      "name": "matrix-rotation-api",
      "image": "interseguros/matrix-rotation-api:1.0.0",
      "portMappings": [{"containerPort": 8080}],
      "environment": [
        {"name": "ENVIRONMENT", "value": "production"},
        {"name": "LOG_LEVEL", "value": "info"}
      ],
      "logConfiguration": {
        "logDriver": "awslogs",
        "options": {
          "awslogs-group": "/ecs/matrix-rotation-api",
          "awslogs-region": "us-east-1",
          "awslogs-stream-prefix": "ecs"
        }
      },
      "secrets": [
        {"name": "JWT_SECRET", "valueFrom": "arn:aws:secretsmanager:..."}
      ]
    }
  ]'

# Para API Node.js
aws ecs register-task-definition \
  --family matrix-stats-api \
  --container-definitions '[
    {
      "name": "matrix-stats-api",
      "image": "interseguros/matrix-stats-api:1.0.0",
      "portMappings": [{"containerPort": 3001}],
      ...
    }
  ]'
```

#### 2. Crear Servicios

```bash
# API Go
aws ecs create-service \
  --cluster production \
  --service-name matrix-rotation-api \
  --task-definition matrix-rotation-api:1 \
  --desired-count 2 \
  --load-balancers targetGroupArn=arn:...,containerName=matrix-rotation-api,containerPort=8080

# API Node.js
aws ecs create-service \
  --cluster production \
  --service-name matrix-stats-api \
  --task-definition matrix-stats-api:1 \
  --desired-count 2 \
  --load-balancers targetGroupArn=arn:...,containerName=matrix-stats-api,containerPort=3001
```

### Google Cloud - Cloud Run

```bash
# Build y push a gcr.io
gcloud builds submit \
  --tag gcr.io/PROJECT_ID/matrix-rotation-api matrix-rotation-api-go/

gcloud builds submit \
  --tag gcr.io/PROJECT_ID/matrix-stats-api matrix-stats-api-nodejs/

# Deploy API Go
gcloud run deploy matrix-rotation-api \
  --image gcr.io/PROJECT_ID/matrix-rotation-api:latest \
  --platform managed \
  --region us-central1 \
  --set-env-vars=JWT_SECRET=...,ENVIRONMENT=production \
  --memory 512Mi \
  --cpu 1

# Deploy API Node.js
gcloud run deploy matrix-stats-api \
  --image gcr.io/PROJECT_ID/matrix-stats-api:latest \
  --platform managed \
  --region us-central1 \
  --set-env-vars=JWT_SECRET=... \
  --memory 512Mi \
  --cpu 1
```

### Azure - Container Instances / App Service

```bash
# Crear ACR (Azure Container Registry)
az acr create --resource-group myRG --name myRegistry --sku Basic

# Build y push
az acr build --registry myRegistry --image matrix-rotation-api:1.0.0 matrix-rotation-api-go/
az acr build --registry myRegistry --image matrix-stats-api:1.0.0 matrix-stats-api-nodejs/

# Deploy a Container Instances
az container create \
  --resource-group myRG \
  --name matrix-rotation-api \
  --image myRegistry.azurecr.io/matrix-rotation-api:1.0.0 \
  --registry-login-server myRegistry.azurecr.io \
  --registry-username <USERNAME> \
  --registry-password <PASSWORD> \
  --cpu 1 --memory 1
```

---

## Configuración de Producción

### 1. JWT Secret - CRÍTICO

```bash
# Generar secret seguro (32+ caracteres)
openssl rand -base64 32

# Resultado ejemplo:
# xK9mP2jLq8wRsTuVwXyZaBcDeFgHiJkL/MnOpQrStUv=

# Configurar
export JWT_SECRET="xK9mP2jLq8wRsTuVwXyZaBcDeFgHiJkL/MnOpQrStUv="
```

### 2. HTTPS / TLS

```bash
# Generar certificado (self-signed, solo para testing)
openssl req -x509 -newkey rsa:4096 -nodes -out cert.pem -keyout key.pem -days 365

# Con Let's Encrypt (producción)
certbot certonly --standalone -d yourdomain.com

# Configurar en reverse proxy (Nginx)
```

### 3. Nginx - Reverse Proxy

```nginx
upstream matrix_rotation_api {
  server matrix-rotation-api:8080;
}

upstream matrix_stats_api {
  server matrix-stats-api:3001;
}

server {
  listen 443 ssl http2;
  server_name api.yourdomain.com;

  ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
  ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;

  # Matrix Rotation API
  location /api/v1/matrices/qr {
    proxy_pass http://matrix_rotation_api;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }

  # Matrix Statistics API
  location /stats {
    proxy_pass http://matrix_stats_api;
  }
}
```

### 4. Logging to ELK Stack

```yaml
# docker-compose.yml adicional
elasticsearch:
  image: docker.elastic.co/elasticsearch/elasticsearch:8.0.0
  environment:
    - discovery.type=single-node
  ports:
    - "9200:9200"

kibana:
  image: docker.elastic.co/kibana/kibana:8.0.0
  ports:
    - "5601:5601"

logstash:
  image: docker.elastic.co/logstash/logstash:8.0.0
  volumes:
    - ./logstash.conf:/usr/share/logstash/pipeline/logstash.conf
```

---

## Monitoreo y Mantenimiento

### 1. Métricas Básicas

```bash
# Ver uso de recursos
docker stats

# Ver logs
docker-compose logs --tail=50 -f

# Ping de endpoints
watch -n 5 'curl -s http://localhost:8080/health | jq'
```

### 2. Alertas (Prometheus + AlertManager)

```yaml
global:
  scrape_interval: 15s

scrape_configs:
  - job_name: 'matrix-apis'
    static_configs:
      - targets: ['localhost:8080', 'localhost:3001']
```

### 3. Backup

```bash
# Backup de configuración
tar -czf backup-config-$(date +%Y%m%d).tar.gz shared-infrastructure/

# Backup de logs
tar -czf backup-logs-$(date +%Y%m%d).tar.gz logs/

# Almacenar en S3
aws s3 cp backup-config-*.tar.gz s3://backup-bucket/interseguros/
```

---

## Rollback

### Rollback de Versión

```bash
# Ver versiones
docker images | grep interseguros

# Cambiar version en docker-compose.yml
sed -i 's/1.0.0/0.9.0/g' docker-compose.yml

# Redeploy
docker-compose up -d --force-recreate

# Verificar
docker-compose ps
```

### Rollback con Git

```bash
# Ver commits
git log --oneline

# Revert último cambio
git revert HEAD

# Redeploy desde nuevo commit
docker-compose down
docker-compose up -d --build
```

---

## Checklist Pre-Producción

### Seguridad
- [ ] JWT_SECRET cambiado y fuerte (32+ caracteres)
- [ ] HTTPS/TLS configurado
- [ ] CORS restringido a dominios permitidos
- [ ] Rate limiting activo
- [ ] Headers de seguridad configurados
- [ ] Contraseñas/secrets no en código
- [ ] Validación de entrada implementada

### Performance
- [ ] Pruebas de carga realizadas
- [ ] Timeouts configurados
- [ ] Connection pooling activo
- [ ] Caching implementado (si aplica)
- [ ] Índices de BD optimizados (si aplica)

### Logging & Monitoring
- [ ] Logs centralizados configurados
- [ ] Alertas setup en casos críticos
- [ ] Dashboards creados
- [ ] Health checks activos
- [ ] Métricas siendo colectadas

### Backup & Disaster Recovery
- [ ] Backup plan documentado
- [ ] Snapshots/backups verificados
- [ ] Rollback procedure documentado
- [ ] RTO/RPO definidos
- [ ] Disaster recovery testeado

### Documentación
- [ ] Runbooks creados
- [ ] Procedures de operación documentadas
- [ ] Troubleshooting guide disponible
- [ ] Contactos de escalación claros

### Testing
- [ ] Unit tests pasando
- [ ] Integration tests pasando
- [ ] Load tests pasando
- [ ] Smoke tests definidos

---

## Comandos Rápidos

```bash
# Levantar
docker-compose up -d

# Parar
docker-compose down

# Logs
docker-compose logs -f

# Status
docker-compose ps

# Test
TOKEN=$(curl -s http://localhost:8080/api/v1/auth/token | jq -r '.token')
curl -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"matrix":[[1,2],[3,4]]}' \
  http://localhost:8080/api/v1/matrices/qr
```

---

**Última actualización**: 25 de febrero de 2026  
**Versión**: 1.0.0
