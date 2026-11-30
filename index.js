const URL = `https://api.themoviedb.org/3/movie`
const options = {
    method: 'GET',
    headers: {
        accept: 'application/json',
        Authorization: `Bearer eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiI5YTliMGJlZjNjYzljZjA0MDBjNWQyMDI4MGM4MGYyNyIsInN1YiI6IjY2NzA4YjQ0MTJmNzk0ZjFiMDUzYTA2OSIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.KRn1Y6Shyx-18MRsottK6m_P6z9BxXx0373OZtd1V50`
    }
};

async function fetchDataPopUp(URL) {
    try {
        const data = await fetch(URL, options)
            .then(response => response.json())
            .then(response => response)
            .catch(err => console.error(err));
        return data
    } catch (error) {
        return null
    }
}

async function fetchData(URL) {
    try {
        const data = await fetch(URL, options)
            .then(response => response.json())
            .then(response => response.results)
            .catch(err => console.error(err));
        return data
    } catch (error) {
        return null
    }
}

function generateURL(filter) {
    const query = `${URL}/${filter}`
    return query
}

const moviesContainer = document.getElementById('movies-section');

function generateCard(movie) {
    
    const movieCard = document.createElement("div");
    movieCard.classList.add("col-span-12", "sm:col-span-6", "md:col-span-3");

    const card = document.createElement("div");
    card.classList.add("w-full", "flex", "flex-col");

    const imageWrapper = document.createElement("div");
    imageWrapper.classList.add("relative");

    const imageLink = document.createElement("a");

    const image = document.createElement("img");
    image.src = `https://image.tmdb.org/t/p/w1280${movie.poster_path}`;
    image.classList.add("w-96", "h-auto");
    imageLink.appendChild(image);

    imageWrapper.appendChild(imageLink);

    const flexRow = document.createElement("div");
    flexRow.classList.add("flex", "flex-row", "mt-2", "gap-2");

    const profileLink = document.createElement("div");

    const textWrapper = document.createElement("div");
    textWrapper.classList.add("flex", "flex-col");

    const titleLink = document.createElement("div");

    const title = document.createElement("p");
    title.classList.add("text-gray-100", "text-sm", "font-semibold");
    title.textContent = `${movie.title}`;
    titleLink.appendChild(title);

    const viewsInfo = document.createElement("p");
    viewsInfo.classList.add("text-gray-400", "text-xs", "mt-1");
    viewsInfo.textContent = `${movie.vote_count} views`;

    textWrapper.appendChild(titleLink);
    textWrapper.appendChild(viewsInfo);

    flexRow.appendChild(profileLink);
    flexRow.appendChild(textWrapper);

    card.appendChild(imageWrapper);
    card.appendChild(flexRow);

    movieCard.appendChild(card);

    movieCard.addEventListener("click", async () => {
        console.log('clickee la card');
        console.log();
        const data = await fetchDataPopUp(generateURL2(movie.id))
        generateCardDetail(data)
    });

    return movieCard;
}

async function printCards(type) {
    moviesContainer.innerHTML = '';

    const movies = await fetchData(generateURL(type))
    movies.forEach((movie) => {
        moviesContainer.appendChild(generateCard(movie))
    })

}



//NAVBAR
const navbar = document.getElementById('navbar');
const welcomeDiv = document.getElementById('welcome-div')
const buttons = [{name:'Populares', id: 'popular'}, {name:'Mejores ranqueadas',id: 'top_rated'}, {name: 'Estrenos', id: 'upcoming'}]

buttons.forEach((element) => {
    const navbarButton = document.createElement("a")

    navbarButton.className = 'text-gray-800 border-b-2 border-transparent dark:text-gray-200 mx-1.5 sm:mx-6 cursor-pointer';
    navbarButton.id = `${element.id}`;
    navbarButton.innerHTML = `${element.name}`
    navbarButton.addEventListener("click", (event) => {
        const buttons = navbar.querySelectorAll('a');
        buttons.forEach(button => {
            button.className = 'text-gray-800 dark:text-gray-200 mx-1.5 border-b-2 border-transparent sm:mx-6 cursor-pointer';
        })
        event.target.className = 'text-gray-800 dark:text-gray-200 border-b-2 border-blue-500 mx-1.5 sm:mx-6';
        welcomeDiv.classList.add("hidden");
        moviesContainer.classList.remove('hidden');
        printCards(event.target.id);
    });

    navbar.appendChild(navbarButton);
});


