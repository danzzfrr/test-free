const audioPlayer = document.getElementById('audioPlayer');
const playPauseBtn = document.getElementById('playPauseBtn');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const shuffleBtn = document.getElementById('shuffleBtn');
const repeatBtn = document.getElementById('repeatBtn');
const progressBar = document.getElementById('progressBar');
const currentTime = document.getElementById('currentTime');
const duration = document.getElementById('duration');
const volumeSlider = document.getElementById('volumeSlider');
const volumeBtn = document.getElementById('volumeBtn');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const featuredTracks = document.getElementById('featuredTracks');
const searchTracks = document.getElementById('searchTracks');
const searchResults = document.getElementById('searchResults');
const featuredSection = document.getElementById('featuredSection');
const currentTitle = document.getElementById('currentTitle');
const currentArtist = document.getElementById('currentArtist');
const currentArtwork = document.getElementById('currentArtwork');

let playlist = [];
let currentIndex = 0;
let isShuffled = false;
let repeatMode = 0;

const CORS_PROXY = 'https://api.allorigins.win/raw?url=';
const DEEZER_API = 'https://api.deezer.com';

async function fetchTracks(query = 'popular', isSearch = false) {
    try {
        const endpoint = isSearch 
            ? `${DEEZER_API}/search?q=${encodeURIComponent(query)}&limit=30`
            : `${DEEZER_API}/chart/0/tracks?limit=30`;
        
        const response = await fetch(endpoint);
        const data = await response.json();
        
        return data.data || [];
    } catch (error) {
        console.error('Error fetching tracks:', error);
        return [];
    }
}

function createTrackCard(track, index) {
    const card = document.createElement('div');
    card.className = 'track-card';
    card.innerHTML = `
        <img src="${track.album.cover_medium}" alt="${track.title}">
        <h3>${track.title}</h3>
        <p>${track.artist.name}</p>
        <div class="play-icon">▶️</div>
    `;
    
    card.addEventListener('click', () => {
        currentIndex = index;
        loadTrack(track);
        playTrack();
    });
    
    return card;
}

function displayTracks(tracks, container) {
    container.innerHTML = '';
    playlist = tracks;
    
    tracks.forEach((track, index) => {
        const card = createTrackCard(track, index);
        container.appendChild(card);
    });
}

async function loadFeaturedTracks() {
    const tracks = await fetchTracks();
    displayTracks(tracks, featuredTracks);
}

async function searchTracks() {
    const query = searchInput.value.trim();
    
    if (!query) {
        searchResults.classList.add('hidden');
        featuredSection.classList.remove('hidden');
        return;
    }
    
    const tracks = await fetchTracks(query, true);
    
    if (tracks.length > 0) {
        displayTracks(tracks, searchTracks);
        searchResults.classList.remove('hidden');
        featuredSection.classList.add('hidden');
    }
}

function loadTrack(track) {
    audioPlayer.src = CORS_PROXY + encodeURIComponent(track.preview);
    currentTitle.textContent = track.title;
    currentArtist.textContent = track.artist.name;
    currentArtwork.src = track.album.cover_medium;
    
    audioPlayer.addEventListener('loadedmetadata', () => {
        duration.textContent = formatTime(audioPlayer.duration);
        progressBar.max = audioPlayer.duration;
    });
}

function playTrack() {
    audioPlayer.play();
    playPauseBtn.textContent = '⏸️';
}

function pauseTrack() {
    audioPlayer.pause();
    playPauseBtn.textContent = '▶️';
}

function togglePlayPause() {
    if (audioPlayer.paused) {
        playTrack();
    } else {
        pauseTrack();
    }
}

function playNext() {
    if (isShuffled) {
        currentIndex = Math.floor(Math.random() * playlist.length);
    } else {
        currentIndex = (currentIndex + 1) % playlist.length;
    }
    
    loadTrack(playlist[currentIndex]);
    playTrack();
}

function playPrev() {
    currentIndex = (currentIndex - 1 + playlist.length) % playlist.length;
    loadTrack(playlist[currentIndex]);
    playTrack();
}

function toggleShuffle() {
    isShuffled = !isShuffled;
    shuffleBtn.classList.toggle('active', isShuffled);
}

function toggleRepeat() {
    repeatMode = (repeatMode + 1) % 3;
    
    if (repeatMode === 0) {
        repeatBtn.textContent = '🔁';
        repeatBtn.classList.remove('active');
        audioPlayer.loop = false;
    } else if (repeatMode === 1) {
        repeatBtn.textContent = '🔁';
        repeatBtn.classList.add('active');
        audioPlayer.loop = false;
    } else {
        repeatBtn.textContent = '🔂';
        repeatBtn.classList.add('active');
        audioPlayer.loop = true;
    }
}

function updateProgress() {
    progressBar.value = audioPlayer.currentTime;
    currentTime.textContent = formatTime(audioPlayer.currentTime);
}

function seekTrack() {
    audioPlayer.currentTime = progressBar.value;
}

function updateVolume() {
    audioPlayer.volume = volumeSlider.value / 100;
    
    if (volumeSlider.value == 0) {
        volumeBtn.textContent = '🔇';
    } else if (volumeSlider.value < 50) {
        volumeBtn.textContent = '🔉';
    } else {
        volumeBtn.textContent = '🔊';
    }
}

function toggleMute() {
    if (audioPlayer.volume > 0) {
        audioPlayer.volume = 0;
        volumeSlider.value = 0;
        volumeBtn.textContent = '🔇';
    } else {
        audioPlayer.volume = 0.7;
        volumeSlider.value = 70;
        volumeBtn.textContent = '🔊';
    }
}

function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

playPauseBtn.addEventListener('click', togglePlayPause);
prevBtn.addEventListener('click', playPrev);
nextBtn.addEventListener('click', playNext);
shuffleBtn.addEventListener('click', toggleShuffle);
repeatBtn.addEventListener('click', toggleRepeat);
progressBar.addEventListener('input', seekTrack);
volumeSlider.addEventListener('input', updateVolume);
volumeBtn.addEventListener('click', toggleMute);
searchBtn.addEventListener('click', searchTracks);

searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        searchTracks();
    }
});

audioPlayer.addEventListener('timeupdate', updateProgress);

audioPlayer.addEventListener('ended', () => {
    if (repeatMode === 1) {
        playNext();
    }
});

audioPlayer.volume = 0.7;
loadFeaturedTracks();