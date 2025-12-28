document.addEventListener('DOMContentLoaded', () => {
    const grid = document.getElementById('projects-grid');
    if (!grid) return;

    const projects = mockData.projects;
    let cardsHtml = '';

    for (const projectId in projects) {
        const project = projects[projectId];
        cardsHtml += `
            <a href="project-proposal.html?project=${projectId}" class="project-card" style="--accent-color: var(--${project.theme}-accent, #fff);">
                <div class="card-content">
                    <img src="${project.logo}" alt="${project.name} Logo" class="project-logo">
                    <h3 class="project-name">${project.name}</h3>
                    <p class="project-tagline">${project.tagline}</p>
                </div>
            </a>
        `;
    }

    // Add the "New Project" card
    cardsHtml += `
        <a href="new-project-form.html" class="project-card new-project-card">
            <div class="card-content">
                <div class="plus-icon">+</div>
                <h3 class="project-name">پروژه جدیدی ثبت کنید</h3>
                <p class="project-tagline">ایده خود را با ما به اشتراک بگذارید.</p>
            </div>
        </a>
    `;

    grid.innerHTML = cardsHtml;
});