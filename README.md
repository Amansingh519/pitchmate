# PitchMate AI

PitchMate is an AI-powered career preparation platform built with Next.js, Tailwind CSS, Firebase, and the Groq API. It helps students and job seekers create presentations, check resumes against job descriptions, and practice interviews in one place.

## Features
- **AI PPT Generator:** Generate structured presentation decks and export them directly as `.pptx` files (using `pptxgenjs`).
- **ATS Resume Checker:** Upload PDF resumes to get ATS match scores and improvement feedback powered by `unpdf` and Groq API.
- **AI Mock Interview:** Practice multi-question interviews with voice input support (Web Speech API).
- **Auth & Cloud Storage:** Secure user authentication and data persistence with Firebase Auth & Cloud Firestore.

## Tech Stack
- **Frontend:** Next.js (App Router), Tailwind CSS, Lucide React
- **Backend / API:** Next.js Route Handlers, Groq API
- **Database & Auth:** Firebase Authentication, Cloud Firestore
- **PDF & PPT Tools:** `unpdf`, `pptxgenjs`

## Getting Started Locally
1. Clone the repository:
   ```bash
   git clone [https://github.com/Amansingh519/pitchmate.git](https://github.com/Amansingh519/pitchmate.git)
   cd pitchmate
