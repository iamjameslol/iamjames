/* ============= PROJECTS DATA ============= */
const PROJECTS = (window.PROJECTS = [
  {
    id: "post",
    title: "P.O.S.T. (Pal Optical Slip Tool)",
    shortTitle: "P.O.S.T.",
    category: "Web App",
    outcome: "Daily lab workflow",
    description: `The Pal Optical Slip Tool (P.O.S.T.) is a streamlined internal web application designed to accelerate daily eyeglass order processing by automating routine optical calculations, pricing structures, and document generation.
Built specifically to simplify front-desk workflows, the tool takes complex intake data—including multi-tiered insurance discounts, frame adjustments, and local sales tax—and processes it instantly into clear, standardized customer slips and billing records.
By eliminating manual math and minimizing entry errors, P.O.S.T. ensures consistent billing logic across all opticians, reduces patient wait times, and provides seamless output formatting ready for immediate workplace printing and archiving.`,
    summary: "A streamlined internal web app that speeds up daily eyeglass order processing with automated optical math and insurance logic.",
    thumbnail: "/thumbnails/post.png",
    images: [
      "/screenshot/post/post1.png",
      "/screenshot/post/post2.png",
      "/screenshot/post/post3.png",
      "/screenshot/post/post4.png",
      "/screenshot/post/post5.png",
      "/screenshot/post/post6.png",
      "/screenshot/post/post7.png",
      "/screenshot/post/post8.png",
    ],
    videoUrl: "/videos/post.mp4",
    tags: ["TypeScript", "Optical Math", "Pal Optical", "Web App"],
  },
  {
    id: "pal-toolkit",
    title: "Pal Optical Toolkit",
    category: "Web App",
    outcome: "12+ optical calculators",
    description: `The Paloptical Master Toolkit is an all-in-one digital utility suite designed to bridge clinical precision with seamless optical practice management.
Engineered specifically for retail opticians and lab technicians, the application unifies advanced ophthalmic calculators with core administrative workflows—automating complex mathematical formulas for sagittal depth, prism compensation, vertical imbalance, and lens surfacing alongside tools for interpreting complex prescription codes and managing frame inventories.
Operating as an installable, high-performance web app with real-time recalculations, the toolkit eliminates manual entry errors, streamlines onboarding for new staff, and serves as a centralized operational engine to ensure exact, efficient eyewear delivery from initial intake to final fitting.`,
    summary: "An all-in-one digital utility suite that unifies ophthalmic calculators with optical practice management.",
    thumbnail: "/thumbnails/palopticalmastertool.jpg",
    images: [
      "/screenshot/palopticaltoolkit/calc.png",
      "/screenshot/palopticaltoolkit/clo.png",
      "/screenshot/palopticaltoolkit/inv.png",
      "/screenshot/palopticaltoolkit/lensview.png",
      "/screenshot/palopticaltoolkit/lin.png",
      "/screenshot/palopticaltoolkit/pq.png",
      "/screenshot/palopticaltoolkit/receipt.png",
    ],
    videoUrl: "/videos/pomt.mp4",
    tags: ["TypeScript", "JavaScript", "HTML", "Optical Math", "Web App"],
  },
  {
    id: "opticalc-3d",
    title: "Opti-Calc 3D",
    category: "Desktop App",
    outcome: "Hardware accelerated",
    description: "A hardware-accelerated 3D light refraction and lens grouping calculator for optical architects.",
    summary: "A hardware-accelerated 3D light refraction and lens grouping calculator for optical architects.",
    thumbnail: "/thumbnails/opticalc.png",
    images: [
      "/screenshot/opticalc/opticalc1.png",
      "/screenshot/opticalc/opticalc2.png",
      "/screenshot/opticalc/opticalc3.png",
    ],
    videoUrl: "/videos/opticalc.mp4",
    tags: ["C++", "Qt", "OpenGL", "Optics", "3D Graphics"],
    liveUrl: "https://optiview.vercel.app",
  },
  {
    id: "optitrak",
    title: "OptiTrak Remake Manager",
    category: "Desktop App",
    outcome: "Quality control dashboard",
    description: "An active quality control and inventory tracking dashboard designed for digital optical laboratories.",
    summary: "An active quality control and inventory tracking dashboard designed for digital optical laboratories.",
    thumbnail: "/thumbnails/ocutrack.png",
    images: [
      "/screenshot/optitrak/optitrak1.png",
      "/screenshot/optitrak/optitrak2.png",
      "/screenshot/optitrak/optitrak3.png",
      "/screenshot/optitrak/optitrak4.png",
    ],
    videoUrl: "/videos/ocutrack.mp4",
    tags: ["C++", "Qt", "SQLite", "Tracking"],
  },
  {
    id: "optistep",
    title: "OptiStep Academy",
    category: "Web App",
    outcome: "Learning and certification",
    description: "An interactive learning portal and certification platform for apprentice opticians.",
    summary: "An interactive learning portal and certification platform for apprentice opticians.",
    thumbnail: "/thumbnails/optistep.png",
    images: [
      "/screenshot/optistep/optistep1.png",
      "/screenshot/optistep/optistep2.png",
    ],
    tags: ["React", "Next.js", "TypeScript", "Education"],
    liveUrl: "https://opti-step.vercel.app",
  },
  {
    id: "ocu-sync",
    title: "Ocu-Sync HIPAA Messaging System",
    category: "Web App",
    outcome: "Encrypted clinic messaging",
    description: "A fully encrypted, HIPAA-compliant messaging and telemetry sharing application for eye-care clinics.",
    summary: "A fully encrypted, HIPAA-compliant messaging and telemetry sharing application for eye-care clinics.",
    thumbnail: "/thumbnails/ocu-sync.png",
    images: [
      "/screenshot/ocusync/ocusync1.png",
      "/screenshot/ocusync/ocusync2.png",
      "/screenshot/ocusync/ocusync3.png",
      "/screenshot/ocusync/ocusync4.png",
    ],
    videoUrl: "/videos/ocusync.mp4",
    tags: ["TypeScript", "React", "Node.js", "Security", "Healthcare"],
  },
  {
    id: "bluey-read",
    title: "Reading Buddies",
    category: "Android App",
    outcome: "Interactive stories for kids",
    description: `Reading Buddies is an interactive, web-based educational app designed to engage young readers through themed stories, music, and activities featuring Bluey and friends.
The app offers a rich collection of illustrated and audio-supported digital storybooks organized across categories like family adventures, games, and key life lessons.
Alongside read-along stories, children can practice writing with an interactive alphabet letter-tracing tool, watch video episodes, dance along to featured music tracks, and explore educational video lessons featuring Bluey and friends.`,
    summary: "An interactive educational app that engages young readers with themed stories, music, tracing, and video lessons.",
    thumbnail: "/thumbnails/bluey.png",
    images: [
      "/screenshot/bluey/bluey1.png",
      "/screenshot/bluey/bluey2.png",
      "/screenshot/bluey/bluey3.png",
      "/screenshot/bluey/bluey4.png",
      "/screenshot/bluey/bluey5.png",
      "/screenshot/bluey/bluey6.png",
    ],
    videoUrl: "/videos/bluey.mp4",
    tags: ["Kotlin", "Android SDK", "Jetpack Compose", "Education"],
    liveUrl: "https://bluey-heeler-house.vercel.app",
  },
  {
    id: "bible-suite",
    title: "Bible Study Suite",
    category: "Android App",
    outcome: "Offline-first scripture study",
    description: "An offline-first scripture analysis app with interlinear transliteration and search capabilities.",
    summary: "An offline-first scripture analysis app with interlinear transliteration and search capabilities.",
    thumbnail: "/thumbnails/biblestudy.png",
    images: [
      "/screenshot/biblestudy/biblestudy1.png",
    ],
    videoUrl: "/videos/bsuite.gif",
    tags: ["Kotlin", "Android SDK", "Room Database", "Study"],
  },
  {
    id: "sermon-flow",
    title: "SermonFlow",
    category: "Web App",
    outcome: "Sermons to slides",
    description: "A sermon transcription, outlines builder, and slide generator workspace for pastors.",
    summary: "A sermon transcription, outlines builder, and slide generator workspace for pastors.",
    thumbnail: "/thumbnails/sermonflowlogo.png",
    images: [
      "/screenshot/scriptureflow/scripture1.png",
      "/screenshot/scriptureflow/scripture2.png",
      "/screenshot/scriptureflow/scripture3.png",
    ],
    videoUrl: "/videos/sermonflow.mp4",
    tags: ["React", "TypeScript", "Tailwind CSS", "Productivity"],
  },
  {
    id: "clockin",
    title: "ClockIn",
    category: "Web App",
    outcome: "Geolocation time tracking",
    description: "A lightweight geolocation-fenced time tracking utility for remote construction and survey teams.",
    summary: "A lightweight geolocation-fenced time tracking utility for remote construction and survey teams.",
    thumbnail: "/thumbnails/clockin.png",
    images: [
      "/screenshot/clockin/clock1.png",
      "/screenshot/clockin/clock2.png",
      "/screenshot/clockin/clock3.png",
      "/screenshot/clockin/clock4.png",
      "/screenshot/clockin/clock5.png",
    ],
    tags: ["TypeScript", "React", "Tailwind CSS", "Time Tracking"],
    liveUrl: "https://clockin-lilac.vercel.app",
  },
  {
    id: "pal-optical-sim",
    title: "Pal Optical Simulator",
    category: "Web App",
    outcome: "Progressive lens zones",
    description: "An interactive web-based simulator illustrating how progressive lens zones alter visual fields.",
    summary: "An interactive web-based simulator illustrating how progressive lens zones alter visual fields.",
    thumbnail: "/thumbnails/palsim.png",
    images: [
      "/screenshot/palsim/palsim1.png",
      "/screenshot/palsim/palsim2.png",
    ],
    tags: ["HTML5 Canvas", "React", "Tailwind CSS", "Optics"],
    liveUrl: "https://pal-optical-sim.vercel.app",
  },
  {
    id: "optiview",
    title: "OptiView",
    category: "Desktop App",
    outcome: "Live lens spectrometer",
    description: "A digital lens spectrometer interface that displays live light absorption and transmission profiles.",
    summary: "A digital lens spectrometer interface that displays live light absorption and transmission profiles.",
    thumbnail: "/thumbnails/optiview.png",
    images: [
      "/screenshot/optiview/optiview1.png",
    ],
    tags: ["C++", "Qt", "QCustomPlot", "Optics"],
    liveUrl: "https://optiview.vercel.app",
  },
  {
    id: "shaking-hands",
    title: "The Shaking of My Hands",
    category: "Book",
    outcome: "Novella and EPUB",
    description: "A collection of introspective poetry exploring vulnerability, aging, and the passage of time.",
    summary: "A collection of introspective poetry exploring vulnerability, aging, and the passage of time.",
    thumbnail: "/thumbnails/book.png",
    images: [
      "/book/TheShaking.png",
      "/screenshot/shaking/shaking1.png",
    ],
    videoUrl: "/videos/book.mp4",
    videoUrl2: "/videos/book2.mp4",
    tags: ["EPUB Reader", "Typography", "Creative Writing"],
    liveUrl: "/the-shaking-of-my-hands.html",
    epubUrl: "/book/TheShaking.epub",
    coverUrl: "/book/TheShaking.png",
  },
  {
    id: "the-sump",
    title: "The Sump (Book 1 of Dark Eyes Trilogy)",
    shortTitle: "The Sump",
    category: "Book",
    outcome: "Book 1 of Dark Eyes",
    description: "A suspenseful sci-fi thriller following a team of optical researchers who uncover a cosmic distortion.",
    summary: "A suspenseful sci-fi thriller following a team of optical researchers who uncover a cosmic distortion.",
    thumbnail: "/thumbnails/sump.png",
    images: [
      "/book/The Sump.png",
    ],
    tags: ["EPUB Reader", "Creative Writing", "Sci-Fi"],
    epubUrl: "/book/the-sump.epub",
    coverUrl: "/book/The Sump.png",
  },
  {
    id: "stop-rumpke",
    title: "StopRumpke.org",
    shortTitle: "StopRumpke",
    category: "Website",
    outcome: "Community advocacy",
    description: "A community protest and advocacy platform opposing the massive landfill expansion proposed by Rumpke in Montgomery County, KY.",
    summary: "A community protest and advocacy platform opposing the massive landfill expansion proposed by Rumpke in Montgomery County, KY.",
    thumbnail: "/thumbnails/stoprumpke.png",
    images: [
      "/screenshot/stoprumpke/rumpke1.png",
      "/screenshot/stoprumpke/rumpke2.png",
      "/screenshot/stoprumpke/rumpke3.png",
      "/screenshot/stoprumpke/rumpke4.png",
      "/screenshot/stoprumpke/rumpke5.png",
      "/screenshot/stoprumpke/rumpke6.png",
    ],
    videoUrl: "/videos/stoprumpke.mp4",
    tags: ["React", "TypeScript", "Tailwind CSS", "Advocacy"],
    liveUrl: "https://stoprumpke.org/",
  },
  {
    id: "optichart",
    title: "OptiChart Digital Screen System",
    shortTitle: "OptiChart",
    category: "Desktop App",
    outcome: "Digital acuity charts",
    description: "A digital visual acuity chart system designed for modern optometric examination rooms.",
    summary: "A digital visual acuity chart system designed for modern optometric examination rooms.",
    thumbnail: "/thumbnails/optichart.png",
    images: [
      "/screenshot/optichart/optichart1.png",
      "/screenshot/optichart/optichart2.png",
      "/screenshot/optichart/optichart3.png",
      "/screenshot/optichart/optichart4.png",
      "/screenshot/optichart/optichart5.png",
      "/screenshot/optichart/optichart6.png",
      "/screenshot/optichart/optichart7.png",
    ],
    tags: ["C++", "Qt Framework", "OpenGL", "Optics"],
  },
  {
    id: "songbook-pro",
    title: "SongBook",
    category: "Android App",
    outcome: "Chords, sets, transpose",
    description: "A mobile chord-sheet organizer with automatic auto-scrolling, key transposition, and midi controller support.",
    summary: "A mobile chord-sheet organizer with automatic auto-scrolling, key transposition, and midi controller support.",
    thumbnail: "/thumbnails/sb.jpg",
    images: [
      "/screenshot/songbook/songbook1.png",
      "/screenshot/songbook/songbook2.png",
    ],
    videoUrl: "/videos/sb.mp4",
    tags: ["Kotlin", "Android SDK", "Jetpack Compose", "Music"],
  },
  {
    id: "ancient-bible",
    title: "Ancient Bible Reader",
    category: "Android App",
    outcome: "Codices and text",
    description: "A dedicated reading interface displaying scanned photographic codices alongside high-fidelity text.",
    summary: "A dedicated reading interface displaying scanned photographic codices alongside high-fidelity text.",
    thumbnail: "/thumbnails/abr.png",
    images: [
      "/screenshot/abr/abr1.png",
      "/screenshot/abr/abr2.png",
    ],
    videoUrl: "/videos/abr.mp4",
    tags: ["Kotlin", "Android SDK", "Jetpack Compose", "History"],
  },
  {
    id: "nox",
    title: "Nox",
    category: "Android App",
    outcome: "AI narrative generator",
    description: "A versatile AI-powered narrative generator that brings creative fiction, dynamic genre stories, and targeted erotica to life using OpenRouter's flexible ecosystem of AI models.",
    summary: "A versatile AI-powered narrative generator for creative fiction and genre stories, powered by OpenRouter.",
    thumbnail: "/thumbnails/nox.png",
    images: [
      "/screenshot/nox/Screenshot_20260819_035246_NoxWriter.jpg",
      "/screenshot/nox/Screenshot_20260819_035303_NoxWriter.jpg",
      "/screenshot/nox/Screenshot_20260819_035310_NoxWriter.jpg",
      "/screenshot/nox/Screenshot_20260819_035531_NoxWriter.jpg",
    ],
    tags: ["Android", "AI", "OpenRouter", "Writing"],
  },
  {
    id: "guitar",
    title: "Large Wooden Guitar",
    category: "Woodworking",
    outcome: "Hand-built acoustic",
    description: "A custom-built, large-bodied acoustic wooden guitar handcrafted with precision bracing, premium tonewoods, and tuned acoustic chamber physics.",
    summary: "A custom-built, large-bodied acoustic wooden guitar, handcrafted with precision bracing and premium tonewoods.",
    thumbnail: "/thumbnails/guitar.jpg",
    images: [
      "/wood/Wood Guitar Large/Large Guitar 1.jpg",
      "/wood/Wood Guitar Large/Large Guitar 2.jpg",
    ],
    tags: ["Woodworking", "Acoustics", "Luthier", "Craft"],
  },
  {
    id: "velvetdraft",
    title: "VelvetDraft — Story Mode",
    shortTitle: "VelvetDraft",
    category: "Web App",
    outcome: "Private story studio",
    description: `VelvetDraft is a private, full-page story writing studio for fiction. Start a new story or switch to Chat Mode, then shape a scene, a character's voice, or a first line into a draft.
Write with a local LM Studio model, or connect an OpenRouter key to use hosted models. Pick a writing style such as Lyrical, Slow burn, Witty, Atmospheric, or Direct, and set the length from a few paragraphs to a full chapter.
The studio keeps long-term story memory, recent drafts, and chapter history in the browser. Drafts stay on your device.`,
    summary: "A private, full-page story writing studio powered by local LM Studio models or OpenRouter.",
    thumbnail: "/thumbnails/velvetdraft.png",
    images: [
      "/screenshot/velvetdraft/velvetdraft1.png",
    ],
    liveUrl: "https://velvetdraft.vercel.app/",
    tags: ["LM Studio", "OpenRouter", "Writing", "AI", "PWA"],
  },
  {
    id: "clos",
    title: "C.L.O.S. — Contact Lens Ordering System",
    shortTitle: "C.L.O.S.",
    category: "Web App",
    outcome: "Contact lens ordering",
    description: `C.L.O.S. is the Contact Lens Ordering System built for Pal Optical. It gives the front desk, the doctor, and the lab staff one place to order contact lenses and track every order from request to pickup.
The portal has a quick sign-in station for each role, plus a 50-row waiting-to-pick-up list so staff can see which orders are ready and which patients still need to collect them.
It replaces paper logs and scattered notes with a clear, shared workspace for the whole clinic.`,
    summary: "Contact lens ordering and a 50-row waiting-to-pick-up tracker for Pal Optical.",
    thumbnail: "/thumbnails/clos.png",
    images: [
      "/screenshot/clos/clos1.png",
    ],
    liveUrl: "https://clordersystem.vercel.app/",
    tags: ["Contact Lens", "Ordering", "Pal Optical", "Web App"],
  },
  {
    id: "vox-scribe",
    title: "Vox Scribe — AI Voice Dictation",
    shortTitle: "Vox Scribe",
    category: "PWA",
    outcome: "Voice dictation and cleanup",
    description: `Vox Scribe is an AI-driven dictation app that listens to your voice, cleans up the text, and types it into any application. It runs as a web PWA or as a compact widget.
Choose the free built-in Web Speech API for real-time input, or use the OpenRouter Whisper API for higher accuracy. Then let an OpenRouter language model clarify the raw transcript with your own refinement prompt. Support covers several languages, including English, Spanish, French, German, Chinese, and Japanese.
In PWA mode you toggle recording on the page and the cleaned text goes to your clipboard. The desktop version adds a global recording shortcut.`,
    summary: "An AI voice dictation app that listens to your voice, refines it with OpenRouter models, and types into any app.",
    thumbnail: "/thumbnails/vox-scribe.png",
    images: [
      "/screenshot/vox-scribe/vox-scribe1.png",
      "/screenshot/vox-scribe/vox-scribe2.png",
    ],
    liveUrl: "https://dictate-wine.vercel.app/",
    tags: ["Dictation", "Speech-to-Text", "Whisper", "OpenRouter", "PWA"],
  },
  {
    id: "setlister",
    title: "Setlister — Live Performance & Rehearsal",
    shortTitle: "Setlister",
    category: "PWA",
    outcome: "Stage-ready setlists",
    description: `Setlister is an offline-first setlist builder for live performance and rehearsal. It is a web PWA and an Android app that keeps your songs and setlists ready with or without a signal.
Build a song library with chords, key, tuning, BPM, tags, and notes. Set up setlists, transpose chords to any key, and use Stage Mode with auto-scroll and a daylight view for bright rooms. Wake Lock keeps the screen on while you play.
Each song records its original key, tuning (such as Standard EADGBE), capo position, and tempo, so the next set is quick to prepare.`,
    summary: "An offline-first setlist builder and stage mode for live shows and rehearsal, with chord transposing and auto-scroll.",
    thumbnail: "/thumbnails/setlister.png",
    images: [
      "/screenshot/setlister/setlister1.png",
    ],
    liveUrl: "https://setlister-vert.vercel.app/",
    tags: ["Music", "Setlists", "Auto-Scroll", "Offline-first", "Android"],
  },
  {
    id: "optosim",
    title: "OptoSim 3D — The Eye Exam Simulator",
    shortTitle: "OptoSim 3D",
    category: "Web App",
    outcome: "3D exam room training",
    description: `OptoSim 3D is an interactive 3D clinical simulation of an optometrist's exam room. Walk the clinic in first person with WASD or the arrow keys, and drag the mouse to look around.
Run the pre-testing station with the autorefractor and keratometer, then check eye pressure with the non-contact tonometer. Sit at the phoropter, ask the patient to compare Lens 1 and Lens 2, and test visual acuity with a Snellen chart.
Choose a clinician, work through the patient case, and review the clinical examination summary with the final spectacle prescription and evaluation.`,
    summary: "An interactive 3D clinical simulation of an optometrist's exam room, from pre-testing to the final prescription.",
    thumbnail: "/thumbnails/optosim.png",
    images: [
      "/screenshot/optosim/optosim1.png",
      "/screenshot/optosim/optosim2.png",
    ],
    liveUrl: "https://optosim.vercel.app/",
    tags: ["Three.js", "3D", "Optical", "Simulation", "Education"],
  },
  {
    id: "musicovery",
    title: "Musicovery — AI Music Discovery",
    shortTitle: "Musicovery",
    category: "Web App",
    outcome: "AI music discovery",
    description: `Musicovery is an AI-powered music discovery tool. Search with a song or an artist, and it suggests music you may like across Spotify, YouTube, Bandcamp, and the wider web.
A popularity bias slider lets you lean toward indie and underground artists, mainstream hits, or a balanced mix. Results are generated with OpenRouter AI, so each search can open up a new set of artists and tracks to explore.`,
    summary: "An AI music discovery tool that suggests songs and artists you may like across Spotify, YouTube, Bandcamp, and more.",
    thumbnail: "/thumbnails/musicovery.png",
    images: [
      "/screenshot/musicovery/musicovery1.png",
      "/screenshot/musicovery/musicovery2.png",
    ],
    liveUrl: "https://musicovery.vercel.app/",
    tags: ["Music", "AI", "OpenRouter", "Discovery"],
  },
  {
    id: "just-a-bird",
    title: "Just a Bird",
    shortTitle: "Just a Bird",
    category: "3D Game",
    outcome: "3D pigeon adventure",
    description: `Just a Bird is a browser 3D game by James Brentlinger. Take flight as a city pigeon and escape a sunlit attic studio to explore a vibrant neighborhood from above.
The world is built for the web with Three.js and WebGL. Fly between rooftops, porches, and street corners, and see the city from a pigeon's point of view.`,
    summary: "A browser 3D game where you play as a city pigeon escaping an attic studio to explore the neighborhood.",
    thumbnail: "/thumbnails/just-a-bird.png",
    images: [
      "/screenshot/just-a-bird/just-a-bird1.png",
      "/screenshot/just-a-bird/just-a-bird2.png",
    ],
    liveUrl: "https://bird-tau.vercel.app/",
    tags: ["Three.js", "WebGL", "3D", "Game"],
  },
  {
    id: "bluey-house",
    title: "Bluey's House & Keepy Uppy 3D",
    shortTitle: "Bluey's House 3D",
    category: "3D Game",
    outcome: "VR Keepy Uppy game",
    description: `Bluey's House & Keepy Uppy 3D lets you explore Bluey's house, yard, and backyard in 3D, in the browser or in VR. The red balloon is loose, and the whole Heeler family wants to keep it in the air.
Pick a character from the Heeler crew, including Bluey, Bingo, Bandit, Chilli, and friends, then play Keepy Uppy in the yard. The game supports Cardboard and Daydream / JDream VR modes, with a desktop mode for the browser.`,
    summary: "Explore Bluey's house and backyard in 3D, then keep the red balloon in the air with the Heeler family. Includes VR modes.",
    thumbnail: "/thumbnails/bluey-house.png",
    images: [
      "/screenshot/bluey-house/bluey-house1.png",
      "/screenshot/bluey-house/bluey-house2.png",
      "/screenshot/bluey-house/bluey-house3.png",
    ],
    liveUrl: "https://bluey-ebon.vercel.app/",
    tags: ["Three.js", "React Three Fiber", "VR", "3D", "Game"],
  },
  {
    id: "pal-optical",
    title: "Pal Optical — Independent Eyewear in Lexington",
    shortTitle: "Pal Optical",
    category: "Website",
    outcome: "Shop site + order lookup",
    description: `Pal Optical is the website for the independent, family-owned eyewear shop on New Circle Road in Lexington, Kentucky. The shop opened on Main Street in 1955 and is still known for old-school service, careful fittings, and honest advice.
The site tells the shop's story and shows what makes it different: more than 1,500 frames from 21 brands, an on-site lens lab that makes most orders in a couple of days, and eye doctors right next door. It also covers insurance, free adjustments, hours, directions, and the store phone numbers.
A key feature is the "Are my glasses ready?" order lookup. A customer enters an order code, such as PAL-7K4M, and sees the current status of their glasses. The site also has an AI Concierge helper, brand and doctor pages, a FAQ, and an admin area for the shop staff.`,
    summary: "The website for Pal Optical in Lexington, KY, with the shop story, 21 brands, doctors, and an 'Are my glasses ready?' order lookup.",
    thumbnail: "/thumbnails/pal-optical.png",
    images: [
      "/screenshot/pal-optical/pal-optical1.png",
      "/screenshot/pal-optical/pal-optical2.png",
      "/screenshot/pal-optical/pal-optical3.png",
      "/screenshot/pal-optical/pal-optical4.png",
      "/screenshot/pal-optical/pal-optical5.png",
    ],
    liveUrl: "https://pal-optical-order-lookup-11i9f2.freebuff.site/",
    videoUrl: "/videos/pal.mp4",
    tags: ["HTML", "PWA", "Order Lookup", "AI Concierge", "Local Business"],
  },
  {
    id: "thorns",
    title: "Thorns — Private AI Companion App",
    shortTitle: "Thorns",
    category: "Android App",
    outcome: "Native AI companion",
    description: `Thorns is an adults-only AI companion app for Android. The client is a fully native app, built with Kotlin and Jetpack Compose. The backend is a small Next.js server that handles accounts, streamed chat, photo uploads, journal memories, and streaming voice.
Each companion has a name, tagline, backstory, cover photo, and voice. Thorns remembers the story in three layers: the latest 20 messages, pinned "key memories" that stay in every prompt, and long-term vector memories. On each turn the server finds older messages and journal notes that match the current topic and adds them to the reply.
Replies stream in word by word. You can edit or regenerate messages, read any reply aloud, and attach your own photos. Calls are full-screen, with a soft halo and waveform. Speech recognition turns your words into text, the reply comes back as streamed speech, and the call listens again. If the online voice service is not set up, the app uses the phone's own speech engine.
The app has no content filter, and every companion is fictional. A curated list shows only uncensored models for roleplay. All provider keys stay on the server and never go into the app. Uploads are checked by real file type, and files get links that are hard to guess.`,
    summary: "An adults-only AI companion app for Android: streamed chat, voice calls, photos, journal memories, and companions that remember.",
    thumbnail: "/thumbnails/thorns.png",
    images: [
      "/screenshot/thorns/thorns1.png",
      "/screenshot/thorns/thorns2.png",
      "/screenshot/thorns/thorns3.png",
      "/screenshot/thorns/thorns4.png",
      "/screenshot/thorns/thorns5.png",
      "/screenshot/thorns/thorns6.png",
    ],
    videoUrl: "/videos/thorns.mp4",
    tags: ["Kotlin", "Jetpack Compose", "Next.js", "AI", "Voice", "Android"],
  },
]);

