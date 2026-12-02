// расширение для guinea pig world - режимы игры и миссии

// миссии с прогрессией сложности
const MISSIONS = [
    { id: 1, name: 'первые шаги', nameEn: 'first steps', desc: 'съешь 2 еды', descEn: 'eat 2 food', goal: { type: 'eat', count: 2 }, reward: 50 },
    { id: 2, name: 'исследователь', nameEn: 'explorer', desc: 'посети двор', descEn: 'visit the yard', goal: { type: 'visitYard', count: 1 }, reward: 75 },
    { id: 3, name: 'охотник', nameEn: 'hunter', desc: 'победи 1 жука', descEn: 'defeat 1 beetle', goal: { type: 'enemy', count: 1 }, reward: 100 },
    { id: 4, name: 'любитель еды', nameEn: 'food lover', desc: 'съешь 5 еды', descEn: 'eat 5 food', goal: { type: 'eat', count: 5 }, reward: 120 },
    { id: 5, name: 'акробат', nameEn: 'acrobat', desc: 'прыгни 10 раз', descEn: 'jump 10 times', goal: { type: 'jump', count: 10 }, reward: 80 },
    { id: 6, name: 'истребитель', nameEn: 'exterminator', desc: 'победи 3 жуков', descEn: 'defeat 3 beetles', goal: { type: 'enemy', count: 3 }, reward: 180 },
    { id: 7, name: 'коллекционер', nameEn: 'collector', desc: 'собери 500 монет', descEn: 'collect 500 coins', goal: { type: 'coins', count: 500 }, reward: 200 },
    { id: 8, name: 'марафонец', nameEn: 'marathon runner', desc: 'играй 5 минут', descEn: 'play for 5 minutes', goal: { type: 'time', count: 300 }, reward: 150 },
    { id: 9, name: 'гурман', nameEn: 'gourmet', desc: 'съешь 10 еды', descEn: 'eat 10 food', goal: { type: 'eat', count: 10 }, reward: 250 },
    { id: 10, name: 'босс битва', nameEn: 'boss battle', desc: 'победи босса', descEn: 'defeat the boss', goal: { type: 'boss', count: 1 }, reward: 500 }
];

// состояние режима игры
let gameModeState = {
    mode: 'freeplay', // 'freeplay' или 'missions'
    currentMission: 0,
    missionProgress: {},
    completedMissions: [],
    creditsShown: false,
    speechSynthEnabled: true
};

// загрузка состояния
function loadGameModeState() {
    try {
        const saved = localStorage.getItem('guinea_pig_game_mode');
        if (saved) {
            const data = JSON.parse(saved);
            gameModeState = { ...gameModeState, ...data };
        }
    } catch (e) {
        console.warn('не удалось загрузить режим игры');
    }
}

// сохранение состояния
function saveGameModeState() {
    try {
        localStorage.setItem('guinea_pig_game_mode', JSON.stringify(gameModeState));
    } catch (e) {
        console.warn('не удалось сохранить режим игры');
    }
}

// проверка прогресса миссии
function updateMissionProgress(type, value = 1) {
    if (gameModeState.mode !== 'missions') return;

    const mission = MISSIONS[gameModeState.currentMission];
    if (!mission || gameModeState.completedMissions.includes(mission.id)) return;

    if (mission.goal.type === type) {
        if (!gameModeState.missionProgress[mission.id]) {
            gameModeState.missionProgress[mission.id] = 0;
        }

        if (type === 'coins' || type === 'time') {
            gameModeState.missionProgress[mission.id] = value;
        } else {
            gameModeState.missionProgress[mission.id] += 1;
        }

        // проверка завершения
        if (gameModeState.missionProgress[mission.id] >= mission.goal.count) {
            completeMission(mission);
        }

        saveGameModeState();
        updateMissionUI();
    }
}

// завершение миссии
function completeMission(mission) {
    gameModeState.completedMissions.push(mission.id);

    if (typeof G !== 'undefined') {
        G.coins += mission.reward;
        if (typeof popText === 'function' && typeof playerRig !== 'undefined') {
            const lang = G.settings?.language || 'ru';
            popText(playerRig.root.position, `${lang === 'en' ? 'mission complete' : 'миссия выполнена'}! +${mission.reward}`);
        }
    }

    // следующая миссия или титры
    if (gameModeState.currentMission < MISSIONS.length - 1) {
        gameModeState.currentMission++;
    } else if (!gameModeState.creditsShown) {
        showCredits();
    }

    saveGameModeState();
}

