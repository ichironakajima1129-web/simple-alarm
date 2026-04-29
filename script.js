class AlarmApp {
    constructor() {
        this.alarms = [];
        this.alarmCheckInterval = null;
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadAlarms();
        this.startAlarmCheck();
    }

    setupEventListeners() {
        document.getElementById('setBtn').addEventListener('click', () => this.setAlarm());
        document.getElementById('dismissBtn').addEventListener('click', () => this.dismissAlarm());
        document.getElementById('alarmTime').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.setAlarm();
        });
    }

    setAlarm() {
        const timeInput = document.getElementById('alarmTime');
        const time = timeInput.value;

        if (!time) {
            alert('時刻を設定してください');
            return;
        }

        if (this.alarms.some(alarm => alarm.time === time)) {
            alert('この時刻は既に設定されています');
            return;
        }

        const alarm = {
            id: Date.now(),
            time: time,
            triggered: false
        };

        this.alarms.push(alarm);
        this.alarms.sort((a, b) => a.time.localeCompare(b.time));
        this.saveAlarms();
        this.renderAlarms();
        this.updateStatus();
    }

    deleteAlarm(id) {
        this.alarms = this.alarms.filter(alarm => alarm.id !== id);
        this.saveAlarms();
        this.renderAlarms();
        this.updateStatus();
    }

    renderAlarms() {
        const list = document.getElementById('alarmsList');
        list.innerHTML = '';

        if (this.alarms.length === 0) {
            list.innerHTML = '<li style="text-align: center; color: #999;">アラームが設定されていません</li>';
            return;
        }

        this.alarms.forEach(alarm => {
            const li = document.createElement('li');
            li.className = 'alarm-item';
            li.innerHTML = `
                <span>${alarm.time}</span>
                <button class="delete-btn" onclick="app.deleteAlarm(${alarm.id})">削除</button>
            `;
            list.appendChild(li);
        });
    }

    updateStatus() {
        const status = document.getElementById('status');
        if (this.alarms.length === 0) {
            status.textContent = 'アラームが設定されていません';
        } else {
            const nextAlarm = this.alarms[0].time;
            status.textContent = `✓ 次のアラーム: ${nextAlarm}`;
        }
    }

    startAlarmCheck() {
        this.alarmCheckInterval = setInterval(() => {
            const now = new Date();
            const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

            this.alarms.forEach(alarm => {
                if (alarm.time === currentTime && !alarm.triggered) {
                    this.triggerAlarm(alarm);
                }
            });
        }, 1000);
    }

    triggerAlarm(alarm) {
        alarm.triggered = true;
        this.showAlarmPopup(alarm.time);
        this.playAlarmSound();
    }

    showAlarmPopup(time) {
        document.getElementById('alarmTimeDisplay').textContent = time;
        document.getElementById('alarmPopup').classList.add('active');
    }

    dismissAlarm() {
        document.getElementById('alarmPopup').classList.remove('active');
        this.stopAlarmSound();

        this.alarms = this.alarms.filter(alarm => !alarm.triggered);
        this.saveAlarms();
        this.renderAlarms();
        this.updateStatus();
    }

    playAlarmSound() {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.frequency.value = 800;
        oscillator.type = 'sine';

        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 2);

        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 2);

        setTimeout(() => {
            const osc2 = audioContext.createOscillator();
            const gain2 = audioContext.createGain();
            osc2.connect(gain2);
            gain2.connect(audioContext.destination);
            osc2.frequency.value = 1000;
            gain2.gain.setValueAtTime(0.3, audioContext.currentTime);
            gain2.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 2);
            osc2.start(audioContext.currentTime);
            osc2.stop(audioContext.currentTime + 2);
        }, 2200);
    }

    stopAlarmSound() {
        // Sound stops automatically after 2 seconds
    }

    saveAlarms() {
        localStorage.setItem('alarms', JSON.stringify(this.alarms));
    }

    loadAlarms() {
        const saved = localStorage.getItem('alarms');
        if (saved) {
            this.alarms = JSON.parse(saved);
            this.alarms.forEach(alarm => alarm.triggered = false);
        }
        this.renderAlarms();
        this.updateStatus();
    }
}

const app = new AlarmApp();
