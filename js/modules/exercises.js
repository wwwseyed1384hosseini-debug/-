const ExercisesModule = {
    customExercises: [],

    init() {
        // استفاده مستقیم از localStorage به جای Storage.get
        try {
            const saved = localStorage.getItem('custom_exercises');
            this.customExercises = saved ? JSON.parse(saved) : [];
        } catch (e) {
            this.customExercises = [];
        }
        this.populateFilters();
        this.render();
    },

    getAll() {
        return [...(typeof EXERCISES_DB !== 'undefined' ? EXERCISES_DB : []), ...this.customExercises];
    },

    getFiltered() {
        const search = (document.getElementById('exerciseSearch')?.value || '').toLowerCase();
        const type = document.getElementById('filterType')?.value || 'all';
        const muscle = document.getElementById('filterMuscle')?.value || 'all';
        
        let list = this.getAll();
        
        if (type !== 'all') list = list.filter(e => e.type === type);
        if (muscle !== 'all') list = list.filter(e => e.muscle === muscle);
        if (search) list = list.filter(e => e.name.toLowerCase().includes(search));
        
        return list;
    },

    populateFilters() {
        const allExercises = typeof EXERCISES_DB !== 'undefined' ? EXERCISES_DB : [];
        const types = [...new Set(allExercises.map(e => e.type))];
        const muscles = [...new Set(allExercises.map(e => e.muscle))];
        
        const typeSelect = document.getElementById('filterType');
        const muscleSelect = document.getElementById('filterMuscle');
        
        if (typeSelect) {
            typeSelect.innerHTML = '<option value="all">همه انواع</option>' + 
                types.map(t => `<option value="${t}">${t}</option>`).join('');
        }
        
        if (muscleSelect) {
            muscleSelect.innerHTML = '<option value="all">همه عضلات</option>' + 
                muscles.map(m => `<option value="${m}">${m}</option>`).join('');
        }
    },

    render() {
        const container = document.getElementById('exerciseList');
        if (!container) return;

        const exercises = this.getFiltered();
        
        if (exercises.length === 0) {
            container.innerHTML = '<div class="card"><p style="text-align:center;color:var(--text2);">هیچ حرکتی یافت نشد.</p></div>';
            return;
        }

        const displayList = exercises.slice(0, 50);
        
        container.innerHTML = displayList.map(e => `
            <div class="list-item">
                <div style="flex:1;">
                    <strong>${e.name}</strong>
                    <div style="margin-top:4px;">
                        <span class="tag">${e.type}</span>
                        <span class="tag">${e.muscle}</span>
                        ${e.secondary ? `<span class="tag">${e.secondary}</span>` : ''}
                    </div>
                </div>
            </div>
        `).join('') + 
        (exercises.length > 50 ? `<p style="text-align:center;color:var(--text2);margin-top:8px;">نمایش ۵۰ مورد از ${exercises.length} نتیجه</p>` : '');
    }
};