const SKILLS = (window.SKILLS = {
  technical: [
    { name: "C++", level: 90 },
    { name: "Qt Framework", level: 85 },
    { name: "Python", level: 80 },
    { name: "TypeScript", level: 85 },
    { name: "React / Next.js", level: 90 },
    { name: "Tailwind CSS", level: 95 },
    { name: "HTML / CSS", level: 95 },
    { name: "JavaScript", level: 90 },
  ],
  creative: [
    { title: "Creative Prose & Fiction", text: "Cosmic sci-fi, thriller anthologies" },
    { title: "Poetry & Lyric Composition", text: "Introspective, structural stanzas" },
    { title: "Music Production", text: "Synthwave, cinematic ambient tracks" },
    { title: "Audio Engineering", text: "Audio processing, dynamic sync tools" },
  ],
});

/* ============= HELPERS ============= */
const getBasePath = () => "";
const assetPath = (path) => {
  if (!path || /^(https?:|data:|mailto:)/.test(path)) return path;
  return path;
};

const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const statusFor = (p) => {
  if (p.category === "Book") return "Published";
  if (p.id === "stop-rumpke") return "Live";
  if (p.id === "post" || p.id === "pal-toolkit" || p.id === "optitrak") return "In production";
  return "Shipped";
};

function projectCard(p, index) {
  const m = index >= 6 ? " is-hidden" : "";
  return `
  <a class="project-card${m}" href="project.html?id=${p.id}" aria-label="${esc(p.title)}">
    <div class="project-thumbnail">
      <span class="project-index">${String(index + 1).padStart(2, "0")}</span>
      <span class="project-category-badge">${esc(p.category)}</span>
      <img src="${esc(p.thumbnail)}" alt="${esc(p.title)}" loading="lazy">
    </div>
    <div class="project-info">
      <div>
        <h3 class="project-title">${esc(p.title)}</h3>
        <p class="project-description">${esc(p.summary)}</p>
      </div>
      <div class="project-footer">
        <div class="project-tags">${p.tags.slice(0, 3).map((t) => `<span class="project-tag">${esc(t)}</span>`).join("")}</div>
        <span class="project-arrow" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
        </span>
      </div>
    </div>
  </a>`;
}

