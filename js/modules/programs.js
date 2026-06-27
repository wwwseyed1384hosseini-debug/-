const ProgramsModule = {
    weeklyPrograms: {},
    currentDay: 'saturday',

    init() {
        this.load();
        this.render();
        this.populateExerciseSelect();
    },

    load() {
        try {
            this.weeklyPrograms = JSON.parse(localStorage.getItem('weekly_programs') || '{}');
        } catch (e) {
            this.weeklyPrograms = {};
        }
    },

    save() {
        localStorage.setItem('weekly_programs', JSON.stringify(this.weeklyPrograms));
    },

    selectDay(day, btn) {
        this.currentDay = day;
        document.querySelectorAll('.day-btn').forEach(b => b.classList.remove('active'));
        if (btn) btn.classList.add('active');
        this.renderCurrentDay();
    },

    render() {
        this.renderCurrentDay();
        this.populateExerciseSelect();
    },

    renderCurrentDay() {
        const container = document.getElementById('currentDayProgram');
        if (!container) return;

        const exercises = this.weeklyPrograms[this.currentDay] || [];

        if (exercises.length === 0) {
            container.innerHTML = `
                <div class="card" style="text-align:center;color:var(--text2);">
                    <p>📭 برای این روز برنامه‌ای ثبت نشده است.</p>
                    <p style="font-size:0.85rem;">از بخش زیر حرکت اضافه کنید.</p>
                </div>
            `;
            return;
        }

        let html = '<div class="card"><h3 style="margin-bottom:12px;">💪 برنامه تمرینی</h3>';

        exercises.forEach((ex, index) => {
            html += `
                <div class="program-exercise-item">
                    <div class="exercise-info">
                        <strong>${ex.icon || '🏋️'} ${ex.name}</strong>
                        <div class="exercise-sets">${ex.sets} ست × ${ex.reps} تکرار | استراحت: ${ex.rest} ثانیه</div>
                    </div>
                    <button class="remove-btn" onclick="ProgramsModule.removeExercise('${this.currentDay}', ${index})">✕</button>
                </div>
            `;
        });

        html += `
            <button class="start-workout-btn" onclick="ProgramsModule.startDayWorkout('${this.currentDay}')">▶ شروع تمرین</button>
        </div>`;

        container.innerHTML = html;
    },

    populateExerciseSelect() {
        const select = document.getElementById('programExerciseSelect');
        if (!select) return;

        let exercises = [];
        if (typeof EXERCISES_DB !== 'undefined') {
            exercises = EXERCISES_DB;
        }

        select.innerHTML = '<option value="">انتخاب حرکت...</option>' +
            exercises.map(e => `<option value="${e.name}">${e.icon || '🏋️'} ${e.name} (${e.muscle})</option>`).join('');
    },

    addExercise() {
        const select = document.getElementById('programExerciseSelect');
        const sets = parseInt(document.getElementById('programSets')?.value) || 3;
        const reps = parseInt(document.getElementById('programReps')?.value) || 10;
        const rest = parseInt(document.getElementById('programRest')?.value) || 90;

        if (!select || !select.value) {
            alert('لطفاً یک حرکت انتخاب کنید.');
            return;
        }

        if (!this.weeklyPrograms[this.currentDay]) {
            this.weeklyPrograms[this.currentDay] = [];
        }

        // پیدا کردن آیکون حرکت
        let icon = '🏋️';
        if (typeof EXERCISES_DB !== 'undefined') {
            const found = EXERCISES_DB.find(e => e.name === select.value);
            if (found && found.icon) icon = found.icon;
        }

        this.weeklyPrograms[this.currentDay].push({
            name: select.value,
            icon: icon,
            sets: sets,
            reps: reps,
            rest: rest
        });

        this.save();
        this.renderCurrentDay();
        select.value = '';
    },

    removeExercise(day, index) {
        if (confirm('آیا از حذف این حرکت مطمئن هستید؟')) {
            if (this.weeklyPrograms[day]) {
                this.weeklyPrograms[day].splice(index, 1);
                this.save();
                this.renderCurrentDay();
            }
        }
    },

    startDayWorkout(day) {
        const exercises = this.weeklyPrograms[day] || [];
        if (exercises.length === 0) {
            alert('برای این روز برنامه‌ای ثبت نشده است.');
            return;
        }

        // ذخیره تمرین جاری برای صفحه workout
        localStorage.setItem('current_workout', JSON.stringify({
            day: day,
            exercises: exercises,
            startTime: Date.now()
        }));

        // رفتن به صفحه تمرین
        if (typeof App !== 'undefined' && App.navigate) {
            App.navigate('workout');
        }
    },

    getTodayProgram() {
        const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
        const today = days[new Date().getDay()];
        return this.weeklyPrograms[today] || [];
    }
};