/*************************************************/
/* Globals */
/*************************************************/
const OMDB_API_KEY = "3fc9779a";

// Use simple state management for now
let _currentPage = "";

let _mainMovies = ["tt0232500", "tt0322259", "tt1709143"];
let _mainCurrentIndex = 0;

// Featured
let _featuredMovies = [];
let _featuredCurrentIndex = 0;

// Trending
let _trendingMovies = [];
let _trendingCurrentIndex = 0;

// Popular
let _popularMovies = [];
let _popularCurrentIndex = 0;

// New-releases
let _newReleasesMovies = [];
let _newReleasesCurrentIndex = 0;

/*************************************************/
/* Event listener for animation */
/*************************************************/
document.addEventListener("DOMContentLoaded", async () => {
  // Lock body scrolling during splash
  document.body.classList.add("loading");

  const splash = document.getElementById("splash-screen");
  const iris = splash.querySelector(".iris");

  // Wait for the CSS animation to complete
  iris.addEventListener("animationend", () => {
    document.body.classList.remove("loading");
    splash.remove();
  });

  renderMainMoviePage(0);

  const results = await Promise.allSettled([
    performMovieSearch("featured__item--list", "fast"),
    performMovieSearch("trending__item--list", "slow"),
    performMovieSearch("popular__item--list", "mars"),
    performMovieSearch("new-releases__item--list", "comedy"),
  ]);

  // Extract the value if fulfilled, or fallback to an empty array []
  _featuredMovies = results[0].status === "fulfilled" ? results[0].value : [];
  _trendingMovies = results[1].status === "fulfilled" ? results[1].value : [];
  _popularMovies = results[2].status === "fulfilled" ? results[2].value : [];
  _newReleasesMovies =
    results[3].status === "fulfilled" ? results[3].value : [];
});

/*************************************************/
/* Add event listener for searchInput */
/*************************************************/
const searchInput = document.getElementById("searchInput");
const searchResultsTitle = document.getElementById("search-results__title");

searchInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    const searchText = event.target.value.trim();

    if (searchText) {
      performMovieSearch("search-results__list--container", searchText);
      searchResultsTitle.innerHTML = `Search Results:  [ <span style="font-style: italic">${searchText.toUpperCase()}</span> ]`;

      displayCategoryDefault(false);
    }
  }
});

/*************************************************/
/* function: navigateTo */
/*************************************************/

function navigateTo(section, searchText = "") {
  const mainSection = document.getElementById("main");
  const searchSection = document.getElementById("search");
  const categoryDefaultSection = document.getElementById("category-default");
  const searchResultsSection = document.getElementById("search-results");
  const footerSection = document.getElementById("footer");
  const searchResultsTitle = document.getElementById("search-results__title");

  if (section === null) return;

  if (mainSection !== null && mainSection !== null) {
    if (section.toLowerCase() === "home") {
      _currentPage = "home";

      mainSection.style.display = "block";
      searchSection.style.display = "none";
      footerSection.style.display = "block";
    } else if (section.toLowerCase() === "search") {
      _currentPage = "search";

      mainSection.style.display = "none";
      footerSection.style.display = "none";
      searchResultsSection.style.display = "none";
      searchSection.style.display = "block";

      if (searchText === "") {
        displayCategoryDefault(true);
      } else {
        displayCategoryDefault(false);
        performMovieSearch("search-results__list--container", searchText);

        searchResultsTitle.innerHTML = `Search Results:  [ <span style="font-style: italic">${searchText.toUpperCase()}</span> ]`;

        searchResultsSection.style.display = "block";
      }
    }
  } else {
    console.log("sectionSearch not found!");
  }
}

/*************************************************/
/* function: displayCategoryDefault */
/*************************************************/
function displayCategoryDefault(isCategoryDefaultSelected) {
  const categoryDefaultSection = document.getElementById("category-default");
  const searchResultsSection = document.getElementById("search-results");

  if (categoryDefaultSection !== null && searchResultsSection !== null) {
    if (isCategoryDefaultSelected) {
      _currentPage = "search-default";
      categoryDefaultSection.style.display = "block";
      searchResultsSection.style.display = "none";
    } else {
      _currentPage = "search-search-results";

      categoryDefaultSection.style.display = "none";
      searchResultsSection.style.display = "block";
    }
  } else {
    console.log("error finding an element!");
  }
}

/*************************************************/
/* function: renderMainMoviePage */
/*************************************************/

async function renderMainMoviePage(movieIndex) {
  const mainContainer = document.getElementById("featured-main__content");

  let movieId = _mainMovies[movieIndex];

  // Fetch movie
  try {
    const response = await fetch(
      `https://www.omdbapi.com/?apikey=${OMDB_API_KEY}&i=${movieId}&plot=full`,
    );

    const movie = await response.json();

    mainContainer.innerHTML = `
      <div class="featured-main-item__img--wrapper" onclick="openDetailPage('${movie.imdbID}')">
        <img
          src="${movie.Poster !== "N/A" ? movie.Poster : "https://placehold.co/300x450?text=No+Poster"}"
          alt=""
          class="featured-main-item__img"
        />
        <div class="featured-main-item__description">
          <div class="featured-main-item__title">${movie.Title}</div>
        </div>
      </div>
    `;
  } catch (error) {
    console.log("Error in openDetailPage [${error}]");
  }
}

