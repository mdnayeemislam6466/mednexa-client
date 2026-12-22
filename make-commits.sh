#!/usr/bin/env bash
# Creates a clean, meaningful commit history (23 commits) for the client repo.
# Usage:  cd client && bash make-commits.sh
set -e
[ -d .git ] || git init -b main
c() { msg="$1"; shift; git add -- "$@"; git commit -q -m "$msg"; echo "committed: $msg"; }
L() { git add -- ":(literal)$1"; }

c "chore: initialize Next.js app with Tailwind CSS v4" package.json package-lock.json postcss.config.mjs next.config.mjs jsconfig.json .gitignore .env.example
c "style: add design tokens with light and dark themes" src/app/globals.css
c "feat: add API client, helpers and data-fetching hook" src/lib/api.js src/lib/utils.js src/lib/hooks.js
c "feat: add auth and theme providers with session restore" src/components/Providers.js
c "feat: add shared UI kit (badges, modal, pagination, charts)" src/components/ui.js src/components/icons.js
c "feat: add responsive navbar with role-aware user menu" src/components/Navbar.js
c "feat: add footer with disclaimer and social links" src/components/Footer.js
c "feat: add root layout, fonts, toaster and 404 page" src/app/layout.js src/app/not-found.js
c "feat: add reusable doctor card with wishlist toggle" src/components/DoctorCard.js
c "feat: build animated home page with dynamic sections" src/app/page.js
c "feat: add doctor catalog with filters and pagination" src/app/doctors/page.js
L "src/app/doctors/[id]"; git commit -q -m "feat: add doctor profile with slot picker and booking"; echo "committed: doctor profile"
c "feat: add departments and how-it-works pages" src/app/departments src/app/how-it-works
c "feat: add AI health assistant chat" src/app/ai-assistant
c "feat: add about and contact pages with support tickets" src/app/about src/app/contact
c "feat: add login and registration with Google OAuth" src/app/login src/app/register
c "feat: add profile settings with ImgBB avatar upload" src/app/profile
L "src/app/payment/[status]"; c "feat: add payment result pages and PDF invoices" src/lib/pdf.js
c "feat: add protected dashboard layout and role redirect" src/app/dashboard/layout.js src/app/dashboard/page.js
c "feat: add patient dashboard (appointments, payments, saved)" src/app/dashboard/patient
c "feat: add operator dashboard (analytics, slots, patient queue)" src/app/dashboard/operator
c "feat: add admin dashboard (verification, users, audit, departments)" src/app/dashboard/admin
c "docs: add README with setup guide and credentials" README.md make-commits.sh

git status --short
echo; echo "Done. Now connect and push:"
echo "  git remote add origin https://github.com/<you>/mednexa-client.git"
echo "  git push -u origin main"
