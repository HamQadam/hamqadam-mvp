// frontend/public/js/ui/charts.js
// این ماژول مسئول رندر کردن و مدیریت چارت‌ها است.

import { state, t } from '../state.js';

export function destroyCharts() {
    state.activeCharts.forEach(chart => chart.destroy());
    state.activeCharts = [];
}

export function renderAnalysisCharts() {
    if (!document.getElementById('tasks-by-status-chart')) return;

    // خواندن رنگ‌ها از متغیرهای CSS برای هماهنگی با تم
    const chartTextColor = getComputedStyle(document.body).getPropertyValue('--text-primary').trim();
    const fontFamily = state.currentLang === 'fa' ? 'Vazirmatn' : 'Inter';
    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { position: 'bottom', labels: { color: chartTextColor, font: { family: fontFamily } } }
        },
        scales: {
            x: { ticks: { color: chartTextColor, font: { family: fontFamily } }, grid: { color: 'rgba(255,255,255,0.1)' } },
            y: { ticks: { color: chartTextColor, font: { family: fontFamily } }, grid: { color: 'rgba(255,255,255,0.1)' } }
        }
    };

    const tasksByStatusCtx = document.getElementById('tasks-by-status-chart')?.getContext('2d');
    if (tasksByStatusCtx) {
        const statusCounts = state.appData.tasks.reduce((acc, task) => {
            acc[task.status] = (acc[task.status] || 0) + 1;
            return acc;
        }, {});
        const chart = new Chart(tasksByStatusCtx, {
            type: 'doughnut',
            data: {
                labels: t('analysisPage.statusLabels'),
                datasets: [{
                    data: [statusCounts.done || 0, statusCounts.doing || 0, statusCounts.todo || 0],
                    backgroundColor: ['#238636', '#58a6ff', '#7d8590'],
                    borderColor: getComputedStyle(document.body).getPropertyValue('--bg-tertiary').trim(),
                    borderWidth: 4
                }]
            },
            options: chartOptions
        });
        state.activeCharts.push(chart);
    }

    const tasksByTeamCtx = document.getElementById('tasks-by-team-chart')?.getContext('2d');
    if (tasksByTeamCtx) {
        const teamCounts = state.appData.tasks.reduce((acc, task) => {
            acc[task.team] = (acc[task.team] || 0) + 1;
            return acc;
        }, {});
        const teamOrder = ['backend', 'frontend', 'bot', 'design'];
        const chart = new Chart(tasksByTeamCtx, {
            type: 'bar',
            data: {
                labels: t('analysisPage.teamLabels'),
                datasets: [{
                    label: t('analysisPage.taskCount'),
                    data: teamOrder.map(team => teamCounts[team] || 0),
                    backgroundColor: ['#34d399', '#60a5fa', '#f472b6', '#c084fc']
                }]
            },
            options: { ...chartOptions, indexAxis: 'y' }
        });
        state.activeCharts.push(chart);
    }
}
