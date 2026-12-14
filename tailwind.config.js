// Configuración de Tailwind: paleta y tipografía de la marca MovieBox
tailwind.config = {
    theme: {
        extend: {
            colors: {
                ink: '#0B0B0F',
                surface: {
                    DEFAULT: '#16161D',
                    light: '#1F1F29',
                },
                brand: {
                    300: '#C4B5FD',
                    400: '#A78BFA',
                    500: '#8B5CF6',
                    600: '#7C3AED',
                    700: '#6D28D9',
                },
                coral: {
                    400: '#FB7185',
                    500: '#F43F5E',
                },
            },
            fontFamily: {
                sans: ['Inter', 'ui-sans-serif', 'system-ui', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
            },
        },
    },
};
