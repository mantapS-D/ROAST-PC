
// ==============================
// НАСТРОЙКИ САЙТА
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
    const savedSettings = localStorage.getItem("roastSettings");

    if (savedSettings) {
        siteSettings = {
            ...defaultSettings,
            ...JSON.parse(savedSettings)
        };
    }
} catch (error) {
    console.log("Ошибка загрузки настроек");
}

function applySettings() {
    particlesToggle.checked = siteSettings.particles;
    soundToggle.checked = siteSettings.sound;
    cursorToggle.checked = siteSettings.cursor;
    animationsToggle.checked = siteSettings.animations;

    canvas.style.display = siteSettings.particles ? "block" : "none";

    document.body.classList.toggle(
        "no-animations",
        !siteSettings.animations
    );

    document.body.style.cursor = siteSettings.cursor ? "none" : "auto";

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


// ==============================
// СБРОС НАСТРОЕК
// ==============================

resetSettings.addEventListener("click", function() {
    siteSettings = { ...defaultSettings };
    saveSettings();
});


// ==============================
// СЧЕТЧИКИ
// ==============================

let counters = document.querySelectorAll(".counter");

let counterObserver = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
        if (entry.isIntersecting) {
            let counter = entry.target;
            let target = Number(counter.dataset.target);

            if (!siteSettings.animations) {
                counter.textContent = target;
                counterObserver.unobserve(counter);
                return;
            }

            let current = 0;
            let speed = 3000;
            let increment = target / (speed / 16);

            let timer = setInterval(function() {
                current += increment;

                if (current >= target) {
                    counter.textContent = target;
                    clearInterval(timer);
                } else {
                    counter.textContent = Math.floor(current);
                }
            }, 16);

            counterObserver.unobserve(counter);
        }
    });
}, {
    threshold: 0.5
});

counters.forEach(function(counter) {
    counterObserver.observe(counter);
});


// ==============================
// ЭФФЕКТЫ КУРСОРА
// ==============================

document.addEventListener("mousemove", function(e) {
    if (!siteSettings.cursor) return;

    let trail = document.createElement("div");

    trail.classList.add("cursor-trail");

    trail.style.left = e.clientX + "px";
    trail.style.top = e.clientY + "px";

    document.body.appendChild(trail);

    setTimeout(function() {
        trail.remove();
    }, 500);
});

document.addEventListener("click", function(e) {
    if (!siteSettings.cursor) return;

    let effect = document.createElement("div");

    effect.classList.add("cursor-click");

    effect.style.left = e.clientX + "px";
    effect.style.top = e.clientY + "px";

    document.body.appendChild(effect);

    setTimeout(function() {
        effect.remove();
    }, 400);
});


// ==============================
// ЗАГРУЗЧИК
// ==============================

window.addEventListener("load", function() {
    let loader = document.getElementById("loader");

    setTimeout(function() {
        loader.classList.add("hide");
    }, 2200);
});


// ==============================
// ЧАСТИЦЫ НА ФОНЕ
// ==============================

const canvas = document.getElementById("particles");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let particles = [];
let animationFrame;
let particlesRunning = false;

// Позиция курсора
let mouse = {
    x: null,
    y: null,
    radius: 120
};

// Отслеживание курсора
window.addEventListener("mousemove", function(e) {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
});

window.addEventListener("mouseout", function(e) {
    if (!e.relatedTarget) {
        mouse.x = null;
        mouse.y = null;
    }
});

// Создание частиц
for (let i = 0; i < 70; i++) {
    particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 3 + 1,
        speedX: (Math.random() - 0.5) * 0.7,
        speedY: (Math.random() - 0.5) * 0.7
    });
}

// Анимация частиц
function animate() {
    if (!particlesRunning) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    particles.forEach(function(p) {

        // Обычное движение
        p.x += p.speedX;
        p.y += p.speedY;

        // Реакция на курсор
        if (mouse.x !== null && mouse.y !== null) {
            let dx = p.x - mouse.x;
            let dy = p.y - mouse.y;

            let distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < mouse.radius && distance > 0) {
                let force = (mouse.radius - distance) / mouse.radius;

                p.x += (dx / distance) * force * 3;
                p.y += (dy / distance) * force * 3;
            }
        }

        // Границы экрана
        if (p.x < 0 || p.x > canvas.width) {
            p.speedX *= -1;
        }

        if (p.y < 0 || p.y > canvas.height) {
            p.speedY *= -1;
        }

        // Отрисовка
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);

        ctx.fillStyle = "rgba(143, 213, 199, 0.7)";
        ctx.shadowBlur = 10;
        ctx.shadowColor = "#8fd5c7";

        ctx.fill();
    });

    animationFrame = requestAnimationFrame(animate);
}


// Запуск частиц
function startParticles() {
    if (particlesRunning) return;

    particlesRunning = true;
    animate();
}


// Остановка частиц
function stopParticles() {
    particlesRunning = false;
    cancelAnimationFrame(animationFrame);

    ctx.clearRect(0, 0, canvas.width, canvas.height);
}


// Изменение размера окна
window.addEventListener("resize", function() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
});


// ==============================
// ЗАПУСК НАСТРОЕК
// ==============================

applySettings();
