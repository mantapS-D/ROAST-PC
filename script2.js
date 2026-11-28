
// ==============================
// ФОРМА И ПРОГРЕСС
// ==============================

let nameInput = document.getElementById("username");
let phoneInput = document.getElementById("phone");

let cityInputs = document.querySelectorAll('input[name="city"]');

let progressFill = document.getElementById("progress-fill");
let progressText = document.getElementById("progress-text");

let bookingForm = document.getElementById("bookingForm");
let successMessage = document.getElementById("success-message");

let submitButton = bookingForm.querySelector(".submit-btn");


function updateProgress() {

    let progress = 0;

    if (nameInput.value.trim().length >= 2) {
        progress += 33;
    }

    if ([...cityInputs].some(city => city.checked)) {
        progress += 34;
    }

    if (phoneInput.value.trim().length >= 10) {
        progress += 33;
    }

    progressFill.style.width = progress + "%";
    progressText.textContent = progress + "%";

}


nameInput.addEventListener("input", updateProgress);
phoneInput.addEventListener("input", updateProgress);

cityInputs.forEach(function(city) {
    city.addEventListener("change", updateProgress);
});



bookingForm.addEventListener("submit", function(event) {

    event.preventDefault();

    if (!bookingForm.checkValidity()) {
        bookingForm.reportValidity();
        return;
    }

    let name = nameInput.value;
    let phone = phoneInput.value;

    let city = document.querySelector(
        'input[name="city"]:checked'
    ).value;

    let date = new Date().toLocaleString("ru-RU");

    let data = `
========== ROAST PC ==========

Имя: ${name}
Город: ${city}
Телефон: ${phone}

Дата заявки: ${date}

==============================
`;

    let file = new Blob(
        [data],
        { type: "text/plain;charset=utf-8" }
    );

    let link = document.createElement("a");

    link.href = URL.createObjectURL(file);
    link.download = "roast-pc-form.txt";

    link.click();

    URL.revokeObjectURL(link.href);

    progressFill.style.width = "100%";
    progressText.textContent = "100%";

    successMessage.classList.add("show");
    successMessage.textContent = "✓ Заявка успешно отправлена!";

    submitButton.textContent = "Готово!";
    submitButton.disabled = true;

});



// ==============================
// НАСТРОЙКИ
// ==============================

const settingsOverlay = document.getElementById("settings-overlay");

const settingsButton = document.getElementById("open-settings");
const closeSettings = document.getElementById("close-settings");
const resetSettings = document.getElementById("reset-settings");

const particlesToggle = document.getElementById("particles-toggle");
const soundToggle = document.getElementById("sound-toggle");
const cursorToggle = document.getElementById("cursor-toggle");
const animationsToggle = document.getElementById("animations-toggle");


const defaultSettings = {
    particles: true,
    sound: true,
    cursor: true,
    animations: true
};

let siteSettings = { ...defaultSettings };


try {

    let savedSettings = localStorage.getItem("roastSettings");

    if (savedSettings) {
        let parsedSettings = JSON.parse(savedSettings);

        if (
            parsedSettings &&
            typeof parsedSettings === "object" &&
            !Array.isArray(parsedSettings)
        ) {
            siteSettings = {
                ...defaultSettings,
                ...parsedSettings
            };
        }
    }

} catch (error) {

    console.log("Ошибка загрузки настроек");

}


// ==============================
// ПРИМЕНЕНИЕ НАСТРОЕК
// ==============================

function applySettings() {

    particlesToggle.checked = siteSettings.particles;
    soundToggle.checked = siteSettings.sound;
    cursorToggle.checked = siteSettings.cursor;
    animationsToggle.checked = siteSettings.animations;

    document.body.classList.toggle(
        "custom-cursor",
        siteSettings.cursor
    );

    document.body.classList.toggle(
        "no-animations",
        !siteSettings.animations
    );

    if (siteSettings.particles) {
        startParticles();
    } else {
        stopParticles();
    }

}


function saveSettings() {

    try {

        localStorage.setItem(
            "roastSettings",
            JSON.stringify(siteSettings)
        );

    } catch (error) {

        console.log("Не удалось сохранить настройки");

    }

    applySettings();

}


// ==============================
// ОКНО НАСТРОЕК
// ==============================

settingsButton.addEventListener("click", function() {
    settingsOverlay.classList.add("active");
});

closeSettings.addEventListener("click", function() {
    settingsOverlay.classList.remove("active");
});

settingsOverlay.addEventListener("click", function(event) {

    if (event.target === settingsOverlay) {
        settingsOverlay.classList.remove("active");
    }

});

