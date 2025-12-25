// Main application logic

// Load Movies for the Homepage
async function loadMovies() {
    const grid = document.getElementById('movies-grid-container');
    if (!grid) return;

    try {
        const response = await fetch('movies.json');
        const movies = await response.json();

        grid.innerHTML = '';
        movies.forEach(movie => {
            const card = document.createElement('div');
            card.classList.add('movie-card');
            card.innerHTML = `
                <img src="${movie.image}" alt="${movie.title}" class="movie-poster">
                <div class="movie-info">
                    <h3 class="movie-title">${movie.title}</h3>
                    <span class="movie-genre">${movie.genre}</span>
                    <p class="movie-price">$${movie.price}</p>
                    <a href="booking.html?id=${movie.id}" class="btn-book">Book Now</a>
                </div>
            `;
            grid.appendChild(card);
        });
    } catch (error) {
        console.error('Error loading movies:', error);
        grid.innerHTML = '<p style="color:white;text-align:center;">Failed to load movies. Please try again.</p>';
    }
}

// Booking System Logic
async function initBooking() {
    const urlParams = new URLSearchParams(window.location.search);
    const movieId = urlParams.get('id');

    if (!movieId) {
        alert('No movie selected! Redirecting to home.');
        window.location.href = 'index.html';
        return;
    }

    // Load movie data
    let movie = null;
    try {
        const response = await fetch('movies.json');
        const movies = await response.json();
        movie = movies.find(m => m.id == movieId);
    } catch (error) {
        console.error('Error loading movie data:', error);
    }

    if (!movie) {
        alert('Movie not found!');
        window.location.href = 'index.html';
        return;
    }

    // Update UI with movie details
    document.getElementById('movie-title').textContent = movie.title;
    document.getElementById('ticket-price').textContent = `$${movie.price}`;
    document.getElementById('poster-preview').src = movie.image;
    document.getElementById('poster-preview').style.display = 'block';

    const seatContainer = document.getElementById('theater-seats');
    const countSpan = document.getElementById('selected-seats-count');
    const totalSpan = document.getElementById('total-price');
    const checkoutBtn = document.getElementById('checkout-btn');

    // Generate Seats
    const rows = 6;
    const cols = 8;
    const occupiedSeats = getOccupiedSeats(movieId);

    for (let i = 0; i < rows; i++) {
        const rowDiv = document.createElement('div');
        rowDiv.classList.add('seat-row');

        for (let j = 0; j < cols; j++) {
            const seatIndex = i * cols + j;
            const seat = document.createElement('div');
            seat.classList.add('seat');

            if (occupiedSeats.includes(seatIndex)) {
                seat.classList.add('occupied');
            } else {
                seat.addEventListener('click', () => {
                    seat.classList.toggle('selected');
                    updateSummary();
                });
            }

            rowDiv.appendChild(seat);
        }
        seatContainer.appendChild(rowDiv);
    }

    function updateSummary() {
        const selectedSeats = document.querySelectorAll('.seat.selected');
        const count = selectedSeats.length;
        countSpan.textContent = count;
        totalSpan.textContent = `$${count * movie.price}`;
    }

    checkoutBtn.addEventListener('click', () => {
        const selectedSeats = document.querySelectorAll('.seat.selected');
        const seatIndices = [];

        // Use a more robust way to find index if grid structure changes, 
        // but for now, we can calculate based on DOM order or attributes.
        // Let's rely on the DOM order relative to all seats to maintain consistency.
        const allSeats = document.querySelectorAll('.seat');

        selectedSeats.forEach(seat => {
            const index = Array.from(allSeats).indexOf(seat);
            seatIndices.push(index);
        });

        if (seatIndices.length === 0) {
            alert('Please select at least one seat.');
            return;
        }

        saveOccupiedSeats(movieId, seatIndices);
        alert(`Booking Confirmed! You booked ${seatIndices.length} seats.`);
        window.location.reload(); // Refresh to show updated occupied seats
    });
}

// LocalStorage Helper Functions
function getOccupiedSeats(movieId) {
    const storageKey = `movie_${movieId}_occupied`;
    const stored = localStorage.getItem(storageKey);
    // Combine mock data from JSON (if we had it inside the JSON for occupied seats) 
    // with local storage. For now, just local storage + some randoms if empty for demo.
    if (stored) {
        return JSON.parse(stored);
    } else {
        // Initial random occupied seats for realism
        const initialOccupied = [2, 5, 12, 13, 20];
        return initialOccupied;
    }
}

function saveOccupiedSeats(movieId, newSeats) {
    const storageKey = `movie_${movieId}_occupied`;
    const currentOccupied = getOccupiedSeats(movieId);
    const updatedOccupied = [...currentOccupied, ...newSeats];
    localStorage.setItem(storageKey, JSON.stringify(updatedOccupied));
}
