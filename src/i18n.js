/* All page copy in English and Indonesian. Keys are referenced from the
   templates as data-i18n="section.key" and read with get(t, "section.key").
   Copy comes from ais-product; the newer strings (hero sea card, live
   track, FAQ) only restate facts that already exist there. */

export const translations = {
  en: {
    meta: {
      title: "AIS ITS: Automatic Identification System for Vessel Monitoring",
    },
    nav: {
      home: "Home",
      about: "About",
      workflow: "Workflow",
      track: "Live track",
      features: "Features",
      faq: "FAQ",
      contact: "Contact",
      cta: "See how it works",
      open: "Open menu",
      close: "Close menu",
    },
    hero: {
      kicker: "AIS ITS",
      label: "Automatic Identification System, ITS Surabaya",
      headline: "Track vessel movement, anywhere, anytime",
      explore: "Explore the map",
      exploreClose: "Close map",
      exploreHint: "Drag to move around. Scroll or use + and − to zoom.",
      zoomIn: "Zoom in",
      zoomOut: "Zoom out",
      zoomReset: "Reset view",
      title: "Track vessel movement accurately, anywhere, anytime.",
      subtitle:
        "A maritime monitoring and research platform developed at ITS to transform vessel data into actionable information for safer maritime operations",
      button: "See How It Works",
      secondary: "About AIS ITS",
    },
    seaMap: {
      pipeline: "Subsea pipeline",
      anchorage: "Anchorage",
      bridge: "Suramadu Bridge",
    },
    seaCard: {
      aria: "Live vessel card, illustrative data",
      live: "LIVE AIS",
      ping: "Last AIS ping",
      hint: "Click a vessel to track it, click anywhere to close · illustrative data",
      track: "Track vessel",
      close: "Close vessel card",
    },
    vesselCard: {
      ariaLabel: "Example vessel information interface, illustrative data",
      badge: "ILLUSTRATIVE",
      note: "Example of the vessel data AIS ITS can work with.",
      fields: {
        speed: "Speed",
        course: "Course",
        destination: "Destination",
        position: "Position",
      },
    },
    workflow: {
      label: "FROM SIGNAL TO INSIGHT",
      title: "How AIS ITS turns vessel data into maritime information.",
      support: "From vessel signals to actionable maritime information.",
      steps: [
        {
          title: "Vessel Data",
          description:
            "The AIS transponder transmits the vessel's position, speed, course, and identity.",
        },
        {
          title: "Data Received",
          description:
            "The AIS signal is received by coastal stations or satellites.",
        },
        {
          title: "Data Processed",
          description:
            "AIS ITS servers process, analyze, and store the received data.",
        },
        {
          title: "Maritime Information",
          description:
            "Users can monitor vessel positions, routes, and other important information.",
        },
      ],
    },
    about: {
      video: {
        button: "Watch the AIS ITS profile video",
        title: "AIS ITS profile video",
        description: "An introduction to AIS ITS, on YouTube.",
      },
      headline:
        "AIS ITS watches ship traffic so anchors don’t land on subsea pipelines.",
      description:
        "AIS ITS is a vessel monitoring and early warning platform built at Institut Teknologi Sepuluh Nopember (ITS). It reads the AIS signals ships broadcast, maps them, and alerts operators when a vessel stops over pipelines, cables or offshore platforms.",
      facts: [
        { k: "AIS receiver at ITS since", v: "2007" },
        { k: "Receiver range", v: "About 100 km" },
        { k: "Vessel position logged", v: "Every 10 seconds" },
        { k: "In use at", v: "Oil and gas companies" },
      ],
      source: "Figures reported by ITS News, 2017–2023.",
    },
    track: {
      label: "REAL-TIME VESSEL MONITORING",
      title: "Every ping becomes a position on the map.",
      caption:
        "Displays live vessel positions, routes, and movement on the AIS map for continuous maritime monitoring.",
      scrollHint: "Scroll to follow the vessel",
      hud: "AIS LIVE TRACK",
      card: {
        speed: "Speed over ground",
        course: "Course",
        history: "Speed history",
        eta: "ETA Tanjung Perak",
        dist: "Distance to port",
        position: "Position",
        log: "Event log",
      },
      events: [
        {
          short: "Signal",
          full: "AIS signal acquired",
        },
        {
          short: "Strait",
          full: "Entered Madura Strait",
        },
        {
          short: "Pipeline",
          full: "EWS · Subsea pipeline ahead",
        },
        {
          short: "Port zone",
          full: "Entered port geofence",
        },
        {
          short: "Moored",
          full: "Moored at Tanjung Perak",
        },
      ],
    },
    fitur: {
      stackLabel: "AIS ITS platform features",
      openFull: "Open full screenshot",
      swipeHint:
        "Drag sideways or click a card to bring it forward. Click the front card to see it full size.",
      label: "MARITIME INTELLIGENCE",
      headline: "See AIS ITS in action.",
      support:
        "Explore the systems developed to turn vessel data into practical maritime information.",
      close: "Close",
      items: [
        {
          title: "Real-Time Vessel Monitoring",
          description:
            "Displays live vessel positions, routes, and movement on the AIS map for continuous maritime monitoring.",
        },
        {
          title: "Early Warning System",
          description:
            "Alerts vessels approaching hazardous areas, subsea pipelines, offshore platforms, or during anchor deployment.",
        },
        {
          title: "Maritime Geofencing",
          description:
            "Creates virtual boundaries around monitored waters and flags vessels that enter or leave a designated zone.",
        },
        {
          title: "Vessel Tracking",
          description:
            "Collects AIS data from sources such as AISHUB, IPSWITCH, and LAPAN to store historical vessel movement.",
        },
        {
          title: "Vessel Density Heatmap",
          description:
            "Visualizes vessel density across monitored waters to reveal traffic patterns and busy shipping lanes over time.",
        },
        {
          title: "Speed Monitoring",
          description:
            "Tracks vessel speed and speed history to help flag vessels moving outside safe or expected limits.",
        },
        {
          title: "Maritime Weather Intelligence",
          description:
            "Overlays maritime weather conditions such as wind and waves onto the monitoring view to support safer voyage decisions.",
        },
      ],
      screencasts: [
        {
          title: "Copernicus Wave",
          description:
            "Wave visualization in the Global Copernicus Marine interface.",
        },
        {
          title: "Copernicus Wind",
          description:
            "Wind speed visualization in the Global Copernicus Marine interface.",
        },
        {
          title: "WindyMap Wind",
          description: "Wind visualization using the WindyMap interface.",
        },
      ],
    },
    faq: {
      label: "FAQ",
      title: "Questions about AIS ITS",
      items: [
        {
          q: "What is AIS ITS?",
          a: "AIS ITS is a maritime monitoring and research platform developed at Institut Teknologi Sepuluh Nopember (ITS), designed to collect, process, and visualize AIS data for maritime safety, analysis, and research.",
        },
        {
          q: "Where does the AIS data come from?",
          a: "AIS transponders on vessels transmit position, speed, course, and identity. The signal is received by coastal stations or satellites, and AIS ITS collects data from sources such as AISHUB, IPSWITCH, and LAPAN.",
        },
        {
          q: "What does the Early Warning System alert on?",
          a: "It alerts vessels approaching hazardous areas, subsea pipelines, offshore platforms, or during anchor deployment.",
        },
        {
          q: "Is the vessel data on this page live?",
          a: "No. The vessel card and the moving vessel on this page use illustrative data that shows the kind of information AIS ITS works with.",
        },
        {
          q: "How can I collaborate with AIS ITS?",
          a: "Whether you are interested in AIS research, vessel monitoring, or collaboration, email aisits@its.ac.id. The team is based at Kampus ITS, Surabaya.",
        },
      ],
    },
    contact: {
      label: "LET'S CONNECT",
      headline: "Have a question about AIS ITS?",
      support:
        "Whether you're interested in AIS research, vessel monitoring, collaboration, or learning more about the system, we'd be glad to hear from you.",
      location: "Kampus ITS, Surabaya",
      emailCta: "Email AIS ITS",
    },
    footer: {
      explore: "EXPLORE",
      contact: "CONTACT",
      backToTop: "Back to top",
      description:
        "Maritime technology solution based on the Automatic Identification System for vessel monitoring, data analysis, and maritime research.",
      its: "Institut Teknologi Sepuluh Nopember",
    },
    floating: {
      copied: "Email copied!",
      contact: "Contact",
    },
  },
  id: {
    meta: {
      title: "AIS ITS: Automatic Identification System untuk Pemantauan Kapal",
    },
    nav: {
      home: "Home",
      about: "Tentang",
      workflow: "Alur sistem",
      track: "Pelacakan",
      features: "Fitur",
      faq: "FAQ",
      contact: "Kontak",
      cta: "Lihat cara kerjanya",
      open: "Buka menu",
      close: "Tutup menu",
    },
    hero: {
      kicker: "AIS ITS",
      label: "Automatic Identification System, ITS Surabaya",
      headline: "Pantau pergerakan kapal, di mana pun, kapan pun",
      explore: "Jelajahi peta",
      exploreClose: "Tutup peta",
      exploreHint:
        "Geser untuk berpindah. Scroll atau pakai + dan − untuk zoom.",
      zoomIn: "Perbesar",
      zoomOut: "Perkecil",
      zoomReset: "Kembalikan tampilan",
      title: "Pantau pergerakan kapal secara akurat, di mana pun, kapan pun.",
      subtitle:
        "Platform pemantauan dan riset maritim yang dikembangkan di ITS untuk mengubah data kapal menjadi informasi yang dapat ditindaklanjuti demi operasi maritim yang lebih aman",
      button: "Lihat Cara Kerjanya",
      secondary: "Tentang AIS ITS",
    },
    seaMap: {
      pipeline: "Pipa bawah laut",
      anchorage: "Area labuh",
      bridge: "Jembatan Suramadu",
    },
    seaCard: {
      aria: "Kartu kapal live, data ilustratif",
      live: "AIS LIVE",
      ping: "Sinyal AIS terakhir",
      hint: "Klik kapal untuk melacaknya, klik di mana saja untuk menutup · data ilustratif",
      track: "Lacak kapal",
      close: "Tutup kartu kapal",
    },
    vesselCard: {
      ariaLabel: "Contoh antarmuka informasi kapal, data ilustratif",
      badge: "ILUSTRATIF",
      note: "Contoh data kapal yang dapat dikelola AIS ITS",
      fields: {
        speed: "Kecepatan",
        course: "Haluan",
        destination: "Tujuan",
        position: "Posisi",
      },
    },
    workflow: {
      label: "DARI SINYAL MENJADI WAWASAN",
      title: "Bagaimana AIS ITS mengubah data kapal menjadi informasi maritim.",
      support:
        "Dari sinyal kapal menjadi informasi maritim yang dapat ditindaklanjuti.",
      steps: [
        {
          title: "Data Kapal",
          description:
            "Transponder AIS di kapal mengirimkan informasi seperti posisi, kecepatan, arah, dan identitas kapal.",
        },
        {
          title: "Data Diterima",
          description:
            "Data AIS diterima oleh stasiun pantai maupun satelit yang menangkap sinyal dari kapal.",
        },
        {
          title: "Data Diolah",
          description:
            "Server AIS ITS mengolah data yang diterima untuk analisis, penyimpanan, dan pemantauan.",
        },
        {
          title: "Informasi Maritim",
          description:
            "Pengguna dapat melihat posisi kapal, riwayat perjalanan, dan informasi penting lainnya melalui sistem.",
        },
      ],
    },
    about: {
      video: {
        button: "Tonton video profil AIS ITS",
        title: "Video profil AIS ITS",
        description: "Perkenalan AIS ITS, di YouTube.",
      },
      headline:
        "AIS ITS memantau lalu lintas kapal agar jangkar tidak jatuh di atas pipa bawah laut.",
      description:
        "AIS ITS adalah platform pemantauan kapal dan peringatan dini yang dikembangkan di Institut Teknologi Sepuluh Nopember (ITS). Sistem ini membaca sinyal AIS yang dipancarkan kapal, memetakannya, dan memperingatkan operator saat kapal berhenti di atas pipa, kabel, atau anjungan lepas pantai.",
      facts: [
        { k: "Penerima AIS di ITS sejak", v: "2007" },
        { k: "Jangkauan penerima", v: "Sekitar 100 km" },
        { k: "Posisi kapal tercatat", v: "Setiap 10 detik" },
        { k: "Dipakai oleh", v: "Perusahaan migas" },
      ],
      source: "Angka dari ITS News, 2017–2023.",
    },
    track: {
      label: "PEMANTAUAN KAPAL REAL-TIME",
      title: "Setiap sinyal menjadi posisi di peta.",
      caption:
        "Menampilkan posisi, rute, dan pergerakan kapal secara real-time pada peta AIS untuk pemantauan maritim yang berkelanjutan.",
      scrollHint: "Gulir untuk mengikuti kapal",
      hud: "PELACAKAN AIS LIVE",
      card: {
        speed: "Kecepatan",
        course: "Haluan",
        history: "Riwayat kecepatan",
        eta: "ETA Tanjung Perak",
        dist: "Jarak ke pelabuhan",
        position: "Posisi",
        log: "Log peristiwa",
      },
      events: [
        {
          short: "Sinyal",
          full: "Sinyal AIS diterima",
        },
        {
          short: "Selat",
          full: "Memasuki Selat Madura",
        },
        {
          short: "Pipa",
          full: "EWS · Pipa bawah laut di depan",
        },
        {
          short: "Zona pelabuhan",
          full: "Memasuki geofence pelabuhan",
        },
        {
          short: "Sandar",
          full: "Sandar di Tanjung Perak",
        },
      ],
    },
    fitur: {
      stackLabel: "Fitur platform AIS ITS",
      openFull: "Buka screenshot penuh",
      swipeHint:
        "Geser ke samping atau klik kartu untuk membawanya ke depan. Klik kartu depan untuk melihat ukuran penuh.",
      label: "KECERDASAN MARITIM",
      headline: "Lihat AIS ITS beraksi.",
      support:
        "Jelajahi sistem yang dikembangkan untuk mengubah data kapal menjadi informasi maritim yang praktis",
      close: "Tutup",
      items: [
        {
          title: "Pemantauan Kapal Real-Time",
          description:
            "Menampilkan posisi, rute, dan pergerakan kapal secara real-time pada peta AIS untuk pemantauan maritim yang berkelanjutan.",
        },
        {
          title: "Sistem Peringatan Dini (EWS)",
          description:
            "Memberi tahu kapal yang mendekati area berbahaya, pipa bawah laut, platform lepas pantai, atau saat penurunan jangkar.",
        },
        {
          title: "Geofencing Maritim",
          description:
            "Membuat batas virtual di perairan yang dipantau dan menandai kapal yang masuk atau keluar dari zona tertentu.",
        },
        {
          title: "Pelacakan Kapal",
          description:
            "Mengumpulkan data AIS dari sumber seperti AISHUB, IPSWITCH, dan LAPAN untuk menyimpan riwayat pergerakan kapal.",
        },
        {
          title: "Heatmap Kepadatan Kapal",
          description:
            "Memvisualisasikan kepadatan kapal di perairan yang dipantau untuk menunjukkan pola lalu lintas dan alur pelayaran yang padat.",
        },
        {
          title: "Pemantauan Kecepatan Kapal",
          description:
            "Memantau kecepatan dan riwayat kecepatan kapal untuk membantu menandai kapal yang bergerak di luar batas aman atau wajar.",
        },
        {
          title: "Intelijen Cuaca Maritim",
          description:
            "Menampilkan kondisi cuaca maritim seperti angin dan gelombang pada tampilan pemantauan untuk mendukung keputusan pelayaran yang lebih aman.",
        },
      ],
      screencasts: [
        {
          title: "Copernicus Wave",
          description:
            "Visualisasi gelombang pada antarmuka Global Copernicus Marine.",
        },
        {
          title: "Copernicus Wind",
          description:
            "Visualisasi kecepatan angin pada antarmuka Global Copernicus Marine.",
        },
        {
          title: "WindyMap Wind",
          description: "Visualisasi angin menggunakan antarmuka WindyMap.",
        },
      ],
    },
    faq: {
      label: "FAQ",
      title: "Pertanyaan tentang AIS ITS",
      items: [
        {
          q: "Apa itu AIS ITS?",
          a: "AIS ITS adalah platform pemantauan dan riset maritim yang dikembangkan di Institut Teknologi Sepuluh Nopember (ITS), dirancang untuk mengumpulkan, mengolah, dan memvisualisasikan data AIS untuk keselamatan, analisis, dan riset maritim.",
        },
        {
          q: "Dari mana data AIS berasal?",
          a: "Transponder AIS di kapal mengirimkan posisi, kecepatan, arah, dan identitas kapal. Sinyal diterima oleh stasiun pantai maupun satelit, dan AIS ITS mengumpulkan data dari sumber seperti AISHUB, IPSWITCH, dan LAPAN.",
        },
        {
          q: "Apa yang diperingatkan oleh Sistem Peringatan Dini?",
          a: "Sistem memberi tahu kapal yang mendekati area berbahaya, pipa bawah laut, platform lepas pantai, atau saat penurunan jangkar.",
        },
        {
          q: "Apakah data kapal di halaman ini live?",
          a: "Tidak. Kartu kapal dan kapal yang bergerak di halaman ini memakai data ilustratif yang menunjukkan jenis informasi yang dikelola AIS ITS.",
        },
        {
          q: "Bagaimana cara berkolaborasi dengan AIS ITS?",
          a: "Baik Anda tertarik pada riset AIS, pemantauan kapal, maupun kolaborasi, kirim email ke aisits@its.ac.id. Tim berada di Kampus ITS, Surabaya.",
        },
      ],
    },
    contact: {
      label: "MARI TERHUBUNG",
      headline: "Punya pertanyaan tentang AIS ITS?",
      support:
        "Baik Anda tertarik pada riset AIS, pemantauan kapal, kolaborasi, maupun ingin mengetahui lebih lanjut tentang sistem ini, kami akan senang mendengar dari Anda.",
      location: "Kampus ITS, Surabaya",
      emailCta: "Kirim Email ke AIS ITS",
    },
    footer: {
      explore: "JELAJAHI",
      contact: "KONTAK",
      backToTop: "Kembali ke atas",
      description:
        "Solusi teknologi maritim berbasis Automatic Identification System untuk monitoring kapal, analisis data, dan penelitian maritim",
      its: "Institut Teknologi Sepuluh Nopember",
    },
    floating: {
      copied: "Email tersalin!",
      contact: "Kontak",
    },
  },
};

/** Reads "a.b.0.c" style paths from a translation object. */
export const get = (obj, path) =>
  path.split(".").reduce((acc, key) => (acc == null ? acc : acc[key]), obj);
