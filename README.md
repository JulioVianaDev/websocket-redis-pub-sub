# Socket Adapter Nest - Real-time Chat Application

A scalable real-time chat application built with NestJS, Socket.IO, and Redis adapter, enabling infinite core connections through a pub/sub event architecture.

## Overview

This project implements a distributed WebSocket architecture using Socket.IO with Redis adapter, allowing multiple server instances to communicate seamlessly. When a message is sent from one server instance, it's published to Redis and subscribed by all other instances, ensuring real-time synchronization across all connected clients.

![Chat Application](images/web.png)

*Web interface of the chat application*

![Socket Architecture](images/socket.png)

*Socket.IO with Redis adapter architecture visualization*

## Architecture

### Pub/Sub Event Architecture

The application uses a **Redis Pub/Sub pattern** to enable horizontal scaling:

1. **Multiple Server Instances**: You can run multiple backend instances (cores) that all connect to the same Redis instance
2. **Event Publishing**: When a socket event occurs on one server instance, it publishes the event to Redis
3. **Event Subscription**: All other server instances subscribe to Redis and receive the published events
4. **Client Synchronization**: Each server instance then broadcasts the event to its connected clients

This architecture ensures that:
- Messages sent from any server instance are received by all clients, regardless of which server they're connected to
- The system can scale horizontally by adding more server instances
- All instances stay synchronized through Redis

### How It Works

```
Client A (Server 1) → Redis Pub → All Servers → All Clients
Client B (Server 2) → Redis Pub → All Servers → All Clients
Client C (Server 3) → Redis Pub → All Servers → All Clients
```

The Redis adapter creates two Redis clients:
- **Pub Client**: Publishes events to Redis channels
- **Sub Client**: Subscribes to Redis channels to receive events from other instances

## Prerequisites

- Node.js (v18 or higher)
- Docker and Docker Compose (for Redis and PostgreSQL)
- npm or yarn

## Setup Instructions

### 1. Environment Configuration

Rename the `.env.example` file to `.env` in the root directory:

```bash
cp .env.example .env
```

Edit the `.env` file with your configuration values (database, Redis, JWT secrets, etc.).

### 2. Start Docker Services

Start Redis and PostgreSQL using Docker Compose:

```bash
docker-compose up -d
```

### 3. Terminal Setup

You'll need **3 terminals** to run the complete application:

#### Terminal 1: Types (Root Directory)

```bash
cd /home/tomate/socket-adapter-nest
npm install
npm run dev
```

This compiles and watches the shared TypeScript types used across the project.

#### Terminal 2: Backend

```bash
cd backend
npm install
npm run prisma:generate
npm run prisma:migrate:dev
npm run dev
```

This will:
- Install backend dependencies
- Generate Prisma client
- Run database migrations
- Start the NestJS backend server with hot reload

#### Terminal 3: Frontend

```bash
cd frontend
npm install
npm run dev
```

This will:
- Install frontend dependencies
- Start the Vite development server

## Project Structure

```
socket-adapter-nest/
├── backend/          # NestJS backend with Socket.IO
├── frontend/         # React frontend application
├── types/            # Shared TypeScript types
├── images/           # Documentation images
├── docker-compose.yaml
└── .env.example      # Environment variables template
```

## Key Technologies

- **Backend**: NestJS, Socket.IO, Redis Adapter (`@socket.io/redis-adapter`)
- **Frontend**: React, Vite, Socket.IO Client
- **Database**: PostgreSQL with Prisma ORM
- **Cache/Adapter**: Redis (ioredis)
- **Real-time**: WebSocket with Redis pub/sub

## Features

- Real-time messaging across multiple server instances
- Horizontal scaling support
- User authentication
- Chat rooms and private messaging
- File uploads
- Modern UI with responsive design

## Development

The project uses:
- **TypeScript** for type safety across all packages
- **Hot reload** for both backend and frontend
- **Shared types** to ensure consistency between frontend and backend

## Notes

- Make sure Redis is running before starting the backend
- The backend automatically connects to Redis on startup
- Multiple backend instances can run simultaneously, all connected to the same Redis instance
- Socket events are automatically synchronized across all instances via Redis pub/sub

