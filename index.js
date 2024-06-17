const apiKey = "9a9b0bef3cc9cf0400c5d20280c80f27"
const URL = `https://api.themoviedb.org/3/movie`
const options = {
    method: 'GET',
    headers: {
        accept: 'application/json',
        Authorization: 'Bearer eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiI5YTliMGJlZjNjYzljZjA0MDBjNWQyMDI4MGM4MGYyNyIsInN1YiI6IjY2NzA4YjQ0MTJmNzk0ZjFiMDUzYTA2OSIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.KRn1Y6Shyx-18MRsottK6m_P6z9BxXx0373OZtd1V50'
    }
};

let movies = [];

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

    console.log(movie);

    const movieCard = document.createElement("div");
    movieCard.classList.add("col-span-12", "sm:col-span-6", "md:col-span-3");

    const card = document.createElement("div");
    card.classList.add("w-full", "flex", "flex-col");

    const imageWrapper = document.createElement("div");
    imageWrapper.classList.add("relative");

    const imageLink = document.createElement("a");
    imageLink.href = "#";

    const image = document.createElement("img");
    image.src = `https://image.tmdb.org/t/p/w1280${movie.poster_path}`;
    image.classList.add("w-96", "h-auto");
    imageLink.appendChild(image);

    const timeLabel = document.createElement("p");
    timeLabel.classList.add("absolute", "right-2", "bottom-2", "bg-gray-900", "text-gray-100", "text-xs", "px-1", "py");
    timeLabel.textContent = "1:15";

    imageWrapper.appendChild(imageLink);
    imageWrapper.appendChild(timeLabel);

    const flexRow = document.createElement("div");
    flexRow.classList.add("flex", "flex-row", "mt-2", "gap-2");

    const profileLink = document.createElement("a");
    profileLink.href = "#";

    const textWrapper = document.createElement("div");
    textWrapper.classList.add("flex", "flex-col");

    const titleLink = document.createElement("a");
    titleLink.href = "#";

    const title = document.createElement("p");
    title.classList.add("text-gray-100", "text-sm", "font-semibold");
    title.textContent = `${movie.title}`;
    titleLink.appendChild(title);

    const authorLink = document.createElement("p");
    authorLink.classList.add("text-gray-400", "text-xs", "mt-2", "hover:text-gray-100");

    authorLink.textContent = `${movie.overview}`;

    const viewsInfo = document.createElement("p");
    viewsInfo.classList.add("text-gray-400", "text-xs", "mt-1");
    viewsInfo.textContent = `${movie.vote_count} views`;

    textWrapper.appendChild(titleLink);
    textWrapper.appendChild(authorLink);
    textWrapper.appendChild(viewsInfo);

    flexRow.appendChild(profileLink);
    flexRow.appendChild(textWrapper);

    card.appendChild(imageWrapper);
    card.appendChild(flexRow);

    movieCard.appendChild(card);

    return movieCard;
}

async function printCards(type) {
    console.log('type ', type);

    moviesContainer.innerHTML = '';

    const movies = await fetchData(generateURL(type))
    movies.forEach((movie) => {
        moviesContainer.appendChild(generateCard(movie))
    })

}



//NAVBAR
const navbar = document.getElementById('navbar')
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
        printCards(event.target.id);
    });

    navbar.appendChild(navbarButton);
});

