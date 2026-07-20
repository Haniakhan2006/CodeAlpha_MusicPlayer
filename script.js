(function () {
  "use strict";

  // Demo playlist — royalty-free streaming demo tracks.
  // Replace the `src` values with your own hosted audio files when you publish.
  const tracks = [
    { title: "Golden Hour Drift",   artist: "Nova & the Petals", duration: 0, src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3" },
    { title: "Rosewater",          artist: "Mila June",         duration: 0, src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3" },
    { title: "Soft Static",        artist: "The Quiet Room",    duration: 0, src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3" },
    { title: "Blush",              artist: "Odile",             duration: 0, src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3" },
    { title: "Sugar Skies",        artist: "Nova & the Petals", duration: 0, src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3" },
    { title: "Late Bloom",         artist: "Mila June",         duration: 0, src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3" },
  ];

  const audio = document.getElementById('audio');
  const playBtn = document.getElementById('playBtn');
  const playIcon = document.getElementById('playIcon');
  const pauseIcon = document.getElementById('pauseIcon');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const shuffleBtn = document.getElementById('shuffleBtn');
  const repeatBtn = document.getElementById('repeatBtn');
  const trackTitle = document.getElementById('trackTitle');
  const trackArtist = document.getElementById('trackArtist');
  const labelInitial = document.getElementById('labelInitial');
  const vinyl = document.getElementById('vinyl');
  const tonearm = document.getElementById('tonearm');
  const eqBars = document.getElementById('eqBars');
  const progressTrack = document.getElementById('progressTrack');
  const progressFill = document.getElementById('progressFill');
  const progressHandle = document.getElementById('progressHandle');
  const currentTimeEl = document.getElementById('currentTime');
  const durationTimeEl = document.getElementById('durationTime');
  const volumeSlider = document.getElementById('volumeSlider');
  const volValue = document.getElementById('volValue');
  const muteBtn = document.getElementById('muteBtn');
  const volIcon = document.getElementById('volIcon');
  const playlistEl = document.getElementById('playlist');
  const playlistPanel = document.getElementById('playlistPanel');
  const playlistToggle = document.getElementById('playlistToggle');
  const autoplayCheck = document.getElementById('autoplayCheck');

  let currentIndex = 0;
  let isPlaying = false;
  let isShuffle = false;
  let repeatMode = 0; // 0 off, 1 repeat all, 2 repeat one
  let isSeeking = false;
  let lastVolume = 70;

  function fmtTime(sec) {
    if (!isFinite(sec) || sec < 0) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  }

  function renderPlaylist() {
    playlistEl.innerHTML = "";
    tracks.forEach((t, i) => {
      const li = document.createElement('li');
      li.className = i === currentIndex ? 'active' : '';
      li.innerHTML = `
        <div class="pl-thumb">${t.title.charAt(0)}</div>
        <div class="pl-meta">
          <div class="pl-title">${t.title}</div>
          <div class="pl-artist">${t.artist}</div>
        </div>
        <div class="pl-dur">${t.duration ? fmtTime(t.duration) : ''}</div>
      `;
      li.addEventListener('click', () => loadTrack(i, true));
      playlistEl.appendChild(li);
    });
  }

  function loadTrack(index, autoplayThis) {
    currentIndex = (index + tracks.length) % tracks.length;
    const t = tracks[currentIndex];
    audio.src = t.src;
    trackTitle.textContent = t.title;
    trackArtist.textContent = t.artist;
    labelInitial.textContent = t.title.charAt(0);
    currentTimeEl.textContent = "0:00";
    durationTimeEl.textContent = "0:00";
    progressFill.style.width = "0%";
    progressHandle.style.left = "0%";
    renderPlaylist();
    if (autoplayThis) {
      audio.play().catch(() => {});
    }
  }

  function setPlayingUI(playing) {
    isPlaying = playing;
    playIcon.style.display = playing ? 'none' : 'block';
    pauseIcon.style.display = playing ? 'block' : 'none';
    vinyl.classList.toggle('spinning', playing);
    tonearm.classList.toggle('playing', playing);
    eqBars.classList.toggle('active', playing);
  }

  function togglePlay() {
    if (!audio.src) loadTrack(0, false);
    if (audio.paused) {
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  }

  function playNext(userInitiated) {
    if (isShuffle) {
      let next;
      do { next = Math.floor(Math.random() * tracks.length); } while (tracks.length > 1 && next === currentIndex);
      loadTrack(next, true);
    } else {
      const atEnd = currentIndex === tracks.length - 1;
      if (atEnd && !userInitiated && repeatMode === 0 && !autoplayCheck.checked) {
        setPlayingUI(false);
        return;
      }
      loadTrack(currentIndex + 1, true);
    }
  }

  function playPrev() {
    if (audio.currentTime > 3) {
      audio.currentTime = 0;
      return;
    }
    loadTrack(currentIndex - 1, true);
  }

  // Audio events
  audio.addEventListener('play', () => setPlayingUI(true));
  audio.addEventListener('pause', () => setPlayingUI(false));
  audio.addEventListener('loadedmetadata', () => {
    durationTimeEl.textContent = fmtTime(audio.duration);
    tracks[currentIndex].duration = audio.duration;
    renderPlaylist();
  });
  audio.addEventListener('timeupdate', () => {
    if (isSeeking) return;
    const pct = audio.duration ? (audio.currentTime / audio.duration) * 100 : 0;
    progressFill.style.width = pct + "%";
    progressHandle.style.left = pct + "%";
    currentTimeEl.textContent = fmtTime(audio.currentTime);
  });
  audio.addEventListener('ended', () => {
    if (repeatMode === 2) {
      audio.currentTime = 0;
      audio.play();
      return;
    }
    if (currentIndex === tracks.length - 1 && repeatMode === 0 && !isShuffle) {
      if (autoplayCheck.checked) {
        loadTrack(0, true);
      } else {
        setPlayingUI(false);
      }
      return;
    }
    playNext(false);
  });

  playBtn.addEventListener('click', togglePlay);
  nextBtn.addEventListener('click', () => playNext(true));
  prevBtn.addEventListener('click', playPrev);

  shuffleBtn.addEventListener('click', () => {
    isShuffle = !isShuffle;
    shuffleBtn.classList.toggle('on', isShuffle);
  });

  repeatBtn.addEventListener('click', () => {
    repeatMode = (repeatMode + 1) % 3;
    repeatBtn.classList.toggle('on', repeatMode !== 0);
    repeatBtn.style.opacity = repeatMode === 2 ? '0.7' : '1';
    repeatBtn.title = repeatMode === 0 ? 'Repeat off' : repeatMode === 1 ? 'Repeat all' : 'Repeat one';
  });

  // Progress seek
  function seekFromEvent(e) {
    const rect = progressTrack.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    let pct = (clientX - rect.left) / rect.width;
    pct = Math.min(1, Math.max(0, pct));
    progressFill.style.width = (pct * 100) + "%";
    progressHandle.style.left = (pct * 100) + "%";
    if (audio.duration) {
      audio.currentTime = pct * audio.duration;
      currentTimeEl.textContent = fmtTime(audio.currentTime);
    }
  }
  progressTrack.addEventListener('mousedown', (e) => {
    isSeeking = true;
    seekFromEvent(e);
    const move = (ev) => seekFromEvent(ev);
    const up = () => {
      isSeeking = false;
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseup', up);
    };
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
  });
  progressTrack.addEventListener('touchstart', (e) => { isSeeking = true; seekFromEvent(e); }, { passive: true });
  progressTrack.addEventListener('touchmove', seekFromEvent, { passive: true });
  progressTrack.addEventListener('touchend', () => { isSeeking = false; });

  // Volume
  function updateVolIcon(vol) {
    volIcon.innerHTML = vol == 0
      ? '<path d="M11 5L6 9H2v6h4l5 4V5z"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/>'
      : vol < 50
        ? '<path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 010 7"/>'
        : '<path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 010 7"/><path d="M18.5 5.5a9 9 0 010 13"/>';
  }
  volumeSlider.addEventListener('input', () => {
    const vol = Number(volumeSlider.value);
    audio.volume = vol / 100;
    volValue.textContent = vol + "%";
    updateVolIcon(vol);
    if (vol > 0) lastVolume = vol;
  });
  muteBtn.addEventListener('click', () => {
    if (audio.volume > 0) {
      lastVolume = Number(volumeSlider.value) || lastVolume;
      volumeSlider.value = 0;
      audio.volume = 0;
      volValue.textContent = "0%";
      updateVolIcon(0);
    } else {
      volumeSlider.value = lastVolume;
      audio.volume = lastVolume / 100;
      volValue.textContent = lastVolume + "%";
      updateVolIcon(lastVolume);
    }
  });
  audio.volume = 0.7;

  // Playlist panel toggle
  playlistToggle.addEventListener('click', () => {
    playlistPanel.classList.toggle('open');
  });

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT') return;
    switch (e.code) {
      case 'Space': e.preventDefault(); togglePlay(); break;
      case 'ArrowRight': audio.currentTime = Math.min(audio.duration || 0, audio.currentTime + 5); break;
      case 'ArrowLeft': audio.currentTime = Math.max(0, audio.currentTime - 5); break;
      case 'ArrowUp': e.preventDefault(); volumeSlider.value = Math.min(100, Number(volumeSlider.value) + 5); volumeSlider.dispatchEvent(new Event('input')); break;
      case 'ArrowDown': e.preventDefault(); volumeSlider.value = Math.max(0, Number(volumeSlider.value) - 5); volumeSlider.dispatchEvent(new Event('input')); break;
      case 'KeyN': playNext(true); break;
      case 'KeyP': playPrev(); break;
    }
  });

  // Init
  renderPlaylist();
  loadTrack(0, false);
})();