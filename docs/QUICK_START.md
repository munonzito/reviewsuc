# Reviews UC - Quick Start Guide

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- Firebase account
- OpenAI API key (for Phase 4)

### Installation Steps

1. **Navigate to the project**
```bash
cd /Users/martinmunoz/projects/preuai_projects/reviewsuc
```

2. **Install dependencies** (already done)
```bash
npm install
```

3. **Configure Environment Variables**

Create a `.env` file based on `.env.example`:
```bash
cp .env.example .env
```

Fill in the required values:

#### Firebase Admin SDK
Get from Firebase Console → Project Settings → Service Accounts → Generate new private key
```env
GOOGLE_SERVICE_ACCOUNT_PROJECT_ID=your-project-id
GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
GOOGLE_SERVICE_ACCOUNT_CLIENT_EMAIL=firebase-adminsdk@your-project.iam.gserviceaccount.com
```

#### Firebase Client SDK
Get from Firebase Console → Project Settings → General → Your apps
```env
NUXT_PUBLIC_FIREBASE_API_KEY=your-api-key
NUXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NUXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NUXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
NUXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NUXT_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abcdef
```

#### OpenAI (for Phase 4)
```env
OPENAI_API_KEY=sk-your-key-here
```

4. **Enable Firebase Authentication**
- Go to Firebase Console
- Navigate to Authentication → Sign-in method
- Enable "Email/Password"

5. **Create Firestore Database**
- Go to Firebase Console
- Navigate to Firestore Database
- Click "Create database"
- Choose "Start in test mode" (we'll add security rules later)
- Select a location

6. **Run the development server**
```bash
npm run dev
```

7. **Open your browser**
Navigate to: http://localhost:3000

---

## 🧪 Testing Phase 1

### Test Registration
1. Go to http://localhost:3000/acceder
2. Click "¿No tienes cuenta? Regístrate"
3. Fill in:
   - Name: "Test User"
   - Email: "test@uc.cl"
   - Password: "test123"
4. Click "Crear Cuenta"
5. You should be redirected and authenticated

### Test Login
1. Log out (click "Salir" in navigation)
2. Go to /acceder
3. Enter your credentials
4. Click "Iniciar Sesión"
5. You should be authenticated

### Test Protected Routes
1. While logged out, try to access: http://localhost:3000/cursos
2. You should be redirected to /acceder
3. After logging in, you can access protected routes

---

## 📁 Project Structure Overview

```
reviewsuc/
├── app/
│   ├── components/       # Vue components
│   │   └── common/
│   │       └── NavigationBar.vue
│   ├── composables/      # Reusable composition functions
│   │   └── useAuth.ts
│   ├── middleware/       # Route middleware
│   │   └── auth.ts
│   ├── pages/           # Application pages (routes)
│   │   ├── index.vue    # Landing page
│   │   └── acceder.vue  # Login/Register
│   ├── plugins/         # Nuxt plugins
│   │   └── firebase.client.ts
│   └── app.vue          # Root component
├── server/
│   ├── api/             # Server API endpoints
│   │   └── auth/
│   │       ├── register.post.ts
│   │       ├── sessionLogin.post.ts
│   │       └── sessionLogout.post.ts
│   ├── lib/             # Server libraries
│   │   └── firebase.ts  # Firebase Admin initialization
│   └── middleware/      # Server middleware
│       └── auth.ts      # Session verification
├── types/               # TypeScript definitions
│   ├── user.ts
│   ├── course.ts
│   ├── review.ts
│   └── chat.ts
├── docs/                # Documentation
│   ├── QUICK_START.md
│   ├── PHASE_1_AUTH.md
│   └── IMPLEMENTATION_STATUS.md
├── public/              # Static files
├── .env.example         # Environment variables template
├── .env                 # Your environment variables (not in git)
├── nuxt.config.ts       # Nuxt configuration
├── tailwind.config.ts   # Tailwind CSS configuration
└── package.json         # Dependencies
```

---

## 🎨 Design System

### Colors
- **UC Blue**: `#0D47A1` - Primary brand color
- **UC Light Blue**: `#1565C0` - Secondary
- **UC Yellow**: `#FFD700` - Accent
- **Success Green**: `#4CAF50`
- **Error Red**: `#F44336`

### Common Classes
- **Glassmorphism**: `bg-white/10 backdrop-blur-sm`
- **Cards**: `rounded-2xl border border-white/20`
- **Buttons**: `rounded-full hover:scale-105 transition-all duration-300`

---

## 🔐 Security Features

1. **UC Email Validation**: Only @uc.cl emails allowed
2. **Session Cookies**: HTTP-only, secure in production
3. **14-day Sessions**: Automatic expiration
4. **Protected Routes**: Middleware guards all sensitive pages
5. **Server-side Verification**: All API calls verify session

---

## 🛠️ Common Commands

### Development
```bash
npm run dev          # Start dev server
npm run build        # Build for production
npm run preview      # Preview production build
npm run postinstall  # Prepare Nuxt
```

### Git
```bash
git status           # Check changes
git add .            # Stage all changes
git commit -m "msg"  # Commit changes
git log --oneline    # View commit history
```

---

## 📝 What's Implemented (Phase 1)

✅ **Authentication System**
- User registration
- Login/logout
- Session management
- Route protection

✅ **UI Components**
- Navigation bar
- Landing page
- Login/Register page

✅ **Backend**
- Firebase integration
- API endpoints
- Server middleware

✅ **Types**
- User, Course, Review, Chat types defined

---

## 🚧 What's Next (Phase 2)

Phase 2 will implement:
- Course database and listing
- Search and filtering
- Course detail pages
- Mock data seeding

---

## 💡 Tips

1. **Environment Variables**: Never commit your `.env` file
2. **Firebase Console**: Keep it open for checking auth users and Firestore data
3. **Browser DevTools**: Check Network tab for API calls
4. **Console Logs**: Server logs appear in terminal, client logs in browser

---

## 🐛 Troubleshooting

### Build Fails
```bash
rm -rf node_modules .nuxt
npm install
npm run dev
```

### Firebase Auth Errors
- Check that Email/Password is enabled in Firebase Console
- Verify your credentials in `.env`
- Check browser console for detailed errors

### Session Not Persisting
- Clear browser cookies
- Check that session cookie is being set (DevTools → Application → Cookies)
- Verify `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY` in `.env` (must include `\n`)

---

## 📞 Need Help?

- Check `/docs/PHASE_1_AUTH.md` for detailed Phase 1 documentation
- Review `/docs/IMPLEMENTATION_STATUS.md` for overall progress
- Firebase docs: https://firebase.google.com/docs
- Nuxt 3 docs: https://nuxt.com

---

**Status**: Phase 1 Complete ✅  
**Build**: Successful ✅  
**Ready for**: Phase 2 Development
