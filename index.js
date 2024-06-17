//NAVBAR
const navbar = document.getElementById('navbar')
const buttons = ['Populares', 'Mejores ranqueadas', 'Estrenos']

buttons.forEach((element,index) => {
    const navbarButton = document.createElement("a")

    navbarButton.className = index === 0 ? 'text-gray-800 dark:text-gray-200 border-b-2 border-blue-500 mx-1.5 sm:mx-6' : 'text-gray-800 border-b-2 border-transparent dark:text-gray-200 mx-1.5 sm:mx-6 cursor-pointer';
    navbarButton.innerHTML = `${element}`

    navbarButton.addEventListener("click", (event) => {
        const buttons = navbar.querySelectorAll('a');
        buttons.forEach(button => {
            button.className = 'text-gray-800 dark:text-gray-200 mx-1.5 border-b-2 border-transparent sm:mx-6 cursor-pointer';
        })
        event.target.className = 'text-gray-800 dark:text-gray-200 border-b-2 border-blue-500 mx-1.5 sm:mx-6';
    });

    navbar.appendChild(navbarButton);
});

