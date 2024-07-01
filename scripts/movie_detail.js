
//SW
if (navigator.serviceWorker) {
    navigator.serviceWorker.register('../serviceWorker.js')
    .then(()=>{
        console.log('se registro el SW');
    })
    .catch((error)=> {
        console.log('falló el SW y error es => ', error);
    })
}

const apiKey = "9a9b0bef3cc9cf0400c5d20280c80f27"
const URL = `https://api.themoviedb.org/3/movie`
const options = {
    method: 'GET',
    headers: {
        accept: 'application/json',
        Authorization: 'Bearer eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiI5YTliMGJlZjNjYzljZjA0MDBjNWQyMDI4MGM4MGYyNyIsInN1YiI6IjY2NzA4YjQ0MTJmNzk0ZjFiMDUzYTA2OSIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.KRn1Y6Shyx-18MRsottK6m_P6z9BxXx0373OZtd1V50'
    }
};

async function fetchData(URL) {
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

const detailContainer = document.getElementById('detail-section')
const imageContainer = document.getElementById('img-detail-movie')

function generateURL() {
    const urlParams = new URLSearchParams(window.location.search);
    const movieId = urlParams.get('id');
    const query = `${URL}/${movieId}`
    return query
}

async function generateCardDetail(movie) {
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
}


async function printInformation() {
    const movie = await fetchData(generateURL())
    generateCardDetail(movie)
}

printInformation()