/*************************************************/
/* function: openDetailPage */
/*************************************************/
async function openDetailPage(movieId) {
  const mainSection = document.getElementById("main");
  const searchSection = document.getElementById("search");
  const searchResultsSection = document.getElementById("search-results");
  const detailSection = document.getElementById("detail");
  const footerSection = document.getElementById("detail");

  if (
    mainSection !== null &&
    searchSection !== null &&
    searchResultsSection != null &&
    detailSection != null
  ) {
    // render detail page using movie

    // Fetch movie
    try {
      const response = await fetch(
        `https://www.omdbapi.com/?apikey=${OMDB_API_KEY}&i=${movieId}&plot=full`,
      );
      const movie = await response.json();

      renderMovieDetails(movie);

      mainSection.style.display = "none";
      searchSection.style.display = "none";
      searchResultsSection.style.display = "none";
      footerSection.style.display = "none";

      detailSection.style.display = "block";
    } catch (error) {
      console.log("Error in openDetailPage [${error}]");
    }
  }
}

/*************************************************/
/* function: renderMovieDetailPage */
/*************************************************/
function renderMovieDetails(movie) {
  const detailContainer = document.getElementById("detail");
  detailContainer.innerHTML = `

      <div class="detail__content--container">
        <div class="detail__title--container">
          <div class="detail__title">${movie.Title}</div>
          <div id="detail__close" onclick="closeDetailPage()">
            <i class="fa-solid fa-xmark"></i>
          </div>
        </div>
        <div class="detail__content--wrapper">
          <div class="detail__img--wrapper">
            <img
              src="${movie.Poster !== "N/A" ? movie.Poster : "https://placehold.co/300x450?text=No+Poster"}"
              alt=""
              class="detail__img"
            />
          </div>
          <div class="detail__info">
            <!-- title -->
            <div class="detail__content--title">${movie.Title} (${movie.Year})</div>

            <!-- Genre -->
            <div class="detail__info--row">
              <div class="detail__content--label">Genre:</div>
              <div class="detail__content--genre">${movie.Genre}</div>
            </div>  

            <!-- Director -->
            <div class="detail__info--row">
              <div class="detail__content--label">Director:</div>
              <div class="detail__content--director">${movie.Director}</div>
            </div>  

            <!-- Actors -->
            <div class="detail__info--row">
              <div class="detail__content--label">Actors:</div>
              <div class="detail__content--cast">${movie.Actors}</div>
            </div>  

            <!-- Plot -->
            <div class="detail__info--row">
              <div class="detail__content--label">Plot:</div>
              <div class="detail__content--plot">${movie.Plot}</div>
            </div>  

            <!-- Rating -->
            <div class="detail__info--row">
              <div class="detail__content--label">Rating:</div>
              <div class="detail__content--rating">⭐ ${movie.imdbRating}/10</div>
            </div>  
          </div>
        </div>
      </div>
  `;
}

/*************************************************/
/* function: closeDetailPage */
/*************************************************/
function closeDetailPage() {
  const closeDetail = document.getElementById("detail__close");

  const mainSection = document.getElementById("main");
  const searchSection = document.getElementById("search");
  const searchResultsSection = document.getElementById("search-results");
  const detailSection = document.getElementById("detail");

  if (closeDetail !== null) {
    if (
      mainSection !== null &&
      searchSection !== null &&
      searchResultsSection != null
    ) {
      detailSection.style.display = "none";

      if (_currentPage == "home") {
        navigateTo("home");
      } else if (_currentPage == "search") {
        navigateTo("search");
      } else {
        navigateTo("home");
      }
    }
  }
}

/*************************************************/
/* function: performMovieSearch */
/*************************************************/
async function performMovieSearch(containerId, searchText) {
  const container = document.getElementById(containerId);

  // Show spinner
  container.innerHTML = `<i class="fas fa-spinner movies__loading--spinner"></i>`;

  const movies = await fetchMovies(searchText);

  renderMovies(containerId, movies);

  const movieIds = movies.map((movie) => movie.imdbID);

  return movieIds;
}

/*************************************************/
/* function: renderMovies */
/*************************************************/
function renderMovies(containerId, movies) {
  const moviesElement = document.getElementById(containerId);

  if (!movies || movies.length === 0) {
    moviesElement.innerHTML = `<p>No movies found.</p>`;
    return;
  }

  moviesElement.innerHTML = movies
    .map((movie) => {
      const posterSrc =
        movie.Poster !== "N/A"
          ? movie.Poster
          : "https://dummyimage.com/300x450/cccccc/000000.png&text=No+Poster";

      return `<div class="item">
              <div class="item__img--wrapper" onclick="openDetailPage('${movie.imdbID}')">
                <img src="${posterSrc}" alt="" class="item__img" />
              </div>
              <div class="item__title">${movie.Title}</div>
              <div class="item__year">"${movie.Year}"</div>
          </div>`;
    })
    .join("");
}

