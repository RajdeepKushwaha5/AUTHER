# AUTHΞR - Web3 Social Platform for Creators

![AUTHΞR Logo](https://img.shields.io/badge/AUTHΞR-Web3%20Platform-blue?style=for-the-badge&logo=ethereum&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=flat-square&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=flat-square&logo=postgresql&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-3982CE?style=flat-square&logo=Prisma&logoColor=white)

AUTHΞR is a decentralized social platform built for creators, writers, and content publishers. It combines traditional social media features with Web3 capabilities, enabling creators to monetize their content, engage with communities, and maintain ownership of their digital assets.

## 🌟 Features

### Core Functionality
- **Content Creation**: Rich text editor with AI assistance for writing posts, stories, and articles
- **Social Feed**: Discover and engage with content from creators you follow
- **Real-time Interactions**: Live comments, reactions, and notifications via WebSocket
- **Creator Profiles**: Comprehensive profiles with bio, portfolio, and social links
- **Community Groups**: Join or create communities around shared interests
- **Events & Challenges**: Participate in writing challenges and community events

### Web3 Integration
- **Wallet Integration**: Connect Ethereum wallets for decentralized features
- **NFT Creation**: Mint posts as NFTs for permanent ownership
- **Token Rewards**: Earn tokens through engagement and content creation
- **Decentralized Storage**: IPFS integration for content permanence
- **Smart Contracts**: Custom contracts for monetization and governance

### Advanced Features
- **Multilingual Support**: Built-in i18n with multiple language options
- **Analytics Dashboard**: Track engagement, views, and earnings
- **Monetization Tools**: Creator funds, tipping, and subscription models
- **Privacy Controls**: Granular privacy settings for content and interactions
- **Moderation System**: Community-driven content moderation

## 🛠️ Tech Stack

### Frontend
- **React 18** - Modern React with hooks and concurrent features
- **TypeScript** - Type-safe development
- **Vite** - Fast build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **Radix UI** - Accessible component primitives
- **Framer Motion** - Smooth animations and transitions
- **React Query** - Powerful data fetching and caching
- **React Router** - Client-side routing

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **Prisma** - Next-generation ORM for TypeScript & Node.js
- **PostgreSQL** - Primary database
- **Socket.io** - Real-time bidirectional communication
- **JWT** - Authentication tokens

### Web3 & Blockchain
- **Ethers.js** - Ethereum JavaScript library
- **Wagmi** - React hooks for Ethereum
- **Web3Auth** - Wallet authentication
- **IPFS** - Decentralized file storage
- **Hardhat** - Ethereum development environment

### Authentication & Security
- **Clerk** - Complete user management and authentication
- **bcryptjs** - Password hashing
- **CORS** - Cross-origin resource sharing
- **Helmet** - Security headers

### Development & Testing
- **Vitest** - Fast unit testing framework
- **Testing Library** - Simple and complete testing utilities
- **Prettier** - Code formatting
- **ESLint** - Code linting

## 🚀 Quick Start

### Prerequisites
- **Node.js** 18+ and npm/pnpm
- **PostgreSQL** database (local or cloud)
- **Git** for version control

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/RajdeepKushwaha5/AUTHER.git
   cd auther
   ```

2. **Install dependencies**
   ```bash
   # Using pnpm (recommended)
   pnpm install

   # Or using npm
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```

   Edit `.env` with your configuration:
   ```env
   # Database
   DATABASE_URL="postgresql://user:password@localhost:5432/authxer"

   # Clerk Authentication
   VITE_CLERK_PUBLISHABLE_KEY="your_clerk_publishable_key"
   CLERK_SECRET_KEY="your_clerk_secret_key"

   # Web3 (Optional)
   VITE_WEB3AUTH_CLIENT_ID="your_web3auth_client_id"
   VITE_PINATA_API_KEY="your_pinata_api_key"
   VITE_PINATA_SECRET_KEY="your_pinata_secret_key"

   # AI Features (Optional)
   GOOGLE_AI_API_KEY="your_google_ai_api_key"
   ```

4. **Set up the database**
   ```bash
   # Generate Prisma client
   npx prisma generate

   # Push schema to database
   npx prisma db push

   # (Optional) Seed the database
   npx prisma db seed
   ```

5. **Start the development server**
   ```bash
   # Start both client and server
   npm run dev

   # Or start separately
   npm run build:client  # Build client
   npm run build:server  # Build server
   npm start             # Start production server
   ```

6. **Access the application**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:3000

## 📁 Project Structure

```
auther/
├── client/                 # React frontend
│   ├── components/         # Reusable UI components
│   ├── pages/             # Page components
│   ├── hooks/             # Custom React hooks
│   ├── lib/               # Utilities and configurations
│   └── types/             # TypeScript type definitions
├── server/                 # Express.js backend
│   ├── routes/            # API routes
│   ├── middleware/        # Express middleware
│   ├── lib/               # Server utilities
│   └── types/             # Server type definitions
├── contracts/              # Smart contracts (Hardhat)
│   ├── contracts/         # Solidity contracts
│   ├── scripts/           # Deployment scripts
│   └── test/              # Contract tests
├── prisma/                 # Database schema and migrations
│   ├── schema.prisma      # Database schema
│   └── seed.ts            # Database seeding
├── public/                 # Static assets
├── scripts/                # Utility scripts
└── shared/                 # Shared types and utilities
```

## 🧪 Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

## 📦 Build & Deployment

### Development Build
```bash
npm run build
```

### Production Build
```bash
npm run build:client
npm run build:server
npm start
```

### Docker Deployment
```bash
# Build Docker image
docker build -t authxer .

# Run container
docker run -p 3000:3000 authxer
```

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m 'Add some feature'`
4. Push to the branch: `git push origin feature/your-feature`
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Built with modern web technologies and Web3 principles
- Inspired by platforms that empower creators
- Community-driven development approach

## 📞 Support

- **Documentation**: [docs.authxer.com](https://docs.authxer.com)
- **Issues**: [GitHub Issues](https://github.com/RajdeepKushwaha5/AUTHER/issues)
- **Discussions**: [GitHub Discussions](https://github.com/RajdeepKushwaha5/AUTHER/discussions)
- **Email**: support@authxer.com

---

**AUTHΞR** - Where creators own their content, community, and future. 🚀</content>
<parameter name="filePath">d:\auther\README.md