window.renderProjectRows = function (container, list, startIndex = 0) {
  if (!container) return;
  container.innerHTML = list
    .map(
      (p, i) => `
    <a class="project-row reveal" href="project.html?id=${p.id}" style="--delay:${Math.min(i, 4)}">
      <div class="project-row-media">
        <img src="${esc(p.thumbnail)}" alt="${esc(p.title)}" loading="lazy">
      </div>
      <div class="project-row-body">
        <div class="project-meta">
          <span><span class="num">${String(startIndex + i + 1).padStart(2, "0")}</span>${esc(p.category)}</span>
          <span class="outcome">${esc(p.outcome)}</span>
        </div>
        <h3>${esc(p.title)}</h3>
        <p>${esc(p.summary)}</p>
        <div class="project-row-foot">
          <div class="tags">${p.tags.slice(0, 4).map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>
          <span class="view-link">View case study <span aria-hidden="true">↗</span></span>
        </div>
      </div>
    </a>`
    )
    .join("");
};

/* ============= HOME ============= */
function initHome() {
  const preview = document.getElementById("homeProjects");
  if (preview) window.renderProjectRows(preview, PROJECTS.slice(0, 4), 0);
}

/* ============= PROJECTS PAGE ============= */
function initProjectsPage() {
  const list = document.getElementById("allProjects");
  if (!list) return;
  window.renderProjectRows(list, PROJECTS, 0);

  const filters = document.getElementById("projectFilters");
  if (filters) {
    const cats = ["All", ...Array.from(new Set(PROJECTS.map((p) => p.category)))];
    filters.innerHTML = cats
      .map((c, i) => `<button class="exp-tab${i === 0 ? " is-active" : ""}" type="button" data-cat="${esc(c)}">${esc(c)}</button>`)
      .join("");
    filters.addEventListener("click", (e) => {
      const btn = e.target.closest(".exp-tab");
      if (!btn) return;
      filters.querySelectorAll(".exp-tab").forEach((b) => b.classList.toggle("is-active", b === btn));
      const cat = btn.dataset.cat;
      const filtered = cat === "All" ? PROJECTS : PROJECTS.filter((p) => p.category === cat);
      window.renderProjectRows(list, filtered, 0);
      list.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-visible"));
    });
  }
}

