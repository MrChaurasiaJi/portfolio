# Personal Portfolio Website

A personal portfolio website built with React and Vite, showcasing my skills, projects, and contact information.

## Live Demo

> Coming soon / Add your deployed link here

## GitHub Repository

[github.com/MrChaurasiaJi/portfolio](https://github.com/MrChaurasiaJi/portfolio)

---

## Features

- Hero / About section with introduction
- Skills section highlighting technical expertise
- Projects section with work showcase
- Contact section for reaching out
- Resume download support (PDF)
- Responsive design for all screen sizes

---

## Tech Stack

- **React JS** - UI library
- **Vite** - Build tool and dev server
- **CSS** - Styling
- **ESLint** - Code linting

---

## Project Structure

```
portfolio/
├── public/
│   ├── favicon.svg
│   ├── icons.svg
│   └── resume.pdf
├── src/
│   ├── assets/
│   ├── components/
│   ├── data/
│   ├── hooks/
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── index.html
├── vite.config.js
├── package.json
└── README.md
```

---

## Getting Started

### Prerequisites

Make sure you have the following installed:

- [Node.js](https://nodejs.org/) (v18 or above recommended)
- npm (comes with Node.js)

### Installation

1. Clone the repository

```bash
git clone https://github.com/MrChaurasiaJi/portfolio.git
```

2. Navigate to the project folder

```bash
cd portfolio
```

3. Install dependencies

```bash
npm install
```

4. Start the development server

```bash
npm run dev
```

5. Open your browser and go to `http://localhost:5173`

---

## Build for Production

```bash
npm run build
```

The production files will be generated in the `dist/` folder.

---

## Deployment

This project can be deployed on:

- [Netlify](https://netlify.com/)

### Contact Form (Web3Forms)

The contact form sends messages via [Web3Forms](https://web3forms.com/) (no backend needed):

1. Create a free access key at `https://web3forms.com/` using `krashnkantxchauraia2007@gmail.com`.
2. Copy `.env.example` to `.env` locally and set `VITE_WEB3FORMS_KEY` to your key.
3. Add `VITE_WEB3FORMS_KEY` in **Netlify → Site configuration → Environment variables** before deploying.



---

## Author

**Krashnkant Chaurasia**  
B.Tech CSE — SISTec-R, Bhopal  
[GitHub](https://github.com/MrChaurasiaJi)