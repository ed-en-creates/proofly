# Proofly 🏆

**Turn Private Praise Into Public Proof.**

Proofly is an open-source AI-powered platform that converts your WhatsApp messages, screenshots, and voice notes into a stunning, structured credibility page — in seconds. Built for freelancers and consultants who want to close more clients.

---

## ✨ Features

- 📷 **Screenshot to Proof** — Upload any chat screenshot; AI reads and structures it instantly
- 🎙️ **Voice Note Processing** — Upload audio; Whisper AI transcribes and structures it
- ✍️ **Text Testimonials** — Paste raw text; AI extracts headlines, outcomes, and service type
- 🔗 **Public Credibility Page** — Shareable link at `/p/yourname` to send to potential clients
- 🤖 **AI Structuring** — GPT-4o / GROQ extracts the best from every testimonial
- 🛡️ **Full Dashboard Control** — Toggle visibility, reorder, edit, delete testimonials

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- A [Supabase](https://supabase.com) account
- A [GROQ](https://console.groq.com) API key

### Installation

```bash
# 1. Clone the repo
git clone https://github.com/YOUR_USERNAME/proofly.git
cd proofly

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env.local
# Fill in your values in .env.local

# 4. Set up the database
# Run the SQL in supabase-setup.sql in your Supabase SQL editor

# 5. Run the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

---

## 🔧 Environment Variables

Copy `.env.example` to `.env.local` and fill in:

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase anon/public key |
| `GROQ_API_KEY` | Your GROQ API key for AI processing |
| `ADMIN_EMAIL` | Email address for the admin account |
| `NEXT_PUBLIC_ADMIN_EMAIL` | Same as above (public-facing) |

---

## 🗄️ Database Setup

Run the SQL script in `supabase-setup.sql` inside your Supabase SQL editor to create the required tables.

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | [Next.js 16](https://nextjs.org) + React 19 |
| Database & Auth | [Supabase](https://supabase.com) |
| AI Processing | [GROQ](https://groq.com) (LLaMA / Whisper) |
| Language | TypeScript |
| Deployment | [Vercel](https://vercel.com) |

---

## 📁 Project Structure

```
src/
├── app/
│   ├── admin/        # Admin dashboard
│   ├── api/          # API routes (AI processing)
│   ├── dashboard/    # User dashboard
│   ├── login/        # Auth pages
│   ├── signup/
│   └── p/            # Public credibility pages (/p/username)
├── components/       # Shared React components
└── lib/              # Supabase client and utilities
```

---

## 🤝 Contributing

Proofly is open source and contributions are welcome!

1. Fork the repo
2. Create a feature branch (`git checkout -b feature/your-feature`)
3. Commit your changes (`git commit -m 'Add your feature'`)
4. Push to the branch (`git push origin feature/your-feature`)
5. Open a Pull Request

---

## 📄 License

MIT License — free to use, modify, and distribute.

---

## 🌟 Roadmap

- [ ] OAuth login (Google, GitHub)
- [ ] Custom domain support
- [ ] Testimonial widgets to embed on other sites
- [ ] Paid plans with advanced analytics
- [ ] Team/agency accounts

---

Built with ❤️ for freelancers and consultants everywhere.
