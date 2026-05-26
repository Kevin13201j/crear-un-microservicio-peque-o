# Tasks API - Node.js, Express, MySQL and Docker

API REST sencilla para gestionar tareas. El proyecto usa Node.js con Express, MySQL como base de datos y Docker Compose para levantar la API y la base de datos juntas.

## 1. Estructura de carpetas

```text
tasks-api/
├── db/
│   └── init.sql
├── src/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   └── tasksController.js
│   ├── routes/
│   │   └── tasksRoutes.js
│   └── server.js
├── .env.example
├── .gitignore
├── Dockerfile
├── docker-compose.yml
├── package.json
└── README.md
```

## 2. Backend

La API expone estos endpoints:

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/` | Check if the API is running |
| POST | `/api/tasks` | Create a task |
| GET | `/api/tasks` | List all tasks |
| GET | `/api/tasks/:id` | Find a task by ID |
| PUT | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |

Task model:

```sql
CREATE TABLE tasks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(100) NOT NULL,
  description TEXT,
  status VARCHAR(20) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## 3. Run locally without Docker

You need Node.js and MySQL installed locally.

1. Install dependencies:

```bash
npm install
```

2. Create your local environment file:

```bash
cp .env.example .env
```

3. Edit `.env` if your local MySQL credentials are different.

4. Create the database and table:

```bash
mysql -u root -p < db/init.sql
```

5. Start the API:

```bash
npm run dev
```

The API will run on:

```text
http://localhost:3000
```

## 4. Run with Docker Compose

Docker Compose starts two services:

- `api`: Node.js and Express application.
- `mysql`: MySQL database.

Run:

```bash
docker compose up --build
```

Test the API:

```bash
curl http://localhost:3000
```

Stop the containers:

```bash
docker compose down
```

Stop and remove the database volume:

```bash
docker compose down -v
```

## 5. Docker commands

Build the API image:

```bash
docker build -t tasks-api .
```

Run only the API image:

```bash
docker run -p 3000:3000 \
  -e PORT=3000 \
  -e DB_HOST=your-mysql-host \
  -e DB_PORT=3306 \
  -e DB_USER=tasks_user \
  -e DB_PASSWORD=tasks_password \
  -e DB_NAME=tasks_db \
  tasks-api
```

## 6. Docker Hub

Login to Docker Hub:

```bash
docker login
```

Build the image:

```bash
docker build -t tasks-api .
```

Tag the image. Replace `your-dockerhub-user` with your Docker Hub username:

```bash
docker tag tasks-api your-dockerhub-user/tasks-api:1.0
docker tag tasks-api your-dockerhub-user/tasks-api:latest
```

Push the image:

```bash
docker push your-dockerhub-user/tasks-api:1.0
docker push your-dockerhub-user/tasks-api:latest
```

## 7. Test with curl or Postman

Create a task:

```bash
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d "{\"title\":\"Study Docker\",\"description\":\"Prepare class demo\",\"status\":\"pending\"}"
```

List tasks:

```bash
curl http://localhost:3000/api/tasks
```

Find task by ID:

```bash
curl http://localhost:3000/api/tasks/1
```

Update task:

```bash
curl -X PUT http://localhost:3000/api/tasks/1 \
  -H "Content-Type: application/json" \
  -d "{\"title\":\"Study Docker Compose\",\"description\":\"Run API and MySQL\",\"status\":\"done\"}"
```

Delete task:

```bash
curl -X DELETE http://localhost:3000/api/tasks/1
```

In Postman, use the same URLs and select `raw` JSON for POST and PUT requests.

## 8. AWS Academy EC2 deployment

### Step 1: Create the EC2 instance

1. Open AWS Academy Learner Lab.
2. Start the lab.
3. Go to AWS Console.
4. Open EC2.
5. Launch an instance with Ubuntu Server.
6. In Security Group, allow:
   - SSH port `22`
   - API port `3000`

### Step 2: Connect to the EC2 instance

Use SSH from your computer:

```bash
ssh -i your-key.pem ubuntu@your-ec2-public-ip
```

### Step 3: Install Docker on EC2

```bash
sudo apt update
sudo apt install -y docker.io docker-compose-plugin
sudo systemctl enable docker
sudo systemctl start docker
sudo usermod -aG docker ubuntu
```

Close the SSH session and connect again so the Docker group permissions apply.

### Step 4: Create a production Docker Compose file on EC2

Create a file named `docker-compose.yml`:

```bash
nano docker-compose.yml
```

Paste this content. Replace `your-dockerhub-user` with your Docker Hub username:

```yaml
services:
  mysql:
    image: mysql:8.0
    container_name: tasks_mysql
    restart: always
    environment:
      MYSQL_ROOT_PASSWORD: root_password
      MYSQL_DATABASE: tasks_db
      MYSQL_USER: tasks_user
      MYSQL_PASSWORD: tasks_password
    volumes:
      - mysql_data:/var/lib/mysql

  api:
    image: your-dockerhub-user/tasks-api:latest
    container_name: tasks_api
    restart: always
    depends_on:
      - mysql
    ports:
      - "3000:3000"
    environment:
      PORT: 3000
      DB_HOST: mysql
      DB_PORT: 3306
      DB_USER: tasks_user
      DB_PASSWORD: tasks_password
      DB_NAME: tasks_db

volumes:
  mysql_data:
```

### Step 5: Create the table on EC2

Start MySQL first:

```bash
docker compose up -d mysql
```

Create the table:

```bash
docker exec -i tasks_mysql mysql -utasks_user -ptasks_password tasks_db <<SQL
CREATE TABLE IF NOT EXISTS tasks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(100) NOT NULL,
  description TEXT,
  status VARCHAR(20) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
SQL
```

### Step 6: Pull and run the API image

Pull the image from Docker Hub:

```bash
docker pull your-dockerhub-user/tasks-api:latest
```

Run all services:

```bash
docker compose up -d
```

Check running containers:

```bash
docker ps
```

View API logs:

```bash
docker logs tasks_api
```

### Step 7: Test the API from your computer

Replace `your-ec2-public-ip` with the public IP of your EC2 instance:

```bash
curl http://your-ec2-public-ip:3000
```

Create a task:

```bash
curl -X POST http://your-ec2-public-ip:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d "{\"title\":\"AWS Academy task\",\"description\":\"API running on EC2\",\"status\":\"pending\"}"
```

List tasks:

```bash
curl http://your-ec2-public-ip:3000/api/tasks
```

## 9. Notes for class explanation

- Express receives HTTP requests.
- Routes define the API endpoints.
- Controllers contain the CRUD logic.
- `mysql2/promise` connects Node.js to MySQL.
- Environment variables keep database settings outside the code.
- Dockerfile creates the API image.
- Docker Compose runs the API and MySQL together.
- Docker Hub stores the API image so EC2 can download it with `docker pull`.
