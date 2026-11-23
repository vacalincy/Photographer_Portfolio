# Milan — Photography Portfolio

Сайт-портфолио для фотографа Milan.

## Стек

| Часть | Технологии |
|-------|-----------|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS |
| Backend | Node.js, Express, Nodemailer |
| Infra | Docker Compose |

## Структура проекта

```
Milan_Portfolio/
├── client/                  # React-приложение
│   └── src/
│       ├── components/
│       │   ├── sections/    # Hero, About, Portfolio, Services, Contact
│       │   └── ui/          # Navbar, Footer
│       ├── App.tsx
│       └── main.tsx
├── server/                  # Express API
│   └── src/
│       ├── routes/
│       │   └── contact.ts   # POST /api/contact
│       └── index.ts
├── docker-compose.yml
└── package.json             # monorepo root
```

## Старт разработки

### 1. Установка зависимостей

```bash
npm install
npm install --workspace=client
npm install --workspace=server
```

### 2. Настройка окружения

```bash
cp server/.env.example server/.env
# Открой server/.env и заполни SMTP данные
```

### 3. Запуск (оба сервера одновременно)

```bash
npm run dev
```

- Фронтенд: http://localhost:5173
- Бэкенд: http://localhost:3001

## Настройка email (Gmail)

1. Включи **2-Step Verification** в аккаунте Google
2. Создай **App Password**: Google Account → Security → App Passwords
3. Вставь пароль в `SMTP_PASS` в `.env`

## Docker

```bash
docker-compose up --build
```