// показать титры
function showCredits() {
    gameModeState.creditsShown = true;
    saveGameModeState();

    const overlay = document.createElement('div');
    overlay.id = 'credits-overlay';
    overlay.style.cssText = `
        position: fixed;
        inset: 0;
        z-index: 100;
        background: linear-gradient(180deg, #0a0e1a 0%, #1a1f2e 100%);
        display: flex;
        align-items: center;
        justify-content: center;
        animation: fadeIn 0.5s ease;
    `;

    const content = document.createElement('div');
    content.style.cssText = `
        text-align: center;
        color: white;
        max-width: 600px;
        padding: 40px;
        animation: slideUp 1s ease;
    `;

    const lang = (typeof G !== 'undefined' && G.settings?.language === 'en') ? 'en' : 'ru';

    content.innerHTML = `
        <h1 style="font-size: 48px; font-weight: 900; margin-bottom: 40px; color: #7be828;">
            ${lang === 'en' ? 'CREDITS' : 'ТИТРЫ'}
        </h1>
        <div style="font-size: 20px; line-height: 2; margin-bottom: 50px;">
            <p style="font-weight: 800; margin-bottom: 20px;">${lang === 'en' ? 'Cast' : 'В ролях'}:</p>
            <p>Кийков</p>
            <p>Наталья</p>
            <p>Азамат</p>
            <p>Ричи</p>
            <p>Лео</p>
        </div>
        <div style="font-size: 16px; margin-top: 60px; padding: 20px; border: 2px solid #7be828; border-radius: 16px; background: rgba(123, 232, 40, 0.1);">
            <p style="font-size: 24px; font-weight: 900; margin-bottom: 10px;">
                ${lang === 'en' ? 'You completed the guinea pig game!' : 'Ты прошёл игру про морских свинок!'}
            </p>
            <p style="font-size: 18px; color: #67e8f9;">
                ${lang === 'en' ? 'Are you bored?' : 'Тебе скучно?'}
            </p>
        </div>
        <button id="credits-close" style="
            margin-top: 40px;
            padding: 12px 32px;
            font-size: 16px;
            font-weight: 800;
            color: white;
            background: linear-gradient(180deg, #7be828 0%, #3aa80c 100%);
            border: 3px solid white;
            border-radius: 16px;
            cursor: pointer;
            box-shadow: 0 6px 0 #236905;
        ">${lang === 'en' ? 'BACK TO MENU' : 'В МЕНЮ'}</button>
    `;

    overlay.appendChild(content);
    document.body.appendChild(overlay);

    const style = document.createElement('style');
    style.textContent = `
        @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
        }
        @keyframes slideUp {
            from { transform: translateY(30px); opacity: 0; }
            to { transform: translateY(0); opacity: 1; }
        }
        #credits-close:active {
            transform: translateY(3px);
            box-shadow: 0 3px 0 #236905;
        }
    `;
    document.head.appendChild(style);

    document.getElementById('credits-close').addEventListener('click', () => {
        overlay.remove();
        if (typeof setScreenMode === 'function') {
            setScreenMode('menu');
        }
    });
}

// обновление ui миссий
function updateMissionUI() {
    const widget = document.getElementById('mission-widget');
    if (!widget) return;

    if (gameModeState.mode !== 'missions') {
        widget.style.display = 'none';
        return;
    }

    widget.style.display = '';

    const mission = MISSIONS[gameModeState.currentMission];
    if (!mission) return;

    const progress = gameModeState.missionProgress[mission.id] || 0;
    const lang = (typeof G !== 'undefined' && G.settings?.language === 'en') ? 'en' : 'ru';

    document.getElementById('mission-title').textContent = lang === 'en' ? mission.nameEn : mission.name;
    document.getElementById('mission-desc').textContent = lang === 'en' ? mission.descEn : mission.desc;
    document.getElementById('mission-progress').textContent = `${progress} / ${mission.goal.count}`;

    const bar = document.getElementById('mission-bar-fill');
    if (bar) {
        bar.style.width = `${Math.min(100, (progress / mission.goal.count) * 100)}%`;
    }
}

// инициализация
if (typeof window !== 'undefined') {
    window.addEventListener('DOMContentLoaded', () => {
        loadGameModeState();

        // добавление виджета миссий в игровой hud
        const hud = document.getElementById('in-game-hud');
        if (hud) {
            const widget = document.createElement('div');
            widget.id = 'mission-widget';
            widget.style.cssText = `
                position: fixed;
                left: 16px;
                top: 180px;
                width: 280px;
                padding: 12px;
                border: 2px solid rgba(123, 232, 40, 0.6);
                border-radius: 16px;
                background: rgba(8, 19, 32, 0.92);
                color: white;
                font-size: 12px;
                font-weight: 800;
                z-index: 30;
                display: none;
            `;

            widget.innerHTML = `
                <div style="font-size: 10px; color: #7be828; margin-bottom: 8px;">ТЕКУЩАЯ МИССИЯ</div>
                <div id="mission-title" style="font-size: 14px; margin-bottom: 4px;">-</div>
                <div id="mission-desc" style="font-size: 11px; color: rgba(255, 255, 255, 0.75); margin-bottom: 8px;">-</div>
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                    <span style="font-size: 10px;">ПРОГРЕСС</span>
                    <span id="mission-progress" style="font-size: 11px; color: #fbbf24;">0 / 0</span>
                </div>
                <div style="height: 8px; background: rgba(255, 255, 255, 0.15); border-radius: 999px; overflow: hidden;">
                    <div id="mission-bar-fill" style="height: 100%; width: 0%; background: linear-gradient(90deg, #7be828, #3aa80c); transition: width 0.3s ease;"></div>
                </div>
            `;

            hud.appendChild(widget);
        }
    });
}

// экспорт для использования в основном коде
if (typeof window !== 'undefined') {
    window.gameModeState = gameModeState;
    window.updateMissionProgress = updateMissionProgress;
    window.loadGameModeState = loadGameModeState;
    window.saveGameModeState = saveGameModeState;
    window.updateMissionUI = updateMissionUI;
    window.showCredits = showCredits;
}