/* ============= DETAIL PAGE ============= */
function initDetailPage() {
  const root = document.getElementById("projectDetail");
  if (!root) return;
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id") || PROJECTS[0].id;
  const p = PROJECTS.find((x) => x.id === id) || PROJECTS[0];
  document.title = `${p.title} | James Brentlinger`;

  const paragraphs = p.description
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => `<p>${esc(l)}</p>`)
    .join("");

  let media = "";
  if (p.videoUrl) {
    const clips = [p.videoUrl, p.videoUrl2].filter(Boolean);
    media = clips
      .map((u, i) => {
        if (/\.(gif|png|jpe?g|webp|avif)(\?|$)/i.test(u)) {
          return `<img src="${esc(u)}" alt="${esc(p.title)} preview" loading="lazy">`;
        }
        return `<video src="${esc(u)}" poster="${esc(p.thumbnail)}" controls muted loop playsinline preload="metadata" data-fallback="${esc(p.thumbnail)}" data-primary="${i === 0 ? "1" : "0"}"></video>`;
      })
      .join("");
  } else {
    media = `<img src="${esc(p.thumbnail)}" alt="${esc(p.title)}">`;
  }

  const shots = Array.isArray(p.images) ? p.images : [];
  const gallery = shots.length
    ? `
    <div class="container">
      <section class="screenshot-section reveal">
        <h2>Screenshots</h2>
        <div class="screenshot-grid">
          ${shots
            .map(
              (src, i) => `
            <a class="screenshot-item" href="${esc(src)}" data-full="${esc(src)}" title="Click to enlarge">
              <img src="${esc(src)}" alt="${esc(p.title)} screenshot ${i + 1}" loading="lazy">
            </a>`
            )
            .join("")}
        </div>
      </section>
    </div>`
    : "";

  const status = statusFor(p);
  const actions = [];
  if (p.epubUrl) {
    actions.push(`<button class="btn btn-solid" id="readBookBtn" type="button">Read Book</button>`);
  }
  if (p.liveUrl) {
    const target = p.liveUrl.startsWith("http") ? ' target="_blank" rel="noopener"' : "";
    actions.push(`<a class="btn btn-solid" href="${esc(p.liveUrl)}"${target}>Open project ↗</a>`);
  }
  actions.push(`<a class="btn btn-ghost" href="projects.html">All case studies</a>`);

  root.innerHTML = `
    <div class="container">
      <a class="back-link" href="projects.html">← Case Studies</a>
      <p class="detail-kicker">${esc(p.category)}</p>
      <h1 class="detail-title">${esc(p.title)}</h1>
      <p class="page-sub">${esc(p.summary)}</p>

      <div class="detail-top">
        <div class="media-card reveal">
          ${media}
          <span class="media-strip">View Live • ${esc(p.category)}</span>
        </div>
        <div class="facts-card reveal" style="--delay:1">
          <div class="fact">
            <div class="fact-value">${esc(p.category)}</div>
            <div class="fact-label">Project type</div>
          </div>
          <div class="fact">
            <div class="fact-value">${p.tags.length}</div>
            <div class="fact-label">Tools and skills used</div>
          </div>
          <div class="fact">
            <div class="fact-value">${esc(status)}</div>
            <div class="fact-label">Current status</div>
          </div>
        </div>
      </div>
    </div>

    ${gallery}

    <div class="container">
      <div class="detail-body">
        <div class="overview reveal">
          <h2>Overview</h2>
          ${paragraphs}
          <div class="detail-actions">${actions.join("")}</div>
        </div>
        <dl class="info-table reveal" style="--delay:1">
          <div class="info-row"><dt>Category</dt><dd>${esc(p.category)}</dd></div>
          <div class="info-row"><dt>Built with</dt><dd>${p.tags.map(esc).join(", ")}</dd></div>
          <div class="info-row"><dt>Status</dt><dd><span class="green">●</span> ${esc(status)}</dd></div>
          <div class="info-row"><dt>Maker</dt><dd>James Brentlinger</dd></div>
        </dl>
      </div>
    </div>

    <section class="section" style="padding-top:0">
      <div class="container">
        <div class="section-head reveal">
          <h2>More case studies</h2>
        </div>
        <div class="project-list" id="moreProjects"></div>
      </div>
    </section>
  `;
  // Make project videos reliable: muted, poster shown, thumbnail fallback on error, play only while on screen.
  const detailVideos = Array.from(root.querySelectorAll(".media-card video"));
  detailVideos.forEach((video) => {
    video.muted = true;
    video.defaultMuted = true;
    try { video.setAttribute("muted", ""); } catch (e) {}
    const fallback = () => {
      if (video.dataset.failed) return;
      video.dataset.failed = "1";
      const img = document.createElement("img");
      img.src = video.dataset.fallback || p.thumbnail;
      img.alt = p.title;
      video.replaceWith(img);
    };
    video.addEventListener("error", fallback);
    const src = video.querySelector("source");
    if (src) src.addEventListener("error", fallback);
  });
  if (detailVideos.length) {
    const tryPlay = (video) => {
      const pr = video.play();
      if (pr && pr.catch) pr.catch(function () {});
    };
    if ("IntersectionObserver" in window) {
      const videoObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const video = entry.target;
            if (entry.isIntersecting) tryPlay(video);
            else video.pause();
          });
        },
        { threshold: 0.25 }
      );
      detailVideos.forEach((video) => videoObserver.observe(video));
    } else {
      detailVideos.forEach((video) => {
        if (video.readyState >= 2) tryPlay(video);
        else video.addEventListener("loadeddata", () => tryPlay(video), { once: true });
      });
    }
  }
  initLightbox(root);

  const readBtn = document.getElementById("readBookBtn");
  if (readBtn && window.BookReader) {
    readBtn.addEventListener("click", () => {
      window.BookReader.open({
        title: p.title,
        author: "James Brentlinger",
        epubUrl: p.epubUrl,
        coverUrl: p.coverUrl || p.thumbnail,
      });
    });
  }
  window.renderProjectRows(
    document.getElementById("moreProjects"),
    PROJECTS.filter((x) => x.id !== p.id).slice(0, 3),
    0
  );
  if (window.initMotion) window.initMotion();
}