//DETAILS
const detailContainer = document.getElementById('detail-section')
const imageContainer = document.getElementById('img-detail-movie')

function generateURL2(movieId) {
    const query = `${URL}/${movieId}`
    return query
}

async function generateCardDetail(movie) {

    closePopUp.style.display = 'flex';
    popup.style.display = 'block';
    popup.innerHTML = '';

    const image = document.createElement("img");
    image.src = `https://image.tmdb.org/t/p/w1280${movie.poster_path}`;
    image.classList.add('rounded-lg', 'w-64', 'mx-auto', 'md:mx-0', 'md:w-1/3');
    imageContainer.appendChild(image);

    const information = document.createElement("div");
    information.classList.add('md:ml-6', 'mt-4', 'md:mt-0', 'flex-1', 'flex', 'flex-col', 'justify-center');

    const informationContent = [];

    const title = document.createElement("h2");
    title.classList.add('text-4xl', 'font-bold', 'text-white', 'mb-2');
    title.innerText = `${movie.original_title}`
    informationContent.push(title)

    const subtitle = document.createElement("h2");
    subtitle.classList.add('text-gray-400', 'italic', 'mb-4');
    subtitle.innerText = `${movie.tagline}`
    informationContent.push(subtitle)

    const description = document.createElement("p");
    description.classList.add('mb-4', 'text-white');
    description.innerText = `${movie.overview}`
    informationContent.push(description)

    const categories = document.createElement("div");
    categories.classList.add('flex', 'flex-wrap', 'gap-2', 'mb-4');

    movie.genres.forEach((genre) => {
        const category = document.createElement("span");
        category.classList.add('text-white', 'bg-blue-500', 'text-gray-900', 'rounded-full', 'px-2', 'py-1', 'text-xs');
        category.innerText = `${genre.name}`
        categories.appendChild(category)
    })
    informationContent.push(categories)

    const moreInformation = document.createElement("ul");
    moreInformation.classList.add('mb-4');

    const { release_date, budget, revenue, runtime, vote_average, vote_count } = movie;

    const detailsInformation = [
        { title: 'Fecha de salida', value: release_date },
        { title: 'Duracion', value: `${runtime} min` },
        { title: 'Presupuesto', value: `$${Number(budget).toLocaleString('es-ES')}` },
        { title: 'Ganancias', value: `$${Number(revenue).toLocaleString('es-ES')}` },
        { title: 'Puntuacion', value: `${vote_average.toFixed(2)}` },
        { title: 'Cantidad de votos', value: vote_count },
    ]

    detailsInformation.forEach((info) => {
        const information = document.createElement("li");
        information.classList.add('mb-4', 'text-white');
        information.innerText = `${info.title}: ${info.value}`
        moreInformation.appendChild(information)
    })

    informationContent.push(moreInformation)

    informationContent.forEach((content) => {
        information.appendChild(content)
    })
    imageContainer.appendChild(information);
    popup.appendChild(imageContainer);

    
    closePopUp.addEventListener("click", async () => {
        closePopUp.style.display = 'none';
        popup.style.display = 'none';
        imageContainer.innerHTML = '';
    });

}


async function printInformation2(url) {
    const movie = await fetchData(url)
    generateCardDetail(movie)
}

//INSTALL BUTTON
const installButton = document.getElementById('installButton');
let deferredInstallPrompt = null;

function isAppInstalled() {
    return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
}

function hideInstallButton() {
    installButton.classList.add('hidden');
}

function showInstallButton() {
    if (isAppInstalled()) return;
    installButton.classList.remove('hidden');
}

window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    showInstallButton();
});

installButton.addEventListener('click', async () => {
    if (!deferredInstallPrompt) return;

    deferredInstallPrompt.prompt();
    const { outcome } = await deferredInstallPrompt.userChoice;
    console.log('Resultado de la instalación => ', outcome);

    deferredInstallPrompt = null;
    hideInstallButton();
});

window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    hideInstallButton();
});

if (isAppInstalled()) {
    hideInstallButton();
}

//SW
if (navigator.serviceWorker) {
    navigator.serviceWorker.register('serviceWorker.js')
    .then(()=>{
        console.log('se registro el SW');
    })
    .catch((error)=> {
        console.log('falló el SW y error es => ', error);
    })
}