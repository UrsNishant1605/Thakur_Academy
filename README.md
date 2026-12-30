This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Authentication setup

Copy `.env.example` to `.env` and configure `MONGODB_URI`. Set `SESSION_SECRET` to a random secret of at least 32 characters; generate one with:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Users can register with a username, email, and password. New accounts receive the `student` role by default; the schema only permits `student` and `teacher`. Passwords are stored as scrypt hashes, and sessions use HTTP-only cookies.

New registrations are students. An administrator grants teacher access by changing the account’s `role` to `teacher` directly in MongoDB. Teachers can then create classes, share join codes, generate AI quiz assignments for review, and publish them to enrolled students.

To enable forgot-password emails, configure `RESEND_API_KEY`, a verified sender address in `MAIL_FROM`, and the site's absolute URL in `APP_URL`. Reset links expire after one hour.

The floating AI chat widget and test paper generator use Groq through LangChain; configure `GROQ_API_KEY`. The AI Assistant page uses Gemini through LangChain; configure `GEMINI_API_KEY`. Quiz Blitz generates original questions with DeepSeek through LangChain OpenRouter; configure `OPENROUTER_API_KEY`. The model defaults to `deepseek/deepseek-chat` and can be changed with `OPENROUTER_MODEL`. Completed Quiz Blitz rounds award persistent XP based on the server-calculated score; the all-time leaderboard and player stats are derived from the XP award ledger.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
