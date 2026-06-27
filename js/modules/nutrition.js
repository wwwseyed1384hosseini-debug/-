const NutritionModule = {
    customFoods: [],
    dailyFoods: {},

    init() {
        // استفاده مستقیم از localStorage
        try {
            const saved = localStorage.getItem('custom_foods');
            this.customFoods = saved ? JSON.parse(saved) : [];
        } catch (e) {
            this.customFoods = [];
        }
        try {
            const saved = localStorage.getItem('daily_foods');
            this.dailyFoods = saved ? JSON.parse(saved) : {};
        } catch (e) {
            this.dailyFoods = {};
        }
        this.render();
    },

    getAll() {
        return [...(typeof FOODS_DB !== 'undefined' ? FOODS_DB : []), ...this.customFoods];
    },

    getFiltered() {
        const search = (document.getElementById('foodSearch')?.value || '').toLowerCase();
        return this.getAll().filter(f => f.name.toLowerCase().includes(search));
    },

    render() {
        const container = document.getElementById('foodList');
        if (!container) return;

        const foods = this.getFiltered().slice(0, 50);
        
        if (foods.length === 0) {
            container.innerHTML = '<div class="card"><p style="text-align:center;color:var(--text2);">هیچ غذایی یافت نشد.</p></div>';
            return;
        }

        container.innerHTML = foods.map(f => `
            <div class="list-item">
                <div style="flex:1;">
                    <strong>${f.name}</strong>
                    <span class="tag">${f.cal} کالری</span>
                    ${f.protein ? `<span class="tag">پروتئین: ${f.protein}g</span>` : ''}
                </div>
            </div>
        `).join('');
    }
};