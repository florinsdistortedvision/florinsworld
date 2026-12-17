function playbackChange(number) {
    changeShowStatus(number);
    changeImgSet(number);

    setTimeout(() => {
        switch (number) {
            case 1:
                bpHeader.textContent = "Consistent volume.";
                bpP.textContent = "Audio normalization keeps quiet and loud tracks at a comfortable level.";
                bpPTwo.textContent = "Enable or disable it whenever you like in Settings.";
                break;

            case 2:
                bpHeader.textContent = "Shape your sound.";
                bpP.textContent = "A 10-band equalizer comes with balanced presets, plus a custom preset you can tune to your headphones and taste.";
                bpPTwo.textContent = "Your custom preset is saved automatically for future listening.";
                break;

            case 3:
                bpHeader.textContent = "Find your music.";
                bpP.textContent = "Search your entire library to get to the music you're looking for.";
                bpPTwo.textContent = "Search is limited to music and playlists already represented in your Hora Player library; it is not a search for music available on the internet.";
                break;

            case 4:
                bpHeader.textContent = "Smart shuffle.";
                bpP.textContent = "A more thoughtful shuffle that keeps your listening experience feeling connected.";
                bpPTwo.textContent = "Choose Default for a completely random mix or Smart to spread songs by the same artists throughout the queue.";
                break;

            case 5:
                bpHeader.textContent = "A home that knows your music.";
                bpP.textContent = "Your homepage brings together recently played music, recent additions, and listening statistics.";
                bpPTwo.textContent = "Everything is stored locally on your PC, keeping your listening habits private and offline.";
                break;

            case 6:
                bpHeader.textContent = "Keyboard shortcuts.";
                bpP.textContent = "Control playback without reaching for the mouse.";
                bpPTwo.textContent = "Convenient key combinations make it easy to manage your listening and keep your music within reach while you focus on what you're doing.";
                break;

            case 7:
                bpHeader.textContent = "Your artists, your artwork.";
                bpP.textContent = "Bring the artist pictures you already have into Hora, so your library looks the way you want.";
                bpPTwo.textContent = "From chart-topping names to underground discoveries, put a face to every artist in your collection.";
                break;

            default:
                bpHeader.textContent = "Your music, your files.";
                bpP.textContent = "Hora plays the local library you already own: MP3, WMA, AAC, ALAC, WAV, FLAC and AIFF.";
                bpPTwo.textContent = "Hora never rewrites your tags or moves a single file. Hora stores your library separately from your audio files.";
                break;
        }
    }, 200);
}

function nativeChange(number) {
    changeShowStatus(number, "Native");
    changeImgSet(number, "Native");

    setTimeout(() => {
        switch (number) {
            case 9:
                bpHeaderNative.textContent = "System-wide playback controls.";
                bpPNative.textContent = "Control Hora through Windows media controls and supported Bluetooth headset buttons.";
                break;

            case 10:
                bpHeaderNative.textContent = "Your keyboard’s media keys just work.";
                bpPNative.textContent = "Play, pause and skip from anywhere in Windows.";
                break;

            case 11:
                bpHeaderNative.textContent = "Exclusive mode.";
                bpPNative.textContent = "Take exclusive control of your audio device, bypassing the shared Windows audio mixer.";
                break;

            case 12:
                bpHeaderNative.textContent = "Follows your audio device.";
                bpPNative.textContent = "Hora uses the Windows audio device’s mix rate and resamples tracks when their sample rate differs.";
                break;

            case 13:
                bpHeaderNative.textContent = "Lightweight by design.";
                bpPNative.textContent = "Quick to launch, with low CPU usage that keeps Hora out of your way. Hora's performance and visual experience have been tested on modest hardware with just 4 GB of RAM and less than 1 GB of dedicated graphics memory.";
                break;

            default:
                bpHeaderNative.textContent = "A real Windows 11 app.";
                bpPNative.textContent = "Hora is not a website in a window. It’s built to match the Windows 11 design language, so it feels like part of the system.";
                break;
        }
    }, 200);
}

function doinaChange(number) {
    changeShowStatus(number, "Doina");
    changeImgSet(number, "Doina");

    setTimeout(() => {
        switch (number) {
            case 16:
                bpHeaderDoina.textContent = "Your lyrics, kept.";
                bpPDoina.textContent = "Add lyrics yourself or enable online lookup to save missing lyrics from LRCLIB in Doina Mode.";
                break;

            case 17:
                bpHeaderDoina.textContent = "Click a line, jump there.";
                bpPDoina.textContent = "Tap a synchronized lyric line to go straight to that moment in the song.";
                break;

            default:
                bpHeaderDoina.textContent = "Just you and the music.";
                bpPDoina.textContent = "A minimal, focused view built around the song, with synced or plain lyrics.";
                break;
        }
    }, 200);
}

const CAROUSEL_OFFSETS = { "": 0, Native: 8, Doina: 15 };
const CAROUSEL_COUNTS = { "": 8, Native: 6, Doina: 3 };
const CAROUSEL_HANDLERS = { "": playbackChange, Native: nativeChange, Doina: doinaChange };

function changeShowStatus(number, category = "") {
    const offset = CAROUSEL_OFFSETS[category];
    const buttons = document.querySelectorAll(`#tabCarousel${category} button`);

    buttons.forEach((button, i) => {
        const isSelected = i === number - offset;
        button.toggleAttribute("shown", isSelected);
        button.setAttribute("aria-selected", isSelected ? "true" : "false");
        if (isSelected) {
            button.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
        }
    });
}

function stepCarousel(category, delta) {
    const buttons = Array.from(document.querySelectorAll(`#tabCarousel${category} button`));
    const currentIndex = buttons.findIndex(b => b.hasAttribute("shown"));
    const count = CAROUSEL_COUNTS[category];
    const nextIndex = (currentIndex + delta + count) % count;
    const targetNumber = CAROUSEL_OFFSETS[category] + nextIndex;
    CAROUSEL_HANDLERS[category](targetNumber);
}

function changeImgSet(number, category = "") {
    const content = document.getElementById(`bpContent${category}`);
    const imgSet = document.getElementById(`bpSrcSet${category}`);
    const img = document.getElementById(`bpSrc${category}`);

    content.style.opacity = 0;

    setTimeout(() => {
        imgSet.srcset = `./assets/${number}_d.png`;
        img.src = `./assets/${number}.png`;
        content.style.opacity = 1;
    }, 200);
}
