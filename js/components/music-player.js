/**
 * Mini player de música — fita cassete + bilhete de papel
 *
 * Playlist: edite o array PLAYLIST abaixo com os seus arquivos.
 * Coloque as músicas em /music/ (ex.: /music/nossa-musica.mp3).
 * Também aceita URLs externas (ex.: do Google Drive com link direto).
 *
 * Cada faixa:
 *   { title: "Nome da música", artist: "Artista", src: "music/arquivo.mp3" }
 */

(function () {
  'use strict';

  /* ============================================================
     Playlist — edite aqui
     ============================================================ */
  const PLAYLIST = [
    {
      title: 'Tantos Maress',
      artist: 'Pedro Valença',
      src: 'music/tantos-mares.mp3',
    },
    // Adicione mais faixas abaixo:
    // { title: 'Perfect', artist: 'Ed Sheeran', src: 'music/perfect.mp3' },
  ];

  /* ============================================================
     Estado
     ============================================================ */
  let currentIndex = 0;
  let isPlaying = false;
  let isOpen = false;
  let isMuted = false;

  /* ============================================================
     Elemento raiz
     ============================================================ */
  const player = document.createElement('div');
  player.className = 'mplayer';
  player.setAttribute('role', 'region');
  player.setAttribute('aria-label', 'Mini player de música');

  /* ============================================================
     HTML interno
     ============================================================ */
  player.innerHTML = `
    <audio class="mplayer__audio" preload="metadata"></audio>

    <!-- Fita cassete — sempre visível, clicável para abrir/fechar o bilhete -->
    <div class="mplayer__cassette" role="button" tabindex="0"
         aria-label="Abrir player de música" aria-expanded="false">
      <!-- Ponto rosa que aparece enquanto toca -->
      <div class="mplayer__playing-dot" aria-hidden="true"></div>
      <svg class="mplayer__cassette-svg" viewBox="0 0 200 130" xmlns="http://www.w3.org/2000/svg">
        <!-- Corpo da fita -->
        <rect x="6" y="18" width="188" height="106" rx="10" ry="10"
              fill="#c9a898" stroke="#4a3b32" stroke-width="2.5"/>
        <!-- Reflexo leve no topo -->
        <rect x="12" y="22" width="176" height="28" rx="6"
              fill="rgba(255,255,255,0.14)"/>
        <!-- Rótulo central -->
        <rect x="22" y="38" width="156" height="62" rx="6"
              fill="#ead7ae" stroke="#4a3b32" stroke-width="1.8"/>
        <!-- Linhas do rótulo -->
        <line x1="34" y1="50" x2="166" y2="50" stroke="#c9ad86" stroke-width="1.2" stroke-linecap="round"/>
        <line x1="34" y1="58" x2="140" y2="58" stroke="#c9ad86" stroke-width="1.2" stroke-linecap="round"/>
        <!-- Letra do lado A -->
        <text x="30" y="48" font-family="'Patrick Hand','Comic Sans MS',cursive"
              font-size="10" fill="#7a6a5e">A</text>
        <!-- Abertura central da fita -->
        <rect x="58" y="68" width="84" height="24" rx="4"
              fill="#4a3b32" opacity="0.85"/>
        <!-- Fita magnética -->
        <rect x="62" y="72" width="76" height="16" rx="2"
              fill="#2a1f1a"/>
        <!-- Coração no centro da fita -->
        <path d="M100 84 c-5-4-10-7-10-11 0-3 2-5 5-5 2 0 3.5 1.2 5 3 1.5-1.8 3-3 5-3 3 0 5 2 5 5 0 4-5 7-10 11z"
              fill="#e2a9a4"/>
        <!-- Carretel esquerdo -->
        <circle class="mplayer__reel mplayer__reel--l" cx="72" cy="80" r="13"
                fill="#fdfbf7" stroke="#4a3b32" stroke-width="1.8"/>
        <circle cx="72" cy="80" r="5" fill="#c9ad86" stroke="#4a3b32" stroke-width="1.4"/>
        <line class="mplayer__reel-spoke mplayer__reel-spoke--l"
              x1="72" y1="67" x2="72" y2="93" stroke="#4a3b32" stroke-width="1.4"/>
        <line class="mplayer__reel-spoke mplayer__reel-spoke--l"
              x1="59" y1="80" x2="85" y2="80" stroke="#4a3b32" stroke-width="1.4"/>
        <!-- Carretel direito -->
        <circle class="mplayer__reel mplayer__reel--r" cx="128" cy="80" r="13"
                fill="#fdfbf7" stroke="#4a3b32" stroke-width="1.8"/>
        <circle cx="128" cy="80" r="5" fill="#c9ad86" stroke="#4a3b32" stroke-width="1.4"/>
        <line class="mplayer__reel-spoke mplayer__reel-spoke--r"
              x1="128" y1="67" x2="128" y2="93" stroke="#4a3b32" stroke-width="1.4"/>
        <line class="mplayer__reel-spoke mplayer__reel-spoke--r"
              x1="115" y1="80" x2="141" y2="80" stroke="#4a3b32" stroke-width="1.4"/>
        <!-- Parafusos nos cantos -->
        <circle cx="22" cy="30" r="5" fill="#ead7ae" stroke="#4a3b32" stroke-width="1.4"/>
        <circle cx="178" cy="30" r="5" fill="#ead7ae" stroke="#4a3b32" stroke-width="1.4"/>
        <circle cx="22" cy="112" r="5" fill="#ead7ae" stroke="#4a3b32" stroke-width="1.4"/>
        <circle cx="178" cy="112" r="5" fill="#ead7ae" stroke="#4a3b32" stroke-width="1.4"/>
        <!-- Texto "Nossa música" no rótulo -->
        <text x="100" y="48" font-family="'Patrick Hand','Comic Sans MS',cursive"
              font-size="9.5" fill="#7a6a5e" text-anchor="middle">Nossa música</text>
        <!-- Detalhe rabiscado no canto direito do rótulo -->
        <text x="162" y="95" font-family="'Patrick Hand','Comic Sans MS',cursive"
              font-size="7" fill="#c9ad86" text-anchor="end">♡ nós</text>
      </svg>
    </div>

    <!-- Bilhete de papel com controles -->
    <div class="mplayer__note">
      <!-- Fita adesiva no topo do bilhete -->
      <span class="mplayer__note-tape" aria-hidden="true"></span>
      <!-- Clipe de papel -->
      <svg class="mplayer__note-clip" viewBox="0 0 24 60" aria-hidden="true" focusable="false">
        <path d="M15.5 14v30a4.5 4.5 0 0 1-9 0V9.5a6.5 6.5 0 0 1 13 0V47a8.5 8.5 0 0 1-17 0V18"
              fill="none" stroke="#a3a09c" stroke-width="2.2" stroke-linecap="round"/>
      </svg>

      <!-- Título da seção -->
      <p class="mplayer__label">Nossa música 🎵</p>

      <!-- Nome da faixa e artista -->
      <p class="mplayer__track-title" id="mplayer-title"></p>
      <p class="mplayer__track-artist" id="mplayer-artist"></p>

      <!-- Barra de progresso -->
      <div class="mplayer__progress-wrap">
        <input class="mplayer__progress" id="mplayer-progress" type="range"
               min="0" max="100" value="0" step="0.1"
               aria-label="Progresso da música"/>
        <!-- Tempo -->
        <div class="mplayer__times">
          <span class="mplayer__time" id="mplayer-current">0:00</span>
          <span class="mplayer__time" id="mplayer-duration">0:00</span>
        </div>
      </div>

      <!-- Controles -->
      <div class="mplayer__controls">
        <button class="mplayer__btn" id="mplayer-prev" type="button" aria-label="Música anterior">
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M19 5v14M5 12l9-7v14z"
                  fill="none" stroke="currentColor" stroke-width="1.9"
                  stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>

        <button class="mplayer__btn mplayer__btn--play" id="mplayer-play" type="button" aria-label="Reproduzir">
          <!-- Ícone play (coração com seta) — trocado por JS -->
          <svg class="mplayer__icon-play" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M12 21C7 17.5 3.5 14 3.5 9.5 3.5 7 5.5 5 8 5c1.8 0 3.2 1 4 2.5C12.8 6 14.2 5 16 5c2.5 0 4.5 2 4.5 4.5 0 4.5-3.5 8-8.5 11.5z"
                  fill="currentColor" stroke="currentColor" stroke-width="1.4"
                  stroke-linejoin="round"/>
          </svg>
          <svg class="mplayer__icon-pause" viewBox="0 0 24 24" aria-hidden="true" focusable="false" hidden>
            <rect x="6" y="4" width="4" height="16" rx="1.5" fill="currentColor"/>
            <rect x="14" y="4" width="4" height="16" rx="1.5" fill="currentColor"/>
          </svg>
        </button>

        <button class="mplayer__btn" id="mplayer-next" type="button" aria-label="Próxima música">
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M5 5v14M19 12L10 5v14z"
                  fill="none" stroke="currentColor" stroke-width="1.9"
                  stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>

        <button class="mplayer__btn mplayer__btn--mute" id="mplayer-mute" type="button" aria-label="Silenciar">
          <svg class="mplayer__icon-sound" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M11 5L6 9H3v6h3l5 4V5zM15.5 8.5a5 5 0 0 1 0 7M18.5 6a9 9 0 0 1 0 12"
                  fill="none" stroke="currentColor" stroke-width="1.7"
                  stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <svg class="mplayer__icon-mute" viewBox="0 0 24 24" aria-hidden="true" focusable="false" hidden>
            <path d="M11 5L6 9H3v6h3l5 4V5zM17 9l4 6M21 9l-4 6"
                  fill="none" stroke="currentColor" stroke-width="1.7"
                  stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
      </div>

      <!-- Convite sutil quando pausado -->
      <p class="mplayer__hint" id="mplayer-hint" aria-live="polite">♪ toque play para ouvir ♪</p>
    </div>
  `;

  document.body.appendChild(player);

  /* ============================================================
     Referências aos elementos
     ============================================================ */
  const audio      = player.querySelector('.mplayer__audio');
  const cassette   = player.querySelector('.mplayer__cassette');
  const prevBtn    = player.querySelector('#mplayer-prev');
  const playBtn    = player.querySelector('#mplayer-play');
  const nextBtn    = player.querySelector('#mplayer-next');
  const muteBtn    = player.querySelector('#mplayer-mute');
  const progress   = player.querySelector('#mplayer-progress');
  const titleEl    = player.querySelector('#mplayer-title');
  const artistEl   = player.querySelector('#mplayer-artist');
  const currentEl  = player.querySelector('#mplayer-current');
  const durationEl = player.querySelector('#mplayer-duration');
  const hintEl     = player.querySelector('#mplayer-hint');
  const iconPlay   = player.querySelector('.mplayer__icon-play');
  const iconPause  = player.querySelector('.mplayer__icon-pause');
  const iconSound  = player.querySelector('.mplayer__icon-sound');
  const iconMute   = player.querySelector('.mplayer__icon-mute');
  const reelL      = player.querySelector('.mplayer__reel--l');
  const reelR      = player.querySelector('.mplayer__reel--r');
  const spokesL    = player.querySelectorAll('.mplayer__reel-spoke--l');
  const spokesR    = player.querySelectorAll('.mplayer__reel-spoke--r');

  /* ============================================================
     Helpers
     ============================================================ */
  function formatTime(seconds) {
    if (!isFinite(seconds) || isNaN(seconds)) return '0:00';
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  }

  function loadTrack(index, autoplay) {
    const track = PLAYLIST[index];
    if (!track) return;
    titleEl.textContent = track.title;
    artistEl.textContent = track.artist;
    audio.src = track.src;
    currentEl.textContent = '0:00';
    durationEl.textContent = '0:00';
    // 0.1 em vez de 0 para o thumb não ultrapassar a borda do bilhete
    progress.value = 0.1;
    progress.style.setProperty('--pct', '0%');
    if (autoplay) {
      audio.play().catch(() => {}); // navegador pode bloquear; silencia o erro
    }
  }

  function setPlaying(playing) {
    isPlaying = playing;
    iconPlay.hidden = playing;
    iconPause.hidden = !playing;
    playBtn.setAttribute('aria-label', playing ? 'Pausar' : 'Reproduzir');
    hintEl.hidden = playing;
    // Carretéis giram só quando tocando
    [reelL, reelR, ...spokesL, ...spokesR].forEach((el) => {
      el.style.animationPlayState = playing ? 'running' : 'paused';
    });
    player.classList.toggle('is-playing', playing);
  }

  function setMuted(muted) {
    isMuted = muted;
    audio.muted = muted;
    iconSound.hidden = muted;
    iconMute.hidden = !muted;
    muteBtn.setAttribute('aria-label', muted ? 'Reativar som' : 'Silenciar');
  }

  /* ============================================================
     Carrega a primeira faixa (sem tocar)
     ============================================================ */
  loadTrack(0, false);

  /* ============================================================
     Eventos do áudio
     ============================================================ */
  audio.addEventListener('timeupdate', () => {
    if (!audio.duration) return;
    const pct = (audio.currentTime / audio.duration) * 100;
    progress.value = pct;
    progress.style.setProperty('--pct', pct.toFixed(2) + '%');
    currentEl.textContent = formatTime(audio.currentTime);
  });

  audio.addEventListener('loadedmetadata', () => {
    durationEl.textContent = formatTime(audio.duration);
    player.classList.add('is-loaded');
  });

  audio.addEventListener('play', () => setPlaying(true));
  audio.addEventListener('pause', () => setPlaying(false));
  audio.addEventListener('ended', () => {
    // Avança para a próxima faixa ou reinicia a playlist
    currentIndex = (currentIndex + 1) % PLAYLIST.length;
    loadTrack(currentIndex, true);
  });

  audio.addEventListener('error', () => {
    hintEl.textContent = '♪ arquivo não encontrado ♪';
    hintEl.hidden = false;
  });

  /* ============================================================
     Abrir / fechar o bilhete (toggle na fita)
     ============================================================ */
  function setOpen(open) {
    isOpen = open;
    player.classList.toggle('is-open', open);
    cassette.setAttribute('aria-expanded', String(open));
    cassette.setAttribute('aria-label', open ? 'Fechar player de música' : 'Abrir player de música');
  }

  cassette.addEventListener('click', () => setOpen(!isOpen));
  cassette.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setOpen(!isOpen); }
  });

  /* ============================================================
     Controles
     ============================================================ */
  playBtn.addEventListener('click', () => {
    if (audio.paused) {
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  });

  prevBtn.addEventListener('click', () => {
    // Se passou mais de 3s, recomeça a faixa; caso contrário, volta uma
    if (audio.currentTime > 3) {
      audio.currentTime = 0;
    } else {
      currentIndex = (currentIndex - 1 + PLAYLIST.length) % PLAYLIST.length;
      loadTrack(currentIndex, isPlaying);
    }
  });

  nextBtn.addEventListener('click', () => {
    currentIndex = (currentIndex + 1) % PLAYLIST.length;
    loadTrack(currentIndex, isPlaying);
  });

  muteBtn.addEventListener('click', () => setMuted(!isMuted));

  progress.addEventListener('input', () => {
    if (audio.duration) {
      audio.currentTime = (progress.value / 100) * audio.duration;
    }
  });

  /* ============================================================
     Minimizar / expandir  — removido: agora é o clique na fita
     ============================================================ */

  /* ============================================================
     Esconde o player enquanto a tela de senha está aberta,
     mostra após o desbloqueio
     ============================================================ */
  player.hidden = true;
  document.addEventListener('scrapbook:unlocked', () => {
    player.hidden = false;
  });

  // Expõe para main.js poder disparar o evento
  window.MusicPlayer = { show: () => { player.hidden = false; } };
})();
