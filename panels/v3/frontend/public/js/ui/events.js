// frontend/public/js/ui/events.js
// این ماژول تمام event listener های برنامه را مدیریت می‌کند.

export function initializeEventListeners() {

    // از event delegation روی body استفاده می‌کنیم تا نیاز به افزودن listener های متعدد نباشد
    document.body.addEventListener('click', (e) => {
        // ... (کدهای داخل document.body.addEventListener('click', ...) از فایل اصلی)
    });

    document.body.addEventListener('submit', (e) => {
        // ... (کدهای داخل document.body.addEventListener('submit', ...) از فایل اصلی)
    });

    document.body.addEventListener('change', (e) => {
        // ... (کدهای داخل document.body.addEventListener('change', ...) از فایل اصلی)
    });

    // رویدادهای مربوط به Drag and Drop بورد Kanban
    document.body.addEventListener('dragstart', (e) => { /* ... */ });
    document.body.addEventListener('dragend', (e) => { /* ... */ });
    document.body.addEventListener('dragover', (e) => { /* ... */ });
    document.body.addEventListener('dragleave', (e) => { /* ... */ });
    document.body.addEventListener('drop', (e) => { /* ... */ });

    // رویداد مربوط به دکمه منوی موبایل
    const menuToggle = document.getElementById('menu-toggle');
    const sidebarEl = document.getElementById('sidebar');
    if (menuToggle) {
        menuToggle.addEventListener('click', () => {
            sidebarEl.classList.toggle('translate-x-0'); // برای نمایش/مخفی کردن سایدبار در موبایل
        });
    }
}
