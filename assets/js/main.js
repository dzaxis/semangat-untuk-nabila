/* ==========================================================
   Untuk Nabila Salsa Oktrino — logika kartu ucapan romantis
   Statis murni (HTML/CSS/JS): siap deploy ke GitHub Pages.
   ========================================================== */
(function () {
  'use strict';

  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Tanggal Bahasa Indonesia ---------- */
  var hariID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  var bulanID = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
                 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  var sekarang = new Date();
  var tanggalteks = hariID[sekarang.getDay()] + ', ' + sekarang.getDate() + ' ' +
                    bulanID[sekarang.getMonth()] + ' ' + sekarang.getFullYear();
  document.querySelectorAll('.tanggal-otomatis').forEach(function (el) {
    el.textContent = tanggalteks;
  });

  /* ---------- Musik romantis via WebAudio (tanpa file MP3) ---------- */
  var Music = {
    ctx: null, master: null, timer: null, step: 0, playing: false,
    // Melodi pentatonik lembut di atas progresi C - Am - F - G (16 langkah per loop x2)
    melodi: [72,76,79,76, 81,79,76,74, 77,81,79,77, 79,76,74,71,
             72,76,79,76, 84,79,76,74, 77,76,74,71, 72,0,76,0],
    bass: [48, 45, 41, 43],
    freq: function (midi) { return 440 * Math.pow(2, (midi - 69) / 12); },
    siapkan: function () {
      if (this.ctx) return;
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      var filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass'; filter.frequency.value = 2200;
      this.master = this.ctx.createGain(); this.master.gain.value = 0.22;
      filter.connect(this.master); this.master.connect(this.ctx.destination);
      this.filter = filter;
      // Echo lembut agar terdengar seperti piano di ruangan hangat
      var delay = this.ctx.createDelay(); delay.delayTime.value = 0.28;
      var fb = this.ctx.createGain(); fb.gain.value = 0.22;
      var wet = this.ctx.createGain(); wet.gain.value = 0.25;
      filter.connect(delay); delay.connect(fb); fb.connect(delay);
      delay.connect(wet); wet.connect(this.master);
    },
    nada: function (midi, vol, dur) {
      if (!this.ctx || !midi) return;
      var t = this.ctx.currentTime;
      var osc = this.ctx.createOscillator();
      osc.type = 'triangle'; osc.frequency.value = this.freq(midi);
      var g = this.ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(g); g.connect(this.filter);
      osc.start(t); osc.stop(t + dur + 0.05);
    },
    langkah: function () {
      var i = this.step % this.melodi.length;
      this.nada(this.melodi[i], 0.55, 1.4);
      if (i % 8 === 0) this.nada(this.bass[(i / 8) % 4 | 0], 0.5, 2.6);
      if (i % 8 === 4) this.nada(this.bass[(i / 8) % 4 | 0] + 7, 0.3, 1.8);
      this.step++;
    },
    putar: function () {
      this.siapkan();
      if (!this.ctx) return Promise.reject(new Error('Audio tidak didukung'));
      if (this.ctx.state === 'suspended') this.ctx.resume();
      if (this.playing) return Promise.resolve();
      this.playing = true;
      this.langkah();
      this.timer = setInterval(this.langkah.bind(this), 430);
      return Promise.resolve();
    },
    jeda: function () {
      this.playing = false;
      clearInterval(this.timer);
    }
  };

  var btnMusik = document.getElementById('btnMusik');
  function perbaruiTombolMusik() {
    btnMusik.classList.toggle('memutar', Music.playing);
    btnMusik.querySelector('.music-ico').textContent = Music.playing ? '🎵' : '🔇';
    btnMusik.setAttribute('aria-label', Music.playing ? 'Matikan musik' : 'Putar musik');
  }
  btnMusik.addEventListener('click', function () {
    if (Music.playing) { Music.jeda(); }
    else { Music.putar().catch(function () {}); }
    perbaruiTombolMusik();
  });

  /* ---------- Kanvas kelopak bunga + ledakan hati ---------- */
  var canvas = document.getElementById('petalsCanvas');
  var ctx2d = canvas.getContext('2d');
  var W = 0, H = 0, kelopak = [], ledakan = [];
  function ukuranCanvas() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  ukuranCanvas();
  window.addEventListener('resize', ukuranCanvas);

  function buatKelopak() {
    return {
      x: Math.random() * W, y: Math.random() * -H,
      r: 5 + Math.random() * 8,
      speedY: 0.4 + Math.random() * 0.9,
      goyang: Math.random() * Math.PI * 2,
      kecepatanGoyang: 0.008 + Math.random() * 0.02,
      rotasi: Math.random() * Math.PI * 2
    };
  }
  for (var k = 0; k < 26; k++) {
    var kp = buatKelopak();
    kp.y = Math.random() * H;
    kelopak.push(kp);
  }
  function gambarKelopak(p) {
    ctx2d.save();
    ctx2d.translate(p.x, p.y); ctx2d.rotate(p.rotasi);
    ctx2d.fillStyle = 'rgba(255,143,163,0.55)';
    ctx2d.beginPath();
    ctx2d.moveTo(0, -p.r);
    ctx2d.bezierCurveTo(p.r, -p.r * 0.4, p.r * 0.6, p.r * 0.7, 0, p.r);
    ctx2d.bezierCurveTo(-p.r * 0.6, p.r * 0.7, -p.r, -p.r * 0.4, 0, -p.r);
    ctx2d.fill();
    ctx2d.restore();
  }
  function gambarHati(x, y, s, a) {
    ctx2d.save();
    ctx2d.translate(x, y); ctx2d.globalAlpha = a;
    ctx2d.fillStyle = '#C9184A';
    ctx2d.beginPath();
    ctx2d.moveTo(0, s * 0.35);
    ctx2d.bezierCurveTo(s * 0.9, -s * 0.35, s * 0.45, -s * 1.05, 0, -s * 0.45);
    ctx2d.bezierCurveTo(-s * 0.45, -s * 1.05, -s * 0.9, -s * 0.35, 0, s * 0.35);
    ctx2d.fill();
    ctx2d.restore();
  }
  function animasi() {
    ctx2d.clearRect(0, 0, W, H);
    if (!reducedMotion) {
      kelopak.forEach(function (p) {
        p.y += p.speedY; p.goyang += p.kecepatanGoyang;
        p.x += Math.sin(p.goyang) * 0.8; p.rotasi += 0.01;
        if (p.y > H + 20) { var baru = buatKelopak(); kelopak[kelopak.indexOf(p)] = baru; }
        gambarKelopak(p);
      });
    }
    ledakan = ledakan.filter(function (b) { return b.a > 0; });
    ledakan.forEach(function (b) {
      b.x += b.vx; b.y += b.vy; b.vy += 0.045; b.a -= 0.012;
      gambarHati(b.x, b.y, b.s, Math.max(b.a, 0));
    });
    requestAnimationFrame(animasi);
  }
  requestAnimationFrame(animasi);

  function ledakanHati(x, y, jumlah) {
    if (reducedMotion) return;
    jumlah = jumlah || 26;
    for (var i = 0; i < jumlah; i++) {
      var sudut = Math.random() * Math.PI * 2;
      var kecepatan = 1.2 + Math.random() * 3.4;
      ledakan.push({
        x: x, y: y,
        vx: Math.cos(sudut) * kecepatan,
        vy: Math.sin(sudut) * kecepatan - 1.6,
        s: 7 + Math.random() * 8, a: 1
      });
    }
  }
  function ledakanDiTengah(jumlah) {
    ledakanHati(window.innerWidth / 2, window.innerHeight / 3, jumlah);
  }

  /* ---------- Buka amplop ---------- */
  var overlay = document.getElementById('envelopeOverlay');
  var konten = document.getElementById('kontenUtama');
  document.getElementById('btnBukaSurat').addEventListener('click', function (ev) {
    overlay.classList.add('terbuka');
    konten.hidden = false;
    Music.putar().then(perbaruiTombolMusik).catch(perbaruiTombolMusik);
    ledakanHati(ev.clientX || W / 2, ev.clientY || H / 2, 40);
    setTimeout(function () { overlay.remove(); }, 800);
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  });

  /* ---------- Animasi masuk saat scroll ---------- */
  var pengamat = new IntersectionObserver(function (entri) {
    entri.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('tampil'); pengamat.unobserve(e.target); }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('main section, main .hero, main .penutup').forEach(function (el) {
    el.classList.add('reveal'); pengamat.observe(el);
  });

  /* ---------- Alasan acak ---------- */
  var alasan = [
    'Karena senyummu adalah hal pertama yang ingin kulihat setiap pagi.',
    'Karena tidak ada yang bisa menggantikan tawamu di hari-hariku.',
    'Karena rumah terasa sepi saat kamu tidak sehat.',
    'Karena pelukanmu adalah tempat pulang paling hangat.',
    'Karena aku masih punya banyak cerita yang ingin kubagikan padamu.',
    'Karena dunia terasa lebih indah saat kamu tersenyum.',
    'Karena aku belum sempat membelikanmu bunga favoritmu.',
    'Karena aku rindu mendengar suaramu bercerita tanpa henti.',
    'Karena kita masih punya banyak janji yang belum terpenuhi.',
    'Karena kamu adalah alasan aku selalu ingin menjadi lebih baik.',
    'Karena setiap doaku selalu menyebut namamu paling pertama.',
    'Karena sehatmu adalah bahagiaku juga.',
    'Karena aku ingin segera mengajakmu jalan-jalan lagi.',
    'Karena tidak ada orang lain yang bisa membuatku sebahagia ini.',
    'Karena kamu adalah bunga di taman hidupku, Nabila.'
  ];
  var nomorAlasan = 1, alasanTerakhir = 0;
  var teksAlasan = document.getElementById('teksAlasan');
  var elNomor = document.getElementById('nomorAlasan');
  var kartuAlasan = document.getElementById('kartuAlasan');
  document.getElementById('btnAlasan').addEventListener('click', function (ev) {
    var pilih;
    do { pilih = Math.floor(Math.random() * alasan.length); } while (pilih === alasanTerakhir);
    alasanTerakhir = pilih;
    nomorAlasan++;
    teksAlasan.textContent = alasan[pilih];
    elNomor.textContent = nomorAlasan;
    kartuAlasan.classList.remove('berubah');
    void kartuAlasan.offsetWidth;
    kartuAlasan.classList.add('berubah');
    ledakanHati(ev.clientX, ev.clientY, 20);
  });

  /* ---------- Peluk virtual ---------- */
  var jumlahPeluk = 0;
  function kirimPeluk(ev) {
    jumlahPeluk++;
    document.getElementById('jumlahPeluk').textContent = jumlahPeluk;
    if (ev && ev.clientX) ledakanHati(ev.clientX, ev.clientY, 24);
    var elPeluk = document.getElementById('jumlahPeluk');
    if (jumlahPeluk === 10) elPeluk.parentElement.innerHTML = '<span id="jumlahPeluk">10</span> peluk hangat sudah terkirim — kamu sangat dicintai, Nabila ♥';
    if (jumlahPeluk === 25) elPeluk.parentElement.innerHTML = '<span id="jumlahPeluk">25</span> peluk! Baiklah, aku akan memelukmu terus sampai kamu sembuh ♥';
  }
  document.getElementById('btnPelukHero').addEventListener('click', kirimPeluk);

  /* ---------- Janji setelah sembuh ---------- */
  var daftarJanji = document.getElementById('daftarJanji');
  var janjiPesan = document.getElementById('janjiPesan');
  daftarJanji.addEventListener('change', function (ev) {
    var tercentang = daftarJanji.querySelectorAll('input:checked').length;
    var total = daftarJanji.querySelectorAll('input').length;
    if (tercentang === 0) janjiPesan.textContent = '';
    else if (tercentang === total) {
      janjiPesan.textContent = 'Semua janji itu akan kutepati begitu kamu sembuh. Janji ♥';
      var r = daftarJanji.getBoundingClientRect();
      ledakanHati(r.left + r.width / 2, r.top + 120, 45);
    } else {
      janjiPesan.textContent = tercentang + ' janji sudah kamu pilih. Aku catat semuanya, ya ♥';
    }
    if (ev.target.checked) {
      var b = ev.target.closest('.janji-item').getBoundingClientRect();
      ledakanHati(b.left + 24, b.top + b.height / 2, 10);
    }
  });

  /* ---------- Buku tamu (localStorage, karena GitHub Pages statis) ---------- */
  var KUNCI = 'doaUntukNabila';
  var pesanSeed = [
    { nama: 'Dia yang menyayangimu', pesan: 'Semoga Allah lekas sembuhkan Nabila, kembalikan senyumnya, dan jadikan sakit ini penghapus dosa serta penambah cinta.', waktu: 'Hari ini' },
    { nama: 'Sahabat Nabila', pesan: 'Cepat sembuh ya, Nabila! Kita masih punya banyak rencana seru yang menunggu.', waktu: 'Hari ini' }
  ];
  function ambilDoaTersimpan() {
    try { return JSON.parse(localStorage.getItem(KUNCI)) || []; }
    catch (e) { return []; }
  }
  function escapeHTML(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  var daftarPesan = document.getElementById('daftarPesan');
  function renderPesan() {
    var semua = ambilDoaTersimpan().concat(pesanSeed);
    daftarPesan.innerHTML = semua.map(function (p) {
      return '<article class="pesan-card">' +
             '<p class="pesan-teks">&ldquo;' + escapeHTML(p.pesan) + '&rdquo;</p>' +
             '<p class="pesan-meta">&mdash; ' + escapeHTML(p.nama) + ' <span>&middot; ' + escapeHTML(p.waktu || '') + '</span></p>' +
             '</article>';
    }).join('');
  }
  renderPesan();

  var formBuku = document.getElementById('formBukuTamu');
  var bukuInfo = document.getElementById('bukuInfo');
  formBuku.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var nama = document.getElementById('inputNama').value.trim();
    var pesan = document.getElementById('inputPesan').value.trim();
    if (!nama || !pesan) return;
    var tersimpan = ambilDoaTersimpan();
    tersimpan.unshift({
      nama: nama, pesan: pesan.slice(0, 300),
      waktu: sekarang.getDate() + ' ' + bulanID[sekarang.getMonth()] + ' ' + sekarang.getFullYear()
    });
    try { localStorage.setItem(KUNCI, JSON.stringify(tersimpan)); } catch (e) {}
    renderPesan();
    formBuku.reset();
    bukuInfo.textContent = 'Doamu sudah kusimpan. Terima kasih sudah menyayangi Nabila ♥';
    var r = formBuku.getBoundingClientRect();
    ledakanHati(r.left + r.width / 2, r.top + 60, 30);
  });

  /* ---------- Tombol putar musik di penutup ---------- */
  document.getElementById('btnUlangi').addEventListener('click', function (ev) {
    Music.putar().then(perbaruiTombolMusik).catch(perbaruiTombolMusik);
    ledakanHati(ev.clientX, ev.clientY, 30);
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  });

  /* ---------- Jejak hati dari sentuhan/kursor ---------- */
  if (!reducedMotion && window.matchMedia('(pointer: fine)').matches) {
    var terakhir = 0;
    document.addEventListener('pointermove', function (ev) {
      var kini = Date.now();
      if (kini - terakhir < 140) return;
      terakhir = kini;
      var hati = document.createElement('span');
      hati.className = 'cursor-heart';
      hati.textContent = '♥';
      hati.style.left = (ev.clientX + (Math.random() * 16 - 8)) + 'px';
      hati.style.top = ev.clientY + 'px';
      document.body.appendChild(hati);
      setTimeout(function () { hati.remove(); }, 1000);
    });
  }
})();
