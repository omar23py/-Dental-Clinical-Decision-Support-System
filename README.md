# 🦷 Dental Clinical Decision Support System

A comprehensive web-based clinical decision support tool for dental professionals, powered by the National Library of Medicine (NLM) APIs.

![React](https://img.shields.io/badge/react-%2320232a.svg?style=for-the-badge&logo=react&logoColor=%2361DAFB)
![Vite](https://img.shields.io/badge/vite-%23646CFF.svg?style=for-the-badge&logo=vite&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/tailwindcss-%2338B2AC.svg?style=for-the-badge&logo=tailwind-css&logoColor=white)

## ✨ Features

### 🔍 Decision Support Tool
- Search medications by name
- View comprehensive dental considerations
- Risk level assessments (Critical, High, Moderate, Low)
- Bleeding risk warnings for anticoagulants
- BRONJ risk alerts for bisphosphonates
- Infection risk considerations
- Detailed medication information including:
  - Generic and brand names
  - Dose forms and routes of administration
  - Available strengths and formulations
  - Actionable clinical recommendations

### 📊 Drug Classification Explorer
- **ATC Classification** - Anatomical Therapeutic Chemical codes
- **MED-RT** - Mechanism of Action and Physiologic Effects
- **DailyMed** - Drug class information
- **VA Drug Classes** - Veterans Affairs classification system
- View related medications in the same class
- Dental practice relevance assessments

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/dental-clinical-decision-support.git

# Navigate to project directory
cd dental-clinical-decision-support

# Install dependencies
npm install

# Start development server
npm run dev
```

The application will be available at `http://localhost:5173`

## 🛠️ Built With

- **React 19** - UI framework
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **Lucide React** - Beautiful icon library
- **RxTerms API** - Medication database (NLM)
- **RxClass API** - Drug classification system (NLM)

## 📦 Available Scripts

```bash
# Development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Lint code
npm run lint
```

## 🌐 Deployment

### Deploy to Vercel (Recommended)

1. Push your code to GitHub
2. Visit [vercel.com](https://vercel.com)
3. Import your GitHub repository
4. Vercel will auto-detect Vite and deploy

### Deploy to Netlify

1. Build the project: `npm run build`
2. Deploy the `dist` folder to Netlify
3. Or connect your GitHub repo for automatic deployments

### Deploy to GitHub Pages

```bash
# Install gh-pages
npm install --save-dev gh-pages

# Add to package.json scripts:
# "predeploy": "npm run build",
# "deploy": "gh-pages -d dist"

# Deploy
npm run deploy
```

## 📚 API Documentation

This application uses the following NLM APIs:
- [RxTerms API](https://lhncbc.nlm.nih.gov/RxNav/APIs/RxTermsAPI.html) - Drug nomenclature
- [RxClass API](https://lhncbc.nlm.nih.gov/RxNav/APIs/RxClassAPIs.html) - Drug classification

## ⚕️ Disclaimer

This clinical decision support system is for **educational and informational purposes only**. All dental considerations, risk assessments, and clinical recommendations should not replace professional medical judgment. Always consult with qualified healthcare providers before making clinical decisions.

## 📄 License

MIT License - feel free to use this project for educational or commercial purposes.

## 👨‍💻 Author

Created with ❤️ for dental professionals

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

## 🙏 Acknowledgments

- National Library of Medicine for providing the APIs
- The dental community for clinical insights
