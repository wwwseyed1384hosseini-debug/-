window.App = {
    pages: {},
    currentPage: null,

    init() {
        console.log('🚀 App در حال راه‌اندازی...');
        
        this.pages = {
            'home': 'pages/home.html',
            'login': 'pages/login.html',
            'dashboard': 'pages/dashboard.html',
            'nutrition': 'pages/nutrition.html',
            'coach': 'pages/coach.html',
            'chat': 'pages/chat.html',
            'programs': 'pages/programs.html',
            'settings': 'pages/settings.html'
        };

        // لود تم ذخیره شده
        const savedTheme = localStorage.getItem('fitplus_theme') || 'orange';
        this.setTheme(savedTheme);

        // بررسی وضعیت کاربر
        const user = Auth.getUser();
        if (user && user.name) {
            this.navigate('dashboard');
        } else {
            this.navigate('home');
        }

        console.log('✅ App آماده است');
        console.log('💾 داده‌ها در LocalStorage ذخیره می‌شوند');
    },

    setTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('fitplus_theme', theme);
        
        document.querySelectorAll('.theme-dot').forEach(dot => {
            dot.classList.toggle('active', dot.classList.contains(theme));
        });
    },

    openSidebar() {
        document.getElementById('sidebarOverlay').classList.add('open');
    },

    closeSidebar() {
        document.getElementById('sidebarOverlay').classList.remove('open');
    },

    async navigate(page) {
        if (!this.pages[page]) {
            console.error('❌ صفحه یافت نشد:', page);
            return;
        }

        const url = this.pages[page];
        
        try {
            const response = await fetch(url);
            if (!response.ok) throw new Error(`خطا در لود ${url}`);
            const html = await response.text();
            
            document.getElementById('page-content').innerHTML = html;
            this.currentPage = page;
            
            // بروزرسانی منوی فعال
            document.querySelectorAll('.sidebar-item').forEach(item => {
                item.classList.remove('active');
            });
            const activeItem = document.querySelector(`.sidebar-item[onclick*="${page}"]`);
            if (activeItem) activeItem.classList.add('active');
            
            // اجرای توابع صفحات
            setTimeout(() => {
                if (page === 'nutrition' && typeof NutritionModule !== 'undefined') {
                    NutritionModule.init();
                    NutritionModule.render();
                }
                if (page === 'chat' && typeof ChatModule !== 'undefined') {
                    ChatModule.init();
                }
                if (page === 'coach') this.loadCoachSettings();
                if (page === 'dashboard' && typeof updateDashboardUI === 'function') {
                    updateDashboardUI();
                }
                if (page === 'programs' && typeof ProgramsModule !== 'undefined') {
                    ProgramsModule.init();
                }
            }, 100);
            
        } catch (error) {
            console.error('❌ خطا:', error);
            document.getElementById('page-content').innerHTML = `
                <div style="text-align:center;padding:40px;">
                    <h2>❌ خطا در بارگذاری</h2>
                    <p>${error.message}</p>
                    <button class="btn" onclick="window.App.navigate('home')">بازگشت</button>
                </div>
            `;
        }
    },

    register() {
        const nameEl = document.getElementById('loginName');
        const ageEl = document.getElementById('loginAge');
        const weightEl = document.getElementById('loginWeight');
        const goalEl = document.getElementById('loginGoal');
        
        if (!nameEl || !ageEl || !weightEl || !goalEl) {
            alert('خطا: فرم ثبت‌نام لود نشده است.');
            return;
        }
        
        const name = nameEl.value.trim();
        const age = parseInt(ageEl.value);
        const weight = parseFloat(weightEl.value);
        const goal = goalEl.value;

        if (!name || !age || !weight || !goal) {
            alert('لطفاً تمام فیلدها را پر کنید.');
            return;
        }

        // ذخیره اطلاعات کاربر
        const user = Auth.register({ name, age, weight, goal });
        console.log('✅ کاربر ثبت شد:', user);
        
        this.navigate('dashboard');
    },

    loadCoachSettings() {
        const apiKey = localStorage.getItem('fitplus_apikey') || '';
        const provider = localStorage.getItem('fitplus_apiprovider') || 'deepseek';
        
        const apiKeyInput = document.getElementById('aiApiKey');
        const providerSelect = document.getElementById('aiProvider');
        const statusDiv = document.getElementById('apiStatus');
        
        if (apiKeyInput) apiKeyInput.value = apiKey;
        if (providerSelect) providerSelect.value = provider;
        if (statusDiv) {
            statusDiv.innerHTML = apiKey ? 
                '<span style="color:var(--green);">✅ کلید ذخیره شده</span>' : 
                '<span style="color:var(--red);">❌ کلید وارد نشده</span>';
        }
    },

    saveApiKey() {
        const keyInput = document.getElementById('aiApiKey');
        const providerSelect = document.getElementById('aiProvider');
        
        if (keyInput && providerSelect) {
            const key = keyInput.value.trim();
            const provider = providerSelect.value;
            
            if (key) {
                localStorage.setItem('fitplus_apikey', key);
                localStorage.setItem('fitplus_apiprovider', provider);
                const statusDiv = document.getElementById('apiStatus');
                if (statusDiv) statusDiv.innerHTML = '<span style="color:var(--green);">✅ کلید ذخیره شد</span>';
                console.log('✅ کلید API ذخیره شد');
            }
        }
    }
};

// راه‌اندازی برنامه
document.addEventListener('DOMContentLoaded', () => {
    console.log('📄 DOM آماده است');
    console.log('💾 LocalStorage در دسترس:', typeof localStorage !== 'undefined');
    window.App.init();
});

console.log('✅ App.js بارگذاری شد');