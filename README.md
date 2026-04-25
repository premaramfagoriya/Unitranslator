# UniTranslater 🌍💬

A modern, real-time language translation and chat application built with Next.js, TypeScript, and Prisma.

## Features

- **Real-time Chat** - Instant messaging with automatic translation
- **Multi-language Support** - 12+ languages including:
  - English, Spanish, French, German, Italian
  - Portuguese, Russian, Japanese, Korean
  - Chinese (Simplified), Hindi, Arabic
  
- **Instant Translation** - Translate any text without leaving the chat
- **User Authentication** - Secure signup and login with Google OAuth support
- **Conversation Management** - Organize chats in multiple conversations
- **Message Delivery & Read Status** - ✓ delivered, ✓✓ read
- **Unread Message Tracking** - See unread badge on conversations
- **Read Receipts** - Know who read your messages and when
- **Translation History** - Keep track of all translations
- **Modern UI** - Beautiful, responsive interface with Tailwind CSS

## ✨ Recent Enhancements

### Chat Features (April 2024)
✅ **Fixed Google User Authentication** - Google users can now sign in and see their chats
✅ **Message Delivery Status** - Track message status: sent → delivered → read
✅ **Read Receipts** - See who read each message and when
✅ **Unread Message Tracking** - Unread badge on conversations, unread count API
✅ **Complete API Endpoints** - 6 fully functional endpoints with examples

**For details, see:**
- 📖 [**DOCUMENTATION_INDEX.md**](DOCUMENTATION_INDEX.md) - Start here for complete overview
- 📋 [WHATS_NEW.md](WHATS_NEW.md) - User-friendly explanation of changes
- 🧪 [TESTING_GUIDE.md](TESTING_GUIDE.md) - How to test new features
- 🛠️ [FRONTEND_IMPLEMENTATION.md](FRONTEND_IMPLEMENTATION.md) - Integration guide for frontend
- 🔌 [API_RESPONSE_EXAMPLES.md](API_RESPONSE_EXAMPLES.md) - API reference with examples

## Tech Stack

- **Frontend**: Next.js 16.2.3, React 19, TypeScript
- **Backend**: Next.js API Routes
- **Database**: MongoDB with Prisma ORM
- **Authentication**: JWT + bcryptjs
- **Styling**: Tailwind CSS 4
- **State Management**: Zustand

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Set up MongoDB:
   - Create a MongoDB cluster at [mongodb.com](https://www.mongodb.com)
   - Get your connection string
   - Update `.env.local` with your MongoDB connection string

3. Set up environment variables:
```bash
# Copy the example and update with your MongoDB URL
cp .env.example .env.local
```

4. Generate Prisma Client:
```bash
npx prisma generate
```

5. Start development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
unitranslater/
├── app/
│   ├── api/              # API routes
│   │   ├── auth/        # Authentication endpoints
│   │   ├── messages/    # Message endpoints
│   │   ├── conversations/ # Conversation endpoints
│   │   └── translate/   # Translation endpoint
│   ├── chat/            # Chat page
│   ├── login/           # Login page
│   ├── signup/          # Signup page
│   ├── translate/       # Translation page
│   ├── components/      # React components
│   ├── layout.tsx       # Root layout
│   └── page.tsx         # Home page
├── lib/
│   ├── auth.ts          # Authentication utilities
│   ├── translation.ts   # Translation utilities
│   └── store.ts         # Zustand stores
├── prisma/
│   └── schema.prisma    # Database schema
└── package.json
```

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Create new account
- `POST /api/auth/login` - User login

### Conversations
- `GET /api/conversations` - Get all conversations
- `POST /api/conversations` - Create new conversation

### Messages
- `GET /api/messages?conversationId=xxx` - Get messages
- `POST /api/messages` - Send message with optional translation

### Translation
- `POST /api/translate` - Translate text

## Environment Variables

Create a `.env.local` file with:

```env
DATABASE_URL="mongodb+srv://username:password@cluster.mongodb.net/unitranslater?retryWrites=true&w=majority"
NEXTAUTH_SECRET="your-secret-key-here-change-in-production"
NEXTAUTH_URL="http://localhost:3000"
TRANSLATION_API_KEY="your-translation-api-key"
```

Replace `username`, `password`, and `cluster` with your MongoDB credentials.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is licensed under the MIT License.

---

Made with ❤️ by the UniTranslater team
