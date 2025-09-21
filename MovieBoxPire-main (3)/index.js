let currentMovie = null;

fetch('http://localhost:3000/films/1')
  .then(res => res.json())
  .then(movie => {
    displayMovieDetails(movie);
  });

fetch('http://localhost:3000/films')
  .then(res => res.json())
  .then(movies => {
    movies.forEach(movie => {
      addMovieToList(movie);
    });
  });

function displayMovieDetails(movie) {
  currentMovie = movie;
  document.getElementById('poster').src = movie.poster;
  document.getElementById('title').textContent = movie.title;
  document.getElementById('showtime').textContent = movie.showtime;
  document.getElementById('runtime').textContent = movie.runtime;
  document.getElementById('description').textContent = movie.description;

  const availableTickets = movie.capacity - movie.tickets_sold;
  document.getElementById('available-tickets').textContent = availableTickets;

  const button = document.getElementById('buy-ticket');
  button.textContent = availableTickets === 0 ? 'Sold Out' : 'Buy Ticket';
}

function addMovieToList(movie) {
  const li = document.createElement('li');
  li.textContent = movie.title;
  li.classList.add('film', 'item');

  const availableTickets = movie.capacity - movie.tickets_sold;
  if (availableTickets === 0) {
    li.classList.add('sold-out');
  }

  li.addEventListener('click', () => displayMovieDetails(movie));

  const deleteBtn = document.createElement('button');
  deleteBtn.textContent = '❌';
  deleteBtn.style.marginLeft = '10px';
  deleteBtn.style.color = 'red';

  deleteBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    li.remove();
    fetch(`http://localhost:3000/films/${movie.id}`, { method: 'DELETE' });
  });

  li.appendChild(deleteBtn);
  document.getElementById('films').appendChild(li);
}

document.getElementById('buy-ticket').addEventListener('click', () => {
  if (!currentMovie) return;

  const available = currentMovie.capacity - currentMovie.tickets_sold;
  if (available <= 0) return;

  currentMovie.tickets_sold += 1;
  displayMovieDetails(currentMovie);

  fetch(`http://localhost:3000/films/${currentMovie.id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ tickets_sold: currentMovie.tickets_sold })
  });

  fetch(`http://localhost:3000/tickets`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      film_id: currentMovie.id,
      number_of_tickets: 1
    })
  });
});