/*************************************************/
/* function: fetchMovies */
/*************************************************/
async function fetchMovies(searchText) {
  try {
    const movies = await searchMovies(searchText);

    return movies || [];
  } catch (error) {
    console.error("Failed to fetch movies:", error);
    return []; // Returns [] on network/API failure so the rest of the app keeps running!
  }
}

/*************************************************/
/* function: searchMovies */
/*************************************************/

async function searchMovies(searchTerm) {
  // Example: https://www.omdbapi.com/?s=fast&apikey=3fc9779a
  const url = `https://www.omdbapi.com/?s=${encodeURIComponent(searchTerm)}&apikey=${OMDB_API_KEY}`;

  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status}`);
    }

    const data = await response.json();

    if (data.Response === "False") {
      console.warn("OMDb Search Error:", data.Error);
      return []; // Return empty array if no movies found
    }

    // 2. Extract the 'Search' array containing multiple movie results
    return data.Search;
  } catch (error) {
    console.error("Failed to fetch movies:", error);
    return [];
  }
}

/*************************************************/
/* function: rotateLeft */
/*************************************************/
function rotateList(containerName, direction) {
  let listContainer = null;

  switch (containerName) {
    case "main":
      _mainCurrentIndex = getNextRotateIndex(
        _mainCurrentIndex,
        _mainMovies,
        direction,
      );

      renderMainMoviePage(_mainCurrentIndex);
      break;

    case "featured":
      listContainer = document.getElementById("featured__item--list");

      _featuredCurrentIndex = getNextIndex(
        listContainer,
        _featuredCurrentIndex,
        _featuredMovies,
        direction,
      );

      updateListItemPosition(listContainer, _featuredCurrentIndex);
      break;

    case "trending":
      listContainer = document.getElementById("trending__item--list");

      _trendingCurrentIndex = getNextIndex(
        listContainer,
        _trendingCurrentIndex,
        _trendingMovies,
        direction,
      );

      updateListItemPosition(listContainer, _trendingCurrentIndex);
      break;

    case "popular":
      listContainer = document.getElementById("popular__item--list");

      _popularCurrentIndex = getNextIndex(
        listContainer,
        _popularCurrentIndex,
        _popularMovies,
        direction,
      );

      updateListItemPosition(listContainer, _popularCurrentIndex);
      break;

    case "new-releases":
      listContainer = document.getElementById("new-releases__item--list");

      _newReleasesCurrentIndex = getNextIndex(
        listContainer,
        _newReleasesCurrentIndex,
        _newReleasesMovies,
        direction,
      );

      updateListItemPosition(listContainer, _newReleasesCurrentIndex);
      break;
  }
}

/*************************************************/
/* function: getNextRotateIndex */
/*************************************************/
function getNextRotateIndex(currentIndex, movieList, direction) {
  if (direction === "left") {
    if (currentIndex - 1 > 0) {
      currentIndex--;
    } else {
      currentIndex = movieList.length - 1;
    }
  } else if (direction === "right") {
    if (currentIndex + 1 < movieList.length) {
      currentIndex++;
    } else {
      currentIndex = 0;
    }
  }

  return currentIndex;
}

/*************************************************/
/* function: getNextIndex */
/*************************************************/
function getNextIndex(listContainer, currentIndex, movieList, direction) {
  if (direction === "left") {
    if (currentIndex - 1 >= 0) {
      return --currentIndex;
    }
  } else if (direction === "right") {
    if (
      currentIndex + 1 <
      movieList.length - getNumberOfMoviesToDisplay(listContainer) + 1 // Last list item may not be fully displayed, so add 1
    ) {
      return ++currentIndex;
    }
  }

  return currentIndex;
}

/*************************************************/
/* function: getNumberOfMoviesToDisplay */
/*************************************************/
function getNumberOfMoviesToDisplay(listContainer) {
  const availableSpace = listContainer.getBoundingClientRect().width;
  const itemWidth = getSlideDistance(listContainer);

  return Math.floor(availableSpace / itemWidth);
}

/*************************************************/
/* function: updateListItemPosition */
/*************************************************/
function updateListItemPosition(listContainer, currentIndex) {
  const slideDistance = getSlideDistance(listContainer);

  const offset = -(currentIndex * slideDistance);

  listContainer.style.transform = `translateX(${offset}px)`;
}

/*************************************************/
/* function: getSlideDistance */
/*************************************************/
function getSlideDistance(listContainer) {
  const firstListItem = listContainer.firstElementChild;

  if (!firstListItem) return 0;

  const itemWidth = firstListItem.getBoundingClientRect().width;
  const gap = 16; // Matches CSS gap

  return itemWidth + gap;
}