/* ============= SCREENSHOT LIGHTBOX ============= */
let lightboxEl = null;
function getLightbox() {
  if (lightboxEl && document.body.contains(lightboxEl)) return lightboxEl;
  const box = document.createElement("div");
  box.className = "lightbox";
  box.id = "lightbox";
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-modal", "true");
  box.setAttribute("aria-label", "Screenshot preview");
  box.hidden = true;
  box.innerHTML =
    '<button class="lightbox-close" type="button" aria-label="Close preview">×</button>' +
    '<img class="lightbox-img" src="" alt="">';
  box.addEventListener("click", (e) => {
    if (e.target.closest(".lightbox-img")) return;
    closeLightbox();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !box.hidden) closeLightbox();
  });
  document.body.appendChild(box);
  lightboxEl = box;
  return box;
}
function openLightbox(src, alt) {
  if (!src) return;
  const box = getLightbox();
  const img = box.querySelector(".lightbox-img");
  img.src = src;
  img.alt = alt || "";
  box.hidden = false;
  document.documentElement.classList.add("lb-locked");
  requestAnimationFrame(() => box.classList.add("is-open"));
}
function closeLightbox() {
  if (!lightboxEl) return;
  const box = lightboxEl;
  box.classList.remove("is-open");
  document.documentElement.classList.remove("lb-locked");
  setTimeout(() => {
    if (!box.classList.contains("is-open")) {
      box.hidden = true;
      box.querySelector(".lightbox-img").src = "";
    }
  }, 200);
}
function initLightbox(root) {
  const items = root.querySelectorAll(".screenshot-item");
  if (!items.length) return;
  const box = getLightbox();
  items.forEach((a) => {
    a.addEventListener("click", (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      const img = a.querySelector("img");
      openLightbox(a.getAttribute("data-full") || a.getAttribute("href"), img ? img.alt : "");
    });
  });
  // Clicking the dark area around the picture closes the preview.
  box.addEventListener("click", (e) => {
    if (e.target === box) closeLightbox();
  });
}

