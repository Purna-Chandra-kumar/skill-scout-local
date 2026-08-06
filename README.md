# SkillLink Hub

You are a Senior Full Stack Software Engineer.

Build a production-ready AI-powered project called:

SkillLink AI – Intelligent Hyperlocal Service Marketplace

Goal:

Create an AI-powered marketplace where customers can instantly find verified local service professionals (Electricians, Plumbers, Carpenters, Painters, AC Technicians, Mechanics, Tutors, House Cleaners, etc.) using AI-powered matching based on location, availability, ratings, skills, pricing, and urgency.

Tech Stack

Frontend

- React.js (Vite)

- Tailwind CSS

- React Router

- Axios

- React Hook Form

- Framer Motion

- React Icons

- Recharts

- React Hot Toast

Backend

- FastAPI

- SQLAlchemy

- JWT Authentication

- Pydantic

- Uvicorn

- CORS Middleware

Database

- PostgreSQL

AI

- Sentence Transformers

- Scikit Learn

- OpenAI/Ollama optional

- Skill Matching

- Recommendation Engine

Deployment

- Docker

- Docker Compose

- Railway

- Vercel

Authentication

Beautiful modern authentication pages.

Pages

Login

Register

Forgot Password

OTP Verification

Reset Password

Dashboard

Customer Dashboard

Worker Dashboard

Profile Page

Search Services

Booking Details

Chat

Notifications

Payments

Reviews

Settings

Admin Dashboard

Authentication UI Requirements

Design should be modern like Stripe, Linear, Vercel, Notion.

Centered authentication card.

Rounded corners.

Shadow-xl

White background

Professional typography

Responsive

Animated transitions

Split tabs:

Customer

Worker

Login Form

Email

Password

Remember Me

Forgot Password

Login Button

Google Login

Create Account Link

Register Form

Full Name

Email

Phone

Password

Confirm Password

Location

Role

Profile Image Upload

OTP Verification

Dashboard Features

Customer

Nearby workers

AI recommendations

Live map

Book services

Track booking

Payments

Reviews

Favorites

Worker

Availability Toggle

Accept Jobs

Reject Jobs

Today's Earnings

Job History

Ratings

Upload Certificates

Manage Skills

Admin

Manage Users

Manage Workers

Analytics

Revenue

Complaints

Reports

Database Tables

users

worker_profiles

customer_profiles

skills

services

bookings

payments

reviews

notifications

chat_messages

favorites

AI Features

AI Service Recommendation

AI Worker Ranking

AI Chat Assistant

Skill Matching

Price Prediction

Demand Forecast

Nearby Recommendation

Emergency Priority Detection

Frontend Folder Structure

frontend/

src/

components/

pages/

layouts/

hooks/

services/

utils/

assets/

contexts/

Backend Folder Structure

backend/

app/

routers/

models/

schemas/

database/

services/

core/

utils/

Generate:

Complete frontend

Complete backend

API Integration

Authentication

Protected Routes

Responsive UI

Professional animations

Error handling

Loading skeletons

Reusable components

Clean folder structure

Follow industry best practices.


UI Design (Like Your Screenshot)

Authentication

 Centered card

 Glassmorphism (optional)

 Soft shadow

 Rounded 2xl

 Green + Blue theme

 Logo at top

 Customer | Worker tabs

 Email

 Password

 Remember me

 Forgot Password

 Login button

 Google login

 Register link

Dashboard

-------------------------------------
 Logo      Search        Profile
-------------------------------------

 Sidebar

 Dashboard
 Search Workers
 Bookings
 Messages
 AI Assistant
 Payments
 Reviews
 Settings

--------------------------------------

 Cards

 Nearby Workers

 Today's Bookings

 AI Recommendations

 Popular Services

 Recent Activity

AI Features

Instead of a normal search:

Find me an electrician near MVP Colony

AI returns

✔ Best Match

✔ Distance

✔ Price

✔ Experience

✔ Rating

✔ Availability

Worker Dashboard

 Accept Job

 Reject Job

 Live Availability

 Earnings

 Calendar

 Ratings

 Portfolio

 Certificates

Customer Dashboard

 Search Worker

 AI Recommendation

 Book Service

 Chat

 Payment

 Live Tracking

 Reviews

Suggested Color Palette

 Primary: #2563EB (Blue)

 Secondary: #22C55E (Green)

 Background: #F8FAFC

 Cards: White

 Border Radius: 16px

 Shadow: Soft

Implementation Roadmap

 Create the React frontend (authentication pages and dashboard layout).

 Build the FastAPI backend with JWT authentication.

 Design the PostgreSQL database schema.

 Connect frontend and backend using Axios.

 Implement login, registration, and role-based access.

 Add AI-powered worker recommendations.

 Build booking, chat, payments, and review modules.

 Test locally with Docker Compose.

 Deploy the frontend to Vercel and the backend to Railway.
Use less credits and do it

This project was built with [app](https://app.dev).

## Build with app

Continue developing this project in the [app editor](https://app.dev/projects/33ea9002-55c2-4ab8-9b63-e6c17b7749ae).

- **Ship faster**: describe what you want to build and app handles the code.
- **Stay in sync**: every change made in app is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into app, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
