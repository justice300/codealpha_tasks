// =================================================================
// 1. Initial Setup and DOM Elements
// =================================================================

const audio = document.getElementById('audio');
const playBtn = document.getElementById('play-btn');
const songTitle = document.getElementById('song-title');
const songArtist = document.getElementById('song-artist');
const progress = document.getElementById('progress');
const progressContainer = document.querySelector('.progress-container');
const currentTimeEl = document.getElementById('current-time');
const durationEl = document.getElementById('duration');
const volumeSlider = document.getElementById('volume-slider');
const playlistEl = document.getElementById('playlist');
const albumArt = document.querySelector('.album-art');

let songIndex = 0;
let isPlaying = false;

// =================================================================
// 2. Playlist Data
// =================================================================

const playlist = [
    { title: "Track 1:maranatha", artist: "Dunsin oyekan", src: "music/track 1.mp3" }, 
    { title: "Track 2: Oluwatosin", artist: "unkonwn", src: "music/track 2.mp3" },
    { title: "Track 3: DuDuke", artist: "Simi", src: "music/track 3.mp3" }
];

// =================================================================
// 3. Core Player Functions
// =================================================================

// Function to load a song's details and source
function loadSong(index) {
    const song = playlist[index];
    audio.src = song.src; 
    
    songTitle.textContent = song.title;
    songArtist.textContent = song.artist;
    
    updatePlaylistHighlight(index);
}

// Function to handle the Play action
function playSong() {
    isPlaying = true;
    playBtn.innerHTML = '<i class="fas fa-pause"></i>';
    albumArt.classList.add('playing'); // For CSS spinning animation
    audio.play();
}

// Function to handle the Pause action
function pauseSong() {
    isPlaying = false;
    playBtn.innerHTML = '<i class="fas fa-play"></i>';
    albumArt.classList.remove('playing');
    audio.pause();
}

// Toggle between play and pause
function togglePlay() {
    if (isPlaying) {
        pauseSong();
    } else {
        playSong();
    }
}

// Skip to the previous song
function prevSong() {
    songIndex--;
    if (songIndex < 0) {
        songIndex = playlist.length - 1; 
    }
    loadSong(songIndex);
    playSong();
}

// Skip to the next song
function nextSong() {
    songIndex++;
    if (songIndex > playlist.length - 1) {
        songIndex = 0;
    }
    loadSong(songIndex);
    playSong();
}

// Set the volume based on the slider
function setVolume() {
    audio.volume = volumeSlider.value;
}

// =================================================================
// 4. Progress and Time Functions (Event Listeners)
// =================================================================

// Update progress bar
function updateProgress(e) {
    const { duration, currentTime } = e.srcElement;
    const progressPercent = (currentTime / duration) * 100;
    progress.style.width = `${progressPercent}%`;

    // Update time displays
    const formatTime = (time) => {
        const minutes = Math.floor(time / 60);
        let seconds = Math.floor(time % 60);
        if (seconds < 10) {
            seconds = `0${seconds}`;
        }
        return `${minutes}:${seconds}`;
    };

    if (duration) {
        durationEl.textContent = formatTime(duration);
    }
    currentTimeEl.textContent = formatTime(currentTime);
}

// Set progress when clicking on the bar
function setProgress(e) {
    const width = this.clientWidth;
    const clickX = e.offsetX;
    const duration = audio.duration;
    audio.currentTime = (clickX / width) * duration;
}

// Event Listeners for audio events
audio.addEventListener('timeupdate', updateProgress);
audio.addEventListener('ended', nextSong);


progressContainer.addEventListener('click', setProgress);

// =================================================================
// 5. Playlist Management and Initialization
// =================================================================

// Function to build and display the playlist
function renderPlaylist() {
    playlistEl.innerHTML = ''; // Clear existing list
    playlist.forEach((song, index) => {
        const li = document.createElement('li');
        li.classList.add('playlist-item');
        li.setAttribute('data-index', index);
        li.innerHTML = `
            <div class="playlist-info">
                <span class="playlist-title">${song.title}</span>
                <span class="playlist-artist">${song.artist}</span>
            </div>
            <i class="fas fa-play-circle playlist-icon"></i>
        `;
        // END OF UPDATE
        
        li.addEventListener('click', () => {
            playFromPlaylist(index);
        });
        playlistEl.appendChild(li);
    });
}

// Function to handle playing a song selected from the list
function playFromPlaylist(index) {
    songIndex = index;
    loadSong(songIndex);
    playSong();
}

// Function to highlight the currently playing song in the list
function updatePlaylistHighlight(index) {
    document.querySelectorAll('.playlist-item').forEach((item) => {
        item.classList.remove('active');
    });
    const currentItem = document.querySelector(`.playlist-item[data-index="${index}"]`);
    if (currentItem) {
        currentItem.classList.add('active');
    }
}

// Initial calls when the script loads
renderPlaylist();
loadSong(songIndex); // Load the first song to start

// Initialize volume
setVolume(); 


window.togglePlay = togglePlay;
window.prevSong = prevSong;
window.nextSong = nextSong;
window.setProgress = setProgress;
window.setVolume = setVolume;