# 🚀 Reviews UC - Getting Started

## Quick Start (5 Minutes)

### 1. Prerequisites
```bash
# Check Node.js version (need 18+)
node --version

# Check npm
npm --version
```

### 2. Install Dependencies
```bash
cd /Users/martinmunoz/projects/preuai_projects/reviewsuc
npm install
```

### 3. Configure Environment
```bash
# Copy example env file
cp .env.example .env

# Open and edit .env with your Firebase credentials
# (You already have the service account JSON file)
```

### 4. Set Up Firebase

#### Get Firebase Client Config
1. Go to [Firebase Console](https://console.firebase.google.com)
2. Select your project
3. Go to Project Settings → General
4. Scroll to "Your apps" → Web app
5. Copy the config values to `.env`:

```bash
NUXT_PUBLIC_FIREBASE_API_KEY=your-api-key
NUXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NUXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NUXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
NUXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NUXT_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abcdef
```

#### Get Firebase Admin Config
You already have `photodoc-7d546-firebase-adminsdk-8ig3l-8bf348804d.json`

Extract values:
```bash
GOOGLE_SERVICE_ACCOUNT_PROJECT_ID=photodoc-7d546
GOOGLE_SERVICE_ACCOUNT_CLIENT_EMAIL=firebase-adminsdk-8ig3l@photodoc-7d546.iam.gserviceaccount.com
GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n[paste from JSON]\n-----END PRIVATE KEY-----\n"
```

#### Enable Firebase Auth
1. Go to Firebase Console → Authentication
2. Click "Get Started"
3. Enable "Email/Password" sign-in method

#### Create Firestore Database
1. Go to Firebase Console → Firestore Database
2. Click "Create database"
3. Choose "Start in test mode" (we'll add rules later)
4. Select a location (closest to Chile)

### 5. Add OpenAI API Key
```bash
# Get your key from https://platform.openai.com/api-keys
OPENAI_API_KEY=sk-your-openai-api-key
```

### 6. Run Development Server
```bash
npm run dev
```

Visit: http://localhost:3000

### 7. Seed Initial Data
```bash
# In another terminal, seed courses
curl -X POST http://localhost:3000/api/courses/seed
```

You should see: `{"success":true,"message":"Courses seeded successfully"}`

### 8. Test the App

#### Create Account
1. Go to http://localhost:3000/acceder
2. Click "¿No tienes cuenta? Regístrate"
3. Enter:
   - Name: "Test User"
   - Email: "test@uc.cl"
   - Password: "test123"
4. Complete profile

#### Browse Courses
1. Go to "Cursos"
2. You should see 7 seeded courses
3. Click on any course

#### Write a Review
1. On course detail page
2. Click "Escribir Reseña"
3. Fill ratings and comment
4. Submit

#### Try AI Chatbot
1. Go to "Asistente IA"
2. Ask: "¿Qué curso me recomiendas con baja carga académica?"
3. Chat should respond

---

## 🎯 What You Should See

### Landing Page (/)
- Hero section with gradient background
- UC branding
- "Explorar Cursos" and "Únete Ahora" buttons
- Features section

### Login (/acceder)
- Email and password fields
- Register toggle
- UC email validation message

### Courses (/cursos)
- 7 seeded courses displayed
- Search bar working
- Department filter dropdown
- Sort options

### Course Detail (/cursos/[id])
- Course information card
- Professors, credits, department
- "Escribir Reseña" button
- Reviews section (empty initially)

### AI Chat (/chat)
- Welcome message
- Suggestion buttons
- Message input
- Conversation history

### Profile (/perfil)
- User information
- Statistics (0 reviews initially)
- Action buttons

---

## 🐛 Troubleshooting

### Build Errors
```bash
# Clear cache and rebuild
rm -rf .nuxt node_modules
npm install
npm run dev
```

### Firebase Connection Error
- Check that Firebase Auth is enabled
- Verify Firestore database is created
- Confirm environment variables are correct
- Check private key has proper line breaks (\n)

### "Cannot find module" Error
```bash
npm install
```

### Port Already in Use
```bash
# Use different port
PORT=3001 npm run dev
```

### Firestore Permission Denied
- Make sure you're in "test mode" for development
- Production rules will be added later

### OpenAI API Error
- Verify API key is valid
- Check you have credits in OpenAI account
- Test key at https://platform.openai.com

---

## 📝 Development Workflow

### Making Changes

1. **Edit Components**: Files in `app/components/`
2. **Edit Pages**: Files in `app/pages/`
3. **Edit API**: Files in `server/api/`
4. **Hot Reload**: Changes appear automatically

### Adding a New Page
```bash
# Create file in app/pages/
touch app/pages/nueva-pagina.vue
```

### Adding a New API Endpoint
```bash
# Create file in server/api/
touch server/api/nueva-ruta.get.ts
```

### Viewing Data in Firestore
1. Go to Firebase Console
2. Click "Firestore Database"
3. Browse collections: users, courses, reviews, chatConversations

---

## 🚀 Building for Production

### Test Build Locally
```bash
npm run build
npm run preview
```

### Deploy to Vercel
```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel

# Set environment variables in Vercel dashboard

# Deploy to production
vercel --prod
```

---

## 📚 Next Steps

1. **Read Documentation**:
   - `PROJECT_SUMMARY.md` - Overview
   - `COMPLETE_IMPLEMENTATION.md` - Technical details
   - `docs/QUICK_START.md` - Detailed guide

2. **Customize**:
   - Add more courses
   - Adjust colors in `tailwind.config.ts`
   - Modify AI prompts in `server/api/chat/index.post.ts`

3. **Security**:
   - Add Firestore security rules (see docs)
   - Remove seed endpoint in production
   - Enable production mode in Firebase

4. **Launch**:
   - Deploy to production
   - Share with UC students
   - Monitor usage and feedback

---

## 💡 Pro Tips

### Environment Variables
- Keep `.env` out of git (already in .gitignore)
- Use different Firebase projects for dev/prod
- Never commit API keys

### Development
- Use Chrome DevTools for debugging
- Check browser console for errors
- Monitor Network tab for API calls

### Testing
- Test with multiple user accounts
- Try edge cases (empty states, errors)
- Test on mobile devices

### Performance
- Check bundle size: `npm run build`
- Monitor Firestore reads (costs money)
- Cache frequently accessed data

---

## 🆘 Need Help?

### Documentation
- `/docs` folder has detailed guides
- `PROJECT_SUMMARY.md` for overview
- `COMPLETE_IMPLEMENTATION.md` for technical details

### Firebase
- https://firebase.google.com/docs
- Check Firestore Console for data
- Monitor Auth users

### Nuxt 3
- https://nuxt.com/docs
- https://vuejs.org/guide/

### Common Issues
1. **Port in use**: Change port with `PORT=3001 npm run dev`
2. **Build fails**: Clear `.nuxt` and rebuild
3. **Auth fails**: Check Firebase config
4. **API errors**: Check server logs in terminal

---

## ✅ Success Checklist

- [ ] Dependencies installed
- [ ] Environment variables configured
- [ ] Firebase Auth enabled
- [ ] Firestore database created
- [ ] OpenAI API key added
- [ ] Dev server running
- [ ] Courses seeded
- [ ] Can register with @uc.cl email
- [ ] Can login and logout
- [ ] Can browse courses
- [ ] Can write review
- [ ] AI chatbot responds
- [ ] Profile displays correctly

---

**Ready to go! 🎉**

Your Reviews UC platform is now running locally. Start exploring, testing, and customizing!

For deployment instructions, see `COMPLETE_IMPLEMENTATION.md`.

Happy coding! 🚀