/* ============= BOOKS PAGE ============= */
function initBooksPage() {
  const shelf = document.getElementById("bookShelf");
  if (!shelf || !window.BOOKS) return;

  shelf.innerHTML = window.BOOKS.map((b, i) => {
    const soon = b.type === "soon" || (!b.epubUrl && !b.pdfUrl);
    const pct = soon ? 0 : (window.getBookProgress ? window.getBookProgress(b) : 0);
    const clamped = Math.max(0, Math.min(100, pct));
    const label = pct >= 100 ? "Finished" : pct > 0 ? pct + "% read" : "Not started";
    const btnLabel = pct >= 100 ? "Read again" : pct > 0 ? "Continue reading" : "Read book";
    const typeLabel = soon ? "Coming soon" : (b.type === "pdf" ? "PDF" : "EPUB");
    const cover = b.coverUrl
      ? `<img src="${esc(b.coverUrl)}" alt="${esc(b.title)} cover" loading="lazy">`
      : `<span class="book-cover-empty"><span class="book-cover-empty-title">${esc(b.title)}</span><span class="book-cover-empty-sub">${esc(b.author)}</span></span>`;
    const actions = soon
      ? `<button class="btn btn-ghost" type="button" disabled>Not online yet</button>`
      : `<button class="btn btn-solid" type="button" data-book-id="${esc(b.id)}">${btnLabel}</button>`;
    const progress = soon
      ? ""
      : `<div class="book-progress"><span style="width:${clamped}%"></span></div>
          <span class="book-progress-label">${label}</span>`;
    return `
      <article class="book-card reveal" data-delay="${Math.min(i, 3)}">
        <div class="book-cover">
          <span class="book-kind">${esc(b.kind)}</span>
          ${cover}
        </div>
        <div class="book-body">
          <h3>${esc(b.title)}</h3>
          <p class="book-meta">${esc(b.author)} · ${esc(b.year)} · ${typeLabel}</p>
          <p class="book-blurb">${esc(b.blurb)}</p>
          ${progress}
          <div class="book-actions">
            ${actions}
          </div>
        </div>
      </article>`;
  }).join("");

  shelf.querySelectorAll("[data-book-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const book = window.BOOKS.find((x) => x.id === btn.getAttribute("data-book-id"));
      if (book && window.BookReader) window.BookReader.open(book);
    });
  });

  window.onBookReaderClose = () => {
    initBooksPage();
    if (window.initMotion) window.initMotion();
  };
  if (window.initMotion) window.initMotion();

  // Deep link: books.html?book=the-sump or books.html#the-sump opens that book.
  const linkId = (new URLSearchParams(window.location.search).get("book") || window.location.hash.replace("#", "")).trim();
  if (linkId && !window.__openedBookFromUrl) {
    window.__openedBookFromUrl = true;
    const linked = window.BOOKS.find((x) => x.id === linkId);
    if (linked && (linked.epubUrl || linked.pdfUrl) && window.BookReader) window.setTimeout(() => window.BookReader.open(linked), 150);
  }
}

/* ============= PERSONAL PAGE ============= */
function initPersonalPage() {
  const bars = document.getElementById("skillBars");
  const creative = document.getElementById("creativeGrid");
  if (bars) {
    bars.innerHTML = SKILLS.technical
      .map(
        (s) => `
      <div class="skill-row">
        <div class="skill-head"><span class="skill-name">${esc(s.name)}</span><span class="skill-level">${s.level}%</span></div>
        <div class="skill-bar"><span class="skill-fill" data-level="${s.level}"></span></div>
      </div>`
      )
      .join("");
  }
  if (creative) {
    creative.innerHTML = SKILLS.creative
      .map(
        (c, i) => `
      <div class="creative-card">
        <span class="creative-index">${String(i + 1).padStart(2, "0")}</span>
        <h3>${esc(c.title)}</h3>
        <p>${esc(c.text)}</p>
      </div>`
      )
      .join("");
  }
}

/* ============= GLOBAL UI ============= */
function initNav() {
  const nav = document.getElementById("nav");
  if (nav) {
    const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  const page = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll("[data-nav]").forEach((a) => {
    if (a.dataset.nav === page) a.classList.add("is-active");
  });

  const burger = document.getElementById("navBurger");
  const menu = document.getElementById("mobileMenu");
  const close = document.getElementById("menuClose");
  if (burger && menu) {
    burger.addEventListener("click", () => menu.classList.add("open"));
    if (close) close.addEventListener("click", () => menu.classList.remove("open"));
    menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => menu.classList.remove("open")));
  }
}

function initCopyEmail() {
  document.querySelectorAll("[data-copy-email]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const email = "james@iamjames.lol";
      const status = document.getElementById("copyStatus");
      try {
        await navigator.clipboard.writeText(email);
        if (status) status.textContent = "Copied james@iamjames.lol";
      } catch (err) {
        if (status) status.textContent = email;
      }
      setTimeout(() => {
        if (status) status.textContent = "";
      }, 2400);
    });
  });
}

