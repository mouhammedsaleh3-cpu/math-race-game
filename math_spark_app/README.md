MathSpark Mini Games - Ready to deploy
-------------------------------------

This is a minimal Vite + React project containing:
- Quick Math Challenge
- Equation Builder
- Math Race
- Memory Match

How to run locally:
1. unzip (if necessary)
2. cd math_spark_app
3. npm install
4. npm run dev
5. Open the URL printed by Vite (usually http://localhost:5173)

How to deploy:
- Push the project to GitHub and connect to Vercel or Netlify.
- Vercel will auto-detect Vite and build.

Notes:
- Styling is simple CSS in src/styles.css (no Tailwind required).
- Components are in src/components. They expect optional props: onExit, user, setUser.
