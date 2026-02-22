const API = "http://localhost:8080/songs";

let playlist = [];    // Lista de canciones cargadas actualmente
let currentIndex = 0; // Índice de la canción en reproducción
let currentWave = null;
let currentBtn = null;

// Cambiar de sección
function showSection(id) {
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    document.getElementById(id).classList.add('active');
    if (id === 'home') loadRecommendations();
    if (id === 'profile') loadMySongs();
}

// Obtener todas las canciones
async function getSongs() {
    return (await fetch(API)).json();
}

// SVG Play / Pause
function setPlayIcon(btn) {
    btn.innerHTML = `<svg viewBox="0 0 24 24"><polygon points="5,3 19,12 5,21"></polygon></svg>`;
}
function setPauseIcon(btn) {
    btn.innerHTML = `<svg viewBox="0 0 24 24"><rect x="5" y="3" width="5" height="18"></rect><rect x="14" y="3" width="5" height="18"></rect></svg>`;
}

// Función que reproduce la siguiente canción
function playNextSong() {
    setPlayIcon(currentBtn);
    currentIndex++;
    if (currentIndex < playlist.length) {
        const next = playlist[currentIndex];
        next.wave.play();
        setPauseIcon(next.btn);
        currentWave = next.wave;
        currentBtn = next.btn;

        // Atachar evento finish solo a la canción actual
        currentWave.once('finish', playNextSong);
    } else {
        currentWave = null;
        currentBtn = null;
        currentIndex = 0;
    }
}

// Crear tarjeta de canción
function createSongCard(song, container, profile = false) {
    const div = document.createElement("div");
    div.className = "song";

    const waveId = `wave-${profile ? 'profile-' + song.id : song.id}`;
    const btnId = `play-${profile ? 'profile-' + song.id : song.id}`;

    div.innerHTML = `
        <img src="http://localhost:8080/uploads/${song.coverPath}" alt="Portada">
        <div class="song-info"><strong>${song.title}</strong> - ${song.artist} (${song.genre})</div>
        <div class="wave-wrapper">
            <div class="wave-container" id="${waveId}"></div>
            <button class="play-btn" id="${btnId}"></button>
        </div>
        ${profile ? `<button onclick="deleteSong(${song.id})">🗑</button>` : ''}
    `;
    container.appendChild(div);

    const wavesurfer = WaveSurfer.create({
        container: '#' + waveId,
        waveColor: '#8a2be2',
        progressColor: '#ff5500',
        height: 80,
        responsive: true,
        normalize: true
    });

    wavesurfer.load(`http://localhost:8080/uploads/${song.audioPath}`);
    const btn = document.getElementById(btnId);
    setPlayIcon(btn);

    // Agregar a playlist
    playlist.push({ wave: wavesurfer, btn: btn });

    // Evento Play/Pause
    btn.addEventListener('click', () => {
        // Pausar canción actual si hay otra
        if (currentWave && currentWave !== wavesurfer) {
            currentWave.pause();
            if (currentBtn) setPlayIcon(currentBtn);
        }

        wavesurfer.playPause();

        if (wavesurfer.isPlaying()) {
            setPauseIcon(btn);
            currentWave = wavesurfer;
            currentBtn = btn;
            currentIndex = playlist.findIndex(item => item.wave === wavesurfer);

            // Atachar evento finish solo a la canción actual
            currentWave.once('finish', playNextSong);
        } else {
            setPlayIcon(btn);
            currentWave = null;
            currentBtn = null;
        }
    });
}

// Cargar recomendaciones
async function loadRecommendations() {
    playlist = [];
    currentIndex = 0;

    const songs = await getSongs();
    const list = document.getElementById("recommendedList");
    list.innerHTML = "";

    const shuffled = songs.sort(() => 0.5 - Math.random()).slice(0, 5);
    shuffled.forEach(song => createSongCard(song, list));
}

// Cargar perfil
async function loadMySongs() {
    playlist = [];
    currentIndex = 0;

    const songs = await getSongs();
    const list = document.getElementById("mySongsList");
    list.innerHTML = "";
    songs.forEach(song => createSongCard(song, list, true));
}

// Subir canción
async function addSong() {
    const title = document.getElementById("title").value;
    const artist = document.getElementById("artist").value;
    const genre = document.getElementById("genre").value;
    const file = document.getElementById("file").files[0];
    const cover = document.getElementById("cover").files[0];

    if (!title || !artist || !genre || !file || !cover) {
        alert("Completa todos los campos y selecciona audio y portada");
        return;
    }

    const formData = new FormData();
    formData.append("title", title);
    formData.append("artist", artist);
    formData.append("genre", genre);
    formData.append("file", file);
    formData.append("cover", cover);

    await fetch(`${API}/upload`, { method: "POST", body: formData });

    document.getElementById("title").value = "";
    document.getElementById("artist").value = "";
    document.getElementById("genre").value = "";
    document.getElementById("file").value = "";
    document.getElementById("cover").value = "";

    loadMySongs();
}

// Eliminar canción
window.deleteSong = async function(id) {
    if (!confirm("¿Deseas eliminar esta canción?")) return;
    await fetch(`${API}/${id}`, { method: "DELETE" });
    loadMySongs();
}

// Parallax scroll
window.addEventListener('scroll', () => {
    const scroll = window.scrollY;
    document.querySelector('.bg-parallax').style.transform = `translateY(${scroll * 0.3}px)`;
});

// BUSCADOR CON FILTRO
async function applyFilter() {
    const searchText = document.getElementById("searchInput").value.toLowerCase();
    const genre = document.getElementById("genreFilter").value;

    const songs = await getSongs();
    const list = document.getElementById("recommendedList");
    list.innerHTML = "";
    playlist = [];
    currentIndex = 0;

    const filtered = songs.filter(song => {
        const matchText = song.title.toLowerCase().includes(searchText) || song.artist.toLowerCase().includes(searchText);
        const matchGenre = genre === "" || song.genre === genre;
        return matchText && matchGenre;
    });

    filtered.forEach(song => createSongCard(song, list));
}

// Inicial
loadRecommendations();