function initMusicPlayer() {
  const toggle = document.getElementById("playerToggle");
  const audio = document.getElementById("bgAudio");
  const timeEl = document.getElementById("playerTime");
  if (!toggle || !audio) return;

  const songs = Array.isArray(window.PLAYLIST) && window.PLAYLIST.length ? window.PLAYLIST : [];
  if (!songs.length) return;

  const artBtn = document.getElementById("playerArt");
  const artImg = document.getElementById("playerArtImg");
  const titleEl = document.getElementById("playerTitle");
  const artistEl = document.getElementById("playerArtist");
  const expandBtn = document.getElementById("playerExpand");
  const playIcon = toggle.querySelector(".play-icon");
  const pauseIcon = toggle.querySelector(".pause-icon");

  // Remember the current song and position across pages in this tab.
  const STATE_KEY = "iamjames-music";
  let savedState = null;
  try {
    const raw = sessionStorage.getItem(STATE_KEY);
    if (raw) savedState = JSON.parse(raw);
  } catch (err) {}
  let index = 0;
  if (savedState && Number.isInteger(savedState.i) && savedState.i >= 0 && savedState.i < songs.length) {
    index = savedState.i;
  }
  let isOpen = false;
  let lastActiveLyric = -1;
  let lastSavedTime = -1;

  let pageLeaving = false;
  window.addEventListener("pagehide", () => { pageLeaving = true; });
  window.addEventListener("beforeunload", () => { pageLeaving = true; });
  const saveState = () => {
    if (pageLeaving) return;
    try {
      sessionStorage.setItem(STATE_KEY, JSON.stringify({ i: index, t: audio.currentTime || 0 }));
    } catch (err) {}
  };

  const fmt = (s) => {
    if (!isFinite(s) || s < 0) s = 0;
    return Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
  };
  const activeSong = () => songs[index];

  /* ---------- Build overlay (skip on the Music page: it has the player inline) ---------- */
  const pageRoot = document.getElementById("musicPage");
  if (pageRoot) document.documentElement.classList.add("music-page-on");
  let overlay = null;
  if (!pageRoot) {
  overlay = document.createElement("div");
  overlay.className = "music-overlay";
  overlay.id = "musicOverlay";
  overlay.hidden = true;
  overlay.innerHTML = [
    '<div class="music-modal" role="dialog" aria-modal="true" aria-label="Music player">',
    '  <div class="music-head">',
    '    <span class="music-kicker"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18V5l12-2v13"></path><circle cx="6" cy="18" r="3"></circle><circle cx="18" cy="16" r="3"></circle></svg> Now playing</span>',
    '    <div class="music-head-right">',
    '      <span class="music-count" id="mpCount">1 / ' + songs.length + '</span>',
    '      <button type="button" class="music-close" id="mpClose" aria-label="Close player">✕</button>',
    '    </div>',
    '  </div>',
    '  <div class="music-body">',
    '    <div class="music-stage">',
    '      <div class="music-disc" id="mpDisc"><img id="mpDiscImg" alt=""></div>',
    '      <h2 class="music-title" id="mpTitle"></h2>',
    '      <p class="music-artist" id="mpArtist"></p>',
    '      <div class="music-progress">',
    '        <input type="range" id="mpSeek" min="0" max="100" value="0" step="0.1" aria-label="Seek">',
    '        <div class="music-times"><span id="mpCurrent">0:00</span><span id="mpDuration">0:00</span></div>',
    '      </div>',
    '      <div class="music-controls">',
    '        <button type="button" id="mpPrev" aria-label="Previous track"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><polygon points="19 20 9 12 19 4 19 20"></polygon><rect x="5" y="4" width="2.4" height="16"></rect></svg></button>',
    '        <button type="button" id="mpPlay" class="music-play" aria-label="Play or pause"><svg class="mp-play-icon" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 3 20 12 6 21 6 3"></polygon></svg><svg class="mp-pause-icon hidden" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><rect x="5" y="4" width="4" height="16"></rect><rect x="15" y="4" width="4" height="16"></rect></svg></button>',
    '        <button type="button" id="mpNext" aria-label="Next track"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 4 15 12 5 20 5 4"></polygon><rect x="16.6" y="4" width="2.4" height="16"></rect></svg></button>',
    '      </div>',
    '    </div>',
    '    <div class="music-side">',
    '      <div class="music-side-head">',
    '        <span class="music-side-label">Synced lyrics</span>',
    '        <button type="button" class="music-queue-btn" id="mpQueueToggle">Queue (' + songs.length + ')</button>',
    '      </div>',
    '      <div class="music-lyrics" id="mpLyrics"></div>',
    '      <div class="music-queue hidden" id="mpQueue"></div>',
    '    </div>',
    '  </div>',
    '</div>',
  ].join("\n");
  document.body.appendChild(overlay);
  }

  /* ---------- Translucent flag overlay on the Music page for one song ---------- */
  const FLAG_SONG_ID = "user-gods-chosen-people";
  let flagOverlay = null;
  if (pageRoot) {
    flagOverlay = document.createElement("div");
    flagOverlay.className = "flag-overlay";
    flagOverlay.setAttribute("aria-hidden", "true");
    flagOverlay.innerHTML =
      '<div class="flag-overlay-stripes"><span class="flag-triangle"></span></div>';
    document.body.appendChild(flagOverlay);
  }
  function updateFlagOverlay() {
    if (!flagOverlay) return;
    flagOverlay.classList.toggle("is-on", activeSong().id === FLAG_SONG_ID);
  }

  const root = pageRoot || overlay;
  const $ = (id) => root.querySelector("#" + id);
  const mpDisc = $("mpDisc");
  const mpDiscImg = $("mpDiscImg");
  const mpTitle = $("mpTitle");
  const mpArtist = $("mpArtist");
  const mpSeek = $("mpSeek");
  const mpCurrent = $("mpCurrent");
  const mpDuration = $("mpDuration");
  const mpPlay = $("mpPlay");
  const mpPrev = $("mpPrev");
  const mpNext = $("mpNext");
  const mpClose = $("mpClose");
  const mpLyrics = $("mpLyrics");
  const mpQueue = $("mpQueue");
  const mpQueueToggle = $("mpQueueToggle");
  const mpCount = $("mpCount");
  const mpPlayIcon = mpPlay.querySelector(".mp-play-icon");
  const mpPauseIcon = mpPlay.querySelector(".mp-pause-icon");

  /* ---------- Rendering ---------- */
  function renderLyrics() {
    const song = activeSong();
    lastActiveLyric = -1;
    mpLyrics.innerHTML = "";
    mpLyrics.scrollTop = 0;
    song.lyrics.forEach((line, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "music-lyric";
      b.dataset.index = String(i);
      b.textContent = line.text;
      b.addEventListener("click", () => {
        audio.currentTime = line.time;
        if (audio.paused) audio.play().catch(() => {});
      });
      mpLyrics.appendChild(b);
    });
    highlightLyric(audio.currentTime || 0);
  }

  function highlightLyric(t) {
    const lines = activeSong().lyrics;
    if (!lines.length) return;
    let active = 0;
    for (let i = 0; i < lines.length; i++) {
      if (t >= lines[i].time) active = i;
    }
    const nodes = mpLyrics.children;
    for (let i = 0; i < nodes.length; i++) {
      nodes[i].classList.toggle("is-active", i === active);
      nodes[i].classList.toggle("is-past", i < active);
    }
    if (active !== lastActiveLyric && nodes[active]) {
      lastActiveLyric = active;
      const el = nodes[active];
      mpLyrics.scrollTo({
        top: el.offsetTop - mpLyrics.clientHeight / 2 + el.clientHeight / 2,
        behavior: "smooth",
      });
    }
  }

  function renderQueue() {
    mpQueue.innerHTML = "";
    songs.forEach((song, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "music-queue-item" + (i === index ? " is-current" : "");
      b.innerHTML =
        '<span class="music-queue-art"><img src="' + esc(song.coverUrl) + '" alt="" loading="lazy"></span>' +
        '<span class="music-queue-text"><span class="music-queue-title">' + esc(song.title) + '</span><span class="music-queue-artist">' + esc(song.artist) + '</span></span>';
      b.addEventListener("click", () => {
        loadTrack(i, true);
        mpQueue.classList.add("hidden");
        mpLyrics.classList.remove("hidden");
        mpQueueToggle.classList.remove("is-active");
      });
      mpQueue.appendChild(b);
    });
  }

  function syncUI() {
    const song = activeSong();
    const cover = song.coverUrl || "";
    if (artImg) {
      artImg.src = cover;
      artImg.alt = song.title + " album art";
    }
    mpDiscImg.src = cover;
    mpDiscImg.alt = song.title + " album art";
    mpTitle.textContent = song.title;
    mpArtist.textContent = song.artist + " • " + song.album;
    if (titleEl) titleEl.textContent = song.title;
    if (artistEl) artistEl.textContent = song.artist;
    timeEl.textContent = "0:00";
    mpCurrent.textContent = "0:00";
    mpCount.textContent = index + 1 + " / " + songs.length;
    mpDuration.textContent = fmt(song.duration || 0);
    mpSeek.max = String(song.duration || 100);
    mpSeek.value = "0";
    renderLyrics();
    renderQueue();
    updateMediaSession();
    updateFlagOverlay();
  }

  /* ---------- Lock-screen and headphone controls (Media Session) ---------- */
  const hasMediaSession = "mediaSession" in navigator;
  function updateMediaSession() {
    if (!hasMediaSession) return;
    const song = activeSong();
    try {
      if (typeof MediaMetadata !== "undefined") {
        const artwork = [];
        if (song.coverUrl) {
          artwork.push({ src: new URL(song.coverUrl, location.href).href, sizes: "512x512" });
        }
        navigator.mediaSession.metadata = new MediaMetadata({
          title: song.title,
          artist: song.artist,
          album: song.album || "",
          artwork: artwork,
        });
      }
    } catch (err) {}
    const handlers = {
      play: () => {
        const pr = audio.play();
        if (pr && pr.catch) pr.catch(function () {});
      },
      pause: () => audio.pause(),
      previoustrack: () => goPrev(),
      nexttrack: () => goNext(),
      seekto: (d) => {
        if (d && typeof d.seekTime === "number") audio.currentTime = d.seekTime;
      },
      seekbackward: (d) => {
        audio.currentTime = Math.max(0, audio.currentTime - ((d && d.seekOffset) || 10));
      },
      seekforward: (d) => {
        audio.currentTime = Math.min(audio.duration || 1e9, audio.currentTime + ((d && d.seekOffset) || 10));
      },
    };
    Object.keys(handlers).forEach((name) => {
      try {
        navigator.mediaSession.setActionHandler(name, handlers[name]);
      } catch (err) {}
    });
  }
  function updateMediaPosition(t, d) {
    if (!hasMediaSession || typeof navigator.mediaSession.setPositionState !== "function") return;
    if (!isFinite(d) || d <= 0) return;
    try {
      navigator.mediaSession.setPositionState({
        duration: d,
        playbackRate: audio.playbackRate || 1,
        position: Math.max(0, Math.min(t, d)),
      });
    } catch (err) {}
  }

  function setPlayingUI(playing) {
    if (playIcon) playIcon.classList.toggle("hidden", playing);
    if (pauseIcon) pauseIcon.classList.toggle("hidden", !playing);
    mpPlayIcon.classList.toggle("hidden", playing);
    mpPauseIcon.classList.toggle("hidden", !playing);
    mpDisc.classList.toggle("is-spinning", playing);
    toggle.setAttribute("aria-label", playing ? "Pause " + activeSong().title : "Play " + activeSong().title);
    if (hasMediaSession) {
      try {
        navigator.mediaSession.playbackState = playing ? "playing" : "paused";
      } catch (err) {}
    }
  }

  function loadTrack(i, autoplay) {
    index = (i + songs.length) % songs.length;
    const song = activeSong();
    audio.src = song.audioUrl;
    audio.load();
    syncUI();
    if (autoplay) {
      audio.play().catch(() => setPlayingUI(false));
    } else {
      setPlayingUI(false);
    }
    lastSavedTime = -1;
    saveState();
  }

  /* ---------- Controls ---------- */
  const togglePlay = () => {
    if (audio.paused) {
      audio.play().catch(() => setPlayingUI(false));
    } else {
      audio.pause();
    }
  };

  toggle.addEventListener("click", togglePlay);
  mpPlay.addEventListener("click", togglePlay);

  const goNext = () => loadTrack(index + 1, true);
  const goPrev = () => loadTrack(index - 1, true);

  mpNext.addEventListener("click", goNext);
  mpPrev.addEventListener("click", goPrev);
  audio.addEventListener("ended", goNext);

  audio.addEventListener("play", () => {
    setPlayingUI(true);
    updateMediaSession();
  });
  audio.addEventListener("pause", () => {
    setPlayingUI(false);
    saveState();
  });
  audio.addEventListener("loadedmetadata", () => {
    if (isFinite(audio.duration) && audio.duration > 0) {
      mpSeek.max = String(audio.duration);
      mpDuration.textContent = fmt(audio.duration);
    }
  });
  audio.addEventListener("timeupdate", () => {
    const t = audio.currentTime || 0;
    const d = isFinite(audio.duration) && audio.duration > 0 ? audio.duration : activeSong().duration || 100;
    timeEl.textContent = fmt(t);
    mpCurrent.textContent = fmt(t);
    mpSeek.value = String(Math.min(t, d));
    highlightLyric(t);
    updateMediaPosition(t, d);
    if (Math.abs(t - lastSavedTime) > 1.5) {
      lastSavedTime = t;
      saveState();
    }
  });
  mpSeek.addEventListener("input", () => {
    audio.currentTime = parseFloat(mpSeek.value);
    highlightLyric(audio.currentTime || 0);
  });

  mpQueueToggle.addEventListener("click", () => {
    const showQueue = mpQueue.classList.contains("hidden");
    mpQueue.classList.toggle("hidden", !showQueue);
    mpLyrics.classList.toggle("hidden", showQueue);
    mpQueueToggle.classList.toggle("is-active", showQueue);
  });

  /* ---------- Open / close overlay ---------- */
  function openPlayer() {
    if (!overlay || isOpen) return;
    isOpen = true;
    overlay.hidden = false;
    requestAnimationFrame(() => overlay.classList.add("is-open"));
    document.documentElement.classList.add("music-locked");
    lastActiveLyric = -1;
    highlightLyric(audio.currentTime || 0);
  }

  function closePlayer() {
    if (!isOpen) return;
    isOpen = false;
    overlay.classList.remove("is-open");
    document.documentElement.classList.remove("music-locked");
    window.setTimeout(() => {
      if (!isOpen) overlay.hidden = true;
    }, 220);
  }

  if (artBtn) artBtn.addEventListener("click", openPlayer);
  if (expandBtn) expandBtn.addEventListener("click", openPlayer);
  if (mpClose) mpClose.addEventListener("click", closePlayer);
  if (overlay) {
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) closePlayer();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && isOpen) closePlayer();
  });

  /* ---------- Init ---------- */
  audio.src = activeSong().audioUrl;
  syncUI();
  setPlayingUI(false);
  const restoreTime = savedState && savedState.i === index ? Number(savedState.t) || 0 : 0;
  if (restoreTime > 0.5) {
    const applyRestore = () => {
      const d = isFinite(audio.duration) ? audio.duration : 0;
      const t = d ? Math.min(restoreTime, Math.max(0, d - 1)) : restoreTime;
      audio.currentTime = t;
      timeEl.textContent = fmt(t);
      mpCurrent.textContent = fmt(t);
      mpSeek.value = String(t);
      highlightLyric(t);
    };
    if (audio.readyState >= 1) applyRestore();
    else audio.addEventListener("loadedmetadata", applyRestore, { once: true });
  }
  window.closeMusicPlayer = closePlayer;
}

document.addEventListener("DOMContentLoaded", () => {
  initNav();
  initHome();
  initProjectsPage();
  initDetailPage();
  initBooksPage();
  initPersonalPage();
  initCopyEmail();
  initMusicPlayer();
});


/* ============= PWA SERVICE WORKER ============= */
if ("serviceWorker" in navigator && window.isSecureContext) {
  window.addEventListener("load", function () {
    navigator.serviceWorker.register("sw.js").catch(function () {});
  });
}
