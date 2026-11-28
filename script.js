// ជ្រើសរើសធាតុ HTML ដែលត្រូវការ
const playBtn = document.getElementById('play-btn');
const playIcon = document.getElementById('play-icon');
const playText = document.getElementById('play-text');
const audioStatus = document.getElementById('audio-status');
const equalizer = document.getElementById('equalizer');
const bgMusic = document.getElementById('bg-music');

const revealBtn = document.getElementById('reveal-btn');
const secretNote = document.getElementById('secret-note');
const heartsContainer = document.getElementById('hearts-container');

const galleryImages = document.querySelectorAll('.gallery-img');
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const lightboxCaption = document.getElementById('lightbox-caption');
const closeLightbox = document.getElementById('close-lightbox');

let isPlaying = false;
let audioCtx = null;
let melodyTimer = null;
let usingMp3 = false;

// ភ្លេងរ៉ូមែនទិកសាមញ្ញ (បង្កើតដោយ Web Audio API ដើម្បីឱ្យដំណើរការភ្លាមៗ ទោះមិនទាន់មានឯកសារ mp3)
const melodyNotes = [
  523.25, 659.25, 783.99, 659.25, // C5 E5 G5 E5
  587.33, 698.46, 880.00, 698.46, // D5 F5 A5 F5
  523.25, 659.25, 783.99, 1046.50, // C5 E5 G5 C6
  783.99, 659.25, 587.33, 523.25  // G5 E5 D5 C5
];
let noteIndex = 0;

function playNote(freq) {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }

  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

  gain.gain.setValueAtTime(0.001, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.14, audioCtx.currentTime + 0.04);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.55);

  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + 0.56);
}

function startSynthMelody() {
  stopSynthMelody();
  noteIndex = 0;
  playNote(melodyNotes[noteIndex]);
  noteIndex = (noteIndex + 1) % melodyNotes.length;

  melodyTimer = setInterval(() => {
    playNote(melodyNotes[noteIndex]);
    noteIndex = (noteIndex + 1) % melodyNotes.length;
  }, 520);
}

function stopSynthMelody() {
  if (melodyTimer) {
    clearInterval(melodyTimer);
    melodyTimer = null;
  }
}

function updateAudioUI(playing) {
  isPlaying = playing;
  if (playing) {
    playIcon.textContent = '⏸️';
    playText.textContent = 'ផ្អាកភ្លេង';
    audioStatus.textContent = 'កំពុងចាក់ភ្លេងរ៉ូមែនទិក... 🎶';
    equalizer.classList.add('active');
  } else {
    playIcon.textContent = '🎵';
    playText.textContent = 'ចាក់ភ្លេងរ៉ូមែនទិក';
    audioStatus.textContent = 'ភ្លេងត្រូវបានផ្អាក';
    equalizer.classList.remove('active');
  }
}

// ១. មុខងារចុចប៊ូតុងចាក់ ឬផ្អាកសំឡេង
playBtn.addEventListener('click', async () => {
  if (isPlaying) {
    if (usingMp3 && bgMusic) {
      bgMusic.pause();
    }
    stopSynthMelody();
    updateAudioUI(false);
    return;
  }

  // សាកល្បងចាក់ music.mp3 ជាមុនសិន បើគ្មានទេ នឹងចាក់ភ្លេង Web Audio API ជំនួស
  if (bgMusic && bgMusic.getAttribute('src')) {
    try {
      await bgMusic.play();
      usingMp3 = true;
      updateAudioUI(true);
      return;
    } catch (err) {
      usingMp3 = false;
    }
  }

  startSynthMelody();
  updateAudioUI(true);
});

// ២. មុខងារបើក/បិទសំបុត្រសម្ងាត់ និងបង្ហោះបេះដូង
function spawnHeart() {
  const heart = document.createElement('span');
  heart.className = 'floating-heart';
  heart.textContent = ['❤️', '💖', '💕', '🌸'][Math.floor(Math.random() * 4)];
  heart.style.left = Math.random() * 94 + 'vw';
  heartsContainer.appendChild(heart);
  setTimeout(() => heart.remove(), 4600);
}

revealBtn.addEventListener('click', () => {
  const isHidden = secretNote.classList.contains('hidden');
  secretNote.classList.toggle('hidden');
  revealBtn.textContent = isHidden ? '💌 បិទសំបុត្រសម្ងាត់' : '💝 បើកសំបុត្រសម្ងាត់';

  if (isHidden) {
    for (let i = 0; i < 8; i++) {
      setTimeout(spawnHeart, i * 160);
    }
  }
});

// ៣. មុខងារចុចលើរូបភាពដើម្បីមើលធំ (Lightbox)
galleryImages.forEach((img) => {
  img.addEventListener('click', () => {
    const captionEl = img.closest('.photo-card')?.querySelector('figcaption');
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightboxCaption.textContent = captionEl ? captionEl.textContent : '';
    lightbox.classList.remove('hidden');
  });
});

closeLightbox.addEventListener('click', () => {
  lightbox.classList.add('hidden');
});

lightbox.addEventListener('click', (e) => {
  if (e.target === lightbox) {
    lightbox.classList.add('hidden');
  }
});
