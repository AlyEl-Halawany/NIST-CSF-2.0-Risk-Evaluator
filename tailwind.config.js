module.exports = {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                // We can add custom colors here for a "premium" feel
                primary: '#0f172a', // Slate 900
                secondary: '#334155', // Slate 700
                accent: '#3b82f6', // Blue 500
            }
        },
    },
    plugins: [],
}