document.addEventListener("keydown", function(event) {

    if (event.key === "Escape") {
        settingsOverlay.classList.remove("active");
    }

});


// ==============================
// ПЕРЕКЛЮЧАТЕЛИ
// ==============================

particlesToggle.addEventListener("change", function() {
    siteSettings.particles = particlesToggle.checked;
    saveSettings();
});

soundToggle.addEventListener("change", function() {
    siteSettings.sound = soundToggle.checked;
    saveSettings();
});

cursorToggle.addEventListener("change", function() {
    siteSettings.cursor = cursorToggle.checked;
    saveSettings();
});

animationsToggle.addEventListener("change", function() {
    siteSettings.animations = animationsToggle.checked;
    saveSettings();
});


resetSettings.addEventListener("click", function() {

    siteSettings = { ...defaultSettings };

    saveSettings();

});


// ==============================
// ЭФФЕКТЫ КУРСОРА
// ==============================

document.addEventListener("mousemove", function(event) {

    if (!siteSettings.cursor) return;

    let trail = document.createElement("div");

    trail.classList.add("cursor-trail");

    trail.style.left = event.clientX + "px";
    trail.style.top = event.clientY + "px";

    document.body.appendChild(trail);

    setTimeout(function() {
        trail.remove();
    }, 500);

});


document.addEventListener("click", function(event) {

    if (!siteSettings.cursor) return;

    let effect = document.createElement("div");

    effect.classList.add("cursor-click");

    effect.style.left = event.clientX + "px";
    effect.style.top = event.clientY + "px";

    document.body.appendChild(effect);

    setTimeout(function() {
        effect.remove();
    }, 400);

});


// ==============================
// ЧАСТИЦЫ
// ==============================

const canvas = document.getElementById("particles");
const ctx = canvas.getContext("2d");

let particles = [];
let animationFrame;
let particlesRunning = false;


function resizeCanvas() {

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

}


resizeCanvas();


for (let i = 0; i < 70; i++) {

    particles.push({

        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,

        size: Math.random() * 3 + 1,

        speedX: (Math.random() - 0.5) * 0.7,
        speedY: (Math.random() - 0.5) * 0.7

    });

}


function animateParticles() {

    if (!particlesRunning) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    particles.forEach(function(p) {

        p.x += p.speedX;
        p.y += p.speedY;

        if (p.x < 0 || p.x > canvas.width) {
            p.speedX *= -1;
        }

        if (p.y < 0 || p.y > canvas.height) {
            p.speedY *= -1;
        }

        ctx.beginPath();

        ctx.arc(
            p.x,
            p.y,
            p.size,
            0,
            Math.PI * 2
        );

        ctx.fillStyle = "rgba(143, 213, 199, 0.7)";
        ctx.shadowBlur = 10;
        ctx.shadowColor = "#8fd5c7";

        ctx.fill();

    });

    animationFrame = requestAnimationFrame(animateParticles);

}


function startParticles() {

    if (particlesRunning) return;

    particlesRunning = true;

    animateParticles();

}


function stopParticles() {

    particlesRunning = false;

    cancelAnimationFrame(animationFrame);

    ctx.clearRect(0, 0, canvas.width, canvas.height);

}


window.addEventListener("resize", resizeCanvas);


// ==============================
// ЗВУК КЛАВИШ
// ==============================

const audioCtx = new (
    window.AudioContext || window.webkitAudioContext
)();


function playKeySound() {

    if (!siteSettings.sound) return;

    if (audioCtx.state === "suspended") {
        audioCtx.resume();
    }

    const oscillator = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    oscillator.type = "triangle";

    oscillator.frequency.setValueAtTime(
        180,
        audioCtx.currentTime
    );

    oscillator.frequency.exponentialRampToValueAtTime(
        65,
        audioCtx.currentTime + 0.04
    );

    gain.gain.setValueAtTime(
        0.12,
        audioCtx.currentTime
    );

    gain.gain.exponentialRampToValueAtTime(
        0.001,
        audioCtx.currentTime + 0.05
    );

    oscillator.connect(gain);
    gain.connect(audioCtx.destination);

    oscillator.start();

    oscillator.stop(audioCtx.currentTime + 0.05);

}


document.addEventListener("keydown", function(event) {

    if (event.repeat) return;

    if (
        event.ctrlKey ||
        event.altKey ||
        event.metaKey
    ) return;

    playKeySound();

});


// ==============================
// ЗАПУСК
// ==============================

applySettings();
