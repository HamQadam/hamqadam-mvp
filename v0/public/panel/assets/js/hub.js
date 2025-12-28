document.addEventListener('DOMContentLoaded', () => {
    const container = document.getElementById('project-cards-container');
    if (!container) return;

    const renderCards = () => {
        container.innerHTML = ''; // Clear existing cards
        Object.entries(appData.projects).forEach(([id, project]) => {
            const card = document.createElement('a');
            card.href = `project-proposal.html?id=${id}`;
            card.className = 'project-card rounded-2xl p-6 flex flex-col items-center text-center';
            card.innerHTML = `
                <div class="text-5xl mb-4 text-${project.theme.split('-')[1] || 'violet'}-400">
                    <i class="fas ${project.logo}"></i>
                </div>
                <h3 class="text-2xl font-bold text-white">${project.name}</h3>
                <p class="text-gray-400 mt-2">${project.summary}</p>
            `;
            container.appendChild(card);
        });

        // Add "New Project" card
        const newProjectCard = document.createElement('a');
        newProjectCard.href = 'new-project.html';
        newProjectCard.className = 'project-card project-card-new rounded-2xl p-6 flex flex-col items-center justify-center text-center';
        newProjectCard.innerHTML = `
            <div class="text-5xl mb-4 text-gray-500">
                <i class="fas fa-plus-circle"></i>
            </div>
            <h3 class="text-2xl font-bold text-gray-400" data-translate="add_new_project"></h3>
        `;
        container.appendChild(newProjectCard);
        themeManager.translateAll(); // Translate the new card
    };

    renderCards();
});
