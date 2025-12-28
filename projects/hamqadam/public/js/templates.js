// --- TEMPLATES ---
const getTemplate = (templateName, data = appData) => {
    if (!data) return `<div>${t('loadingText')}</div>`;
    const iconMargin = currentLang === 'fa' ? 'ml-3' : 'mr-3';
    const userRole = data.user?.role;

    switch (templateName) {
        case 'login': return `
                <div class="text-center">
                    <i class="fas fa-rocket text-5xl" style="color: var(--accent-primary)"></i>
                    <h1 class="text-4xl font-black mt-4">${t('appName', data.content)}</h1>
                    <p class="mt-2" style="color: var(--text-secondary);">${t('appDescription', data.content)}</p>
                </div>
                <form id="login-form" class="space-y-6">
                    <input name="username" type="text" required value="demo" class="input-field w-full" placeholder="${t('usernamePlaceholder')}">
                    <input name="password" type="password" required value="1234" class="input-field w-full" placeholder="${t('passwordPlaceholder')}">
                    <button type="submit" class="w-full py-3 px-4 text-lg font-bold primary-btn">${t('loginButton')}</button>
                </form>
                <div class="text-center text-sm text-secondary">
                    <a href="${landingPage}" class="hover:underline">بازگشت به صفحه اصلی</a>
                </div>`;

        case 'sidebar': return `
                <div class="text-center mb-10 p-4">
                    <i class="fas fa-rocket text-4xl" style="color: var(--accent-primary)"></i>
                    <h1 class="text-2xl font-bold mt-2 gradient-text">${t('appName', data.content)}</h1>
                </div>
                <nav class="flex-grow space-y-2">
                    ${['proposal', 'team', 'timeline', 'board', 'analysis', 'join', 'docs'].map(view => `
                    <a class="sidebar-link" data-action="go-to-view" data-view="${view}">
                        <i class="fas ${{'proposal':'fa-file-alt', 'team':'fa-users', 'timeline':'fa-stream', 'board':'fa-th-large', 'analysis':'fa-chart-line', 'join':'fa-user-plus', 'docs':'fa-book'}[view]} fa-fw ${iconMargin}"></i>
                        ${t(`sidebar.${view}`)}
                    </a>`).join('')}
                </nav>
                <div class="mt-auto pt-4 border-t" style="border-color: var(--border-color)">
                    <div class="p-2 text-center text-sm" style="color: var(--text-secondary)">${data.user.username} (${data.user.role})</div>
                    <button data-action="switch-lang" class="sidebar-link w-full">
                        <i class="fas fa-globe fa-fw ${iconMargin}"></i>
                        ${t('switchToLang')}
                    </button>
                    <button data-action="switch-theme" class="sidebar-link w-full">
                        <i id="theme-icon" class="fas ${currentTheme === 'dark' ? 'fa-sun' : 'fa-moon'} fa-fw ${iconMargin}"></i>
                        <span id="theme-text">${currentTheme === 'dark' ? t('themeLight') : t('themeDark')}</span>
                    </button>
                    <button data-action="logout" class="sidebar-link w-full text-red-400 hover:!bg-red-500/10">
                        <i class="fas fa-sign-out-alt fa-fw ${iconMargin}"></i>
                        ${t('logoutButton')}
                    </button>
                </div>`;

        case 'proposal': return `
                <div class="flex justify-between items-center md:mb-8">
<!--                    <h1 class="text-4xl font-black">${t(`sidebar.proposal`)}</h1>-->
<!--${t('sidebar.proposal')}: -->
                   <h1 class="text-4xl font-black mb-8"><span class="gradient-text">${t('appName')}</span></h1>

                    ${userRole === 'admin' ? `
                    <div>
                        <button data-action="edit-content" data-view="proposal" class="secondary-btn py-2 px-4">${t('proposalPage.editContent')}</button>
                        <button data-action="save-content" data-view="proposal" class="primary-btn py-2 px-4 hidden">${t('proposalPage.saveContent')}</button>
                    </div>
                    ` : ''}
                </div>
                 <div class="section-card">
                    <h2 class="text-3xl font-bold mb-4 flex items-center"><i class="fas fa-eye ${iconMargin}" style="color: var(--accent-primary)"></i>${t('proposal_vision_title')}</h2>
                    <div class="content-block text-lg leading-relaxed" data-key="proposal_vision_text" style="color: var(--text-secondary)">${t('proposal_vision_text')}</div>
                </div>
                <div class="section-card">
                    <h2 class="text-3xl font-bold mb-4 flex items-center"><i class="fas fa-bullseye ${iconMargin}" style="color: var(--accent-primary)"></i>${t('proposal_mission_title')}</h2>
                    <div class="content-block text-lg leading-relaxed" data-key="proposal_mission_text" style="color: var(--text-secondary)">${t('proposal_mission_text')}</div>
                </div>
                <div class="section-card">
                    <h2 class="text-3xl font-bold mb-4 flex items-center"><i class="fas fa-rocket ${iconMargin}" style="color: var(--accent-primary)"></i>${t('proposal_goals_title')}</h2>
                    <div class="content-block text-lg leading-relaxed" data-key="proposal_goals_text" style="color: var(--text-secondary)">${t('proposal_goals_text')}</div>
                </div>
                <div class="section-card">
                    <h2 class="text-3xl font-bold mb-4 flex items-center"><i class="fas fa-star ${iconMargin}" style="color: var(--accent-primary)"></i>${t('proposal_features_title')}</h2>
                    <div class="content-block text-lg leading-relaxed" data-key="proposal_features_text" style="color: var(--text-secondary)">${t('proposal_features_text')}</div>
                </div>
                <div class="section-card">
                    <h2 class="text-2xl font-bold mb-6 text-center">${t('proposalPage.teamIntroTitle')}</h2>
                    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
                    ${data.team.map(m => `
                        <div class="member-card" data-action="open-member-modal" data-member-id="${m.id}">
                            <img src="${getAvatar(m.avatar_url, m.name)}" alt="Avatar" class="member-avatar">
                            <h4 class="font-bold text-xl">${m.name}</h4>
                            <div class="mt-2 flex flex-wrap justify-center gap-1">
                                ${m.roles.map(r => `<span class="role-tag role-tag-${r.tag}">${r.title}</span>`).join('')}
                            </div>
                        </div>`).join('')}
                    </div>
                </div>
                <div class="section-card text-center">
                    <h2 class="text-2xl font-bold mb-4 gradient-text">${t('proposalPage.joinSectionTitle')}</h2>
                    <p class="mb-6 max-w-2xl mx-auto" style="color: var(--text-secondary)">${t('proposalPage.joinSectionDesc')}</p>
                    <button data-action="${data.user ? 'go-to-view' : 'go-to-public-view'}" data-view="join" class="primary-btn font-bold py-3 px-8 text-lg inline-flex items-center gap-3">
                        <i class="fas ${currentLang === 'fa' ? 'fa-arrow-left' : 'fa-arrow-right'}"></i>
                        <span>${t('proposalPage.joinButton')}</span>
                    </button>
                </div>`;

        case 'team': return `
                <h1 class="text-4xl font-bold mb-8">${t('sidebar.team')}</h1>
                <div class="section-card">
                    <h2 class="text-2xl font-bold mb-6 text-center">${t('teamPage.membersTitle')}</h2>
                    <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
                    ${data.team.map(m => `
                        <div class="member-card" data-action="open-member-modal" data-member-id="${m.id}">
                            <img src="${getAvatar(m.avatar_url, m.name)}" alt="Avatar" class="member-avatar">
                            <h4 class="font-bold text-xl">${m.name}</h4>
                            <div class="mt-3 flex flex-wrap justify-center gap-2">
                                 ${m.roles.map(r => `<span class="role-tag role-tag-${r.tag}">${r.title}</span>`).join('')}
                            </div>
                        </div>`).join('')}
                    </div>
                </div>
                <div class="section-card">
                     <h2 class="text-3xl font-bold mb-8 text-center">${t('teamPage.synergyMapTitle')}</h2>
                     <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
                        ${['lead', 'backend', 'frontend', 'design', 'bot'].map(teamKey => `
                            <div class="synergy-column">
                                <h3 style="color: var(--accent-primary)">${t(`teamPage.synergy${teamKey.charAt(0).toUpperCase() + teamKey.slice(1)}`)}</h3>
                                <div class="space-y-2">
                                ${data.team.filter(m => m.roles.some(r => r.tag === teamKey)).map(m => `
                                    <div class="synergy-person">
                                        <img src="${getAvatar(m.avatar_url, m.name)}" alt="Avatar">
                                        <div>
                                            <p class="font-bold flex items-center">${m.name} ${m.roles.some(r => r.tag === 'lead') ? `<i class="fas fa-star lead-star"></i>` : ''}</p>
                                            <p class="roles">${m.roles.map(r => r.title).join(', ')}</p>
                                        </div>
                                    </div>`).join('') || `<p class="text-sm" style="color: var(--text-secondary);">No members.</p>`}
                                </div>
                            </div>`).join('')}
                     </div>
                </div>`;

        case 'timeline': {
            const viewingPhaseId = data.settings.viewingPhaseId || data.settings.activePhaseId;
            const viewingPhase = data.phases.find(p => p.id === viewingPhaseId) || data.phases[0];
            if (!viewingPhase) return '<div>Phase seed is missing.</div>';
            const totalDuration = data.phases.reduce((sum, p) => sum + p.duration, 0);
            const formatDate = (dateStr) => new Date(dateStr).toLocaleDateString(currentLang === 'fa' ? 'fa-IR-u-nu-latn' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' });
            return `
                <h1 class="text-4xl font-bold mb-8">${t('sidebar.timeline')}</h1>
                <div class="section-card">
                    <div class="timeline-container py-4">
                         <div class="flex justify-between items-center text-sm font-mono px-1 mb-2" style="color: var(--text-secondary)">
                            <span>${formatDate(data.phases[0].start_date)}</span>
                            <span>${formatDate(data.phases[data.phases.length - 1].end_date)}</span>
                        </div>
                        <div class="timeline-track">
                            ${data.phases.map(p => `
                                <div class="timeline-progress-segment phase-${p.id} ${viewingPhaseId === p.id ? 'active' : ''}"
                                     style="width: ${(p.duration / totalDuration) * 100}%"
                                     data-action="view-phase" data-phase-id="${p.id}" title="${p[`title_${currentLang}`]}">
                                </div>`).join('')}
                        </div>
                    </div>
                    <div class="mt-8 pt-8 border-t" style="border-color: var(--border-color)">
                        <div class="flex flex-wrap justify-between items-center gap-4 mb-6">
                            <h2 class="text-3xl font-black">${viewingPhase[`title_${currentLang}`]}</h2>
                            <div class="flex items-center gap-2">
                                ${viewingPhase.id === data.settings.activePhaseId
                ? `<div class="font-bold text-green-400 bg-green-500/10 px-4 py-2 rounded-lg flex items-center gap-2"><i class="fas fa-check-circle"></i>${t('timelinePage.activePhase')}</div>`
                : (userRole === 'admin' ? `<button data-action="set-active-phase" data-phase-id="${viewingPhase.id}" class="secondary-btn py-2 px-4 font-bold">${t('timelinePage.activatePhase')}</button>` : '')
            }
                            </div>
                        </div>
                        <div class="grid md:grid-cols-1 lg:grid-cols-3 gap-6">
                            <div class="info-box"><div class="info-box-header"><i class="fas fa-bullseye fa-fw"></i>${t('timelinePage.mainGoal')}</div><p class="text-sm leading-relaxed" style="color:var(--text-secondary)">${viewingPhase[`goal_${currentLang}`]}</p></div>
                            <div class="info-box"><div class="info-box-header"><i class="fas fa-box-open fa-fw"></i>${t('timelinePage.achievements')}</div><ul class="space-y-2 text-sm" style="color:var(--text-secondary)">${viewingPhase.features[currentLang].map(f => `<li>${f}</li>`).join('')}</ul></div>
                            <div class="info-box"><div class="info-box-header"><i class="fas fa-clipboard-list fa-fw"></i>${t('timelinePage.keyScenarios')}</div><ul class="space-y-2 text-sm" style="color:var(--text-secondary)">${viewingPhase.scenarios[currentLang].map(s => `<li>${s}</li>`).join('')}</ul></div>
                        </div>
                        <div class="mt-6 info-box">
                            <h3 class="info-box-header"><i class="fas fa-calendar-week fa-fw"></i>${t('timelinePage.weeklySchedule')}</h3>
                            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                ${viewingPhase.weeks[currentLang].map(w => `<div class="week-box"><h4>${t('timelinePage.week')} ${w.num}</h4><p class="text-sm" style="color: var(--text-secondary);">${w.desc}</p></div>`).join('')}
                            </div>
                        </div>
                    </div>
                </div>`;
        }

        case 'analysis': return `
                <h1 class="text-4xl font-bold mb-8">${t('sidebar.analysis')}</h1>
                 <div class="section-card mb-8">
                    <h2 class="text-2xl font-bold mb-4 text-center">${t('analysisPage.overallStats')}</h2>
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div class="flex justify-between items-center p-4 rounded-lg" style="background-color: var(--bg-secondary)"><span style="color: var(--text-secondary)">${t('analysisPage.totalTasks')}</span><span class="font-bold text-2xl" style="color:var(--accent-primary)">${data.tasks.length}</span></div>
                        <div class="flex justify-between items-center p-4 rounded-lg" style="background-color: var(--bg-secondary)"><span style="color: var(--text-secondary)">${t('analysisPage.teamMembers')}</span><span class="font-bold text-2xl" style="color:var(--accent-primary)">${data.team.length}</span></div>
                        <div class="flex justify-between items-center p-4 rounded-lg" style="background-color: var(--bg-secondary)"><span style="color: var(--text-secondary)">${t('analysisPage.projectPhases')}</span><span class="font-bold text-2xl" style="color:var(--accent-primary)">${data.phases.length}</span></div>
                    </div>
                </div>
                <div class="grid grid-cols-1 lg:grid-cols-5 gap-8">
                    <div class="lg:col-span-3 section-card">
                        <h2 class="text-2xl font-bold mb-4 text-center">${t('analysisPage.tasksByStatus')}</h2>
                        <div class="h-96"><canvas id="tasks-by-status-chart"></canvas></div>
                    </div>
                     <div class="lg:col-span-2 section-card">
                        <h2 class="text-2xl font-bold mb-4 text-center">${t('analysisPage.tasksByTeam')}</h2>
                        <div class="h-96"><canvas id="tasks-by-team-chart"></canvas></div>
                    </div>
                 </div>`;

        case 'docs': return `
                 <div class="flex justify-between items-center mb-8">
                    <h1 class="text-4xl font-bold">${t('sidebar.docs')}</h1>
                    ${userRole === 'admin' ? `
                    <div>
                        <button data-action="edit-content" data-view="docs" class="secondary-btn py-2 px-4">${t('docsPage.editContent')}</button>
                        <button data-action="save-content" data-view="docs" class="primary-btn py-2 px-4 hidden">${t('docsPage.saveContent')}</button>
                    </div>
                    ` : ''}
                </div>
                <div class="section-card">
                    <h2 class="text-3xl font-bold mb-4"><i class="fas fa-sitemap ${iconMargin}" style="color:var(--accent-primary)"></i>${t('docsPage.archTitle')}</h2>
                    <div class="content-block leading-relaxed" data-key="docs_arch_p1" style="color:var(--text-secondary)">${t('docs_arch_p1')}</div>
                </div>
                <div class="section-card">
                    <h2 class="text-3xl font-bold mb-4"><i class="fas fa-cubes ${iconMargin}" style="color:var(--accent-primary)"></i>${t('docsPage.entitiesTitle')}</h2>
                    <div class="content-block list-disc list-inside space-y-3" data-key="docs_entities" style="color:var(--text-secondary)">${t('docs_entities')}</div>
                </div>
                <div class="section-card">
                    <h2 class="text-3xl font-bold mb-4"><i class="fas fa-user-astronaut ${iconMargin}" style="color:var(--accent-primary)"></i>${t('docsPage.userStoryTitle')}</h2>
                    <div class="content-block list-decimal ${currentLang === 'fa' ? 'list-inside' : 'ml-5' } space-y-3" data-key="docs_user_story_list" style="color:var(--text-secondary)">${t('docs_user_story_list')}</div>
                </div>`;

        case 'board': {
            const activePhase = data.phases.find(p => p.id === data.settings.activePhaseId);
            const activePhaseTitle = activePhase ? activePhase[`title_${currentLang}`] : 'N/A';
            return `
                <div class="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
                    <div>
                        <h1 class="text-3xl md:text-4xl font-bold">${t('sidebar.board')}</h1>
                        <p class="mt-2" style="color: var(--text-secondary)">${t('boardPage.activePhase')} <span class="font-bold">${activePhaseTitle}</span></p>
                    </div>
                    <button data-action="open-add-task-modal" class="primary-btn font-bold py-2 px-4 flex items-center gap-2"><i class="fas fa-plus"></i>${t('boardPage.newTask')}</button>
                </div>
                <div class="kanban-board">
                ${['todo', 'doing', 'done'].map(status => `
                    <div class="kanban-column" data-status="${status}">
                        <h3 class="font-bold text-center mb-4 uppercase" style="color: var(--text-secondary)">${t(`boardPage.${status}`)} (${data.tasks.filter(tsk => tsk.status === status && tsk.phase_id === data.settings.activePhaseId).length})</h3>
                        <div class="tasks-container min-h-[300px] space-y-4">
                        ${data.tasks.filter(tsk => tsk.status === status && tsk.phase_id === data.settings.activePhaseId).map(tsk => {
                const assignee = data.team.find(m => m.id === tsk.assignee_id);
                // --- FIXED: Draggable check now includes creator and admin.
                const canDrag = userRole === 'admin' || (assignee && assignee.user_id === data.user.id) || (tsk.creator_id === data.user.id);
                return `
                            <div class="kanban-card card-${tsk.team}" draggable="${canDrag}" data-task-id="${tsk.id}" data-action="open-edit-task-modal">
                                <p class="font-bold pointer-events-none">${tsk.title}</p>
                                <div class="flex items-center justify-between mt-3 pointer-events-none">
                                    <span class="text-sm" style="color: var(--text-secondary)">${assignee ? assignee.name : 'Unassigned'}</span>
                                    ${assignee ? `<img src="${getAvatar(assignee.avatar_url, assignee.name)}" class="w-6 h-6 rounded-full">` : ''}
                                </div>
                            </div>`
            }).join('')}
                        </div>
                    </div>`).join('')}
                </div>`
        }
        case 'join': return `
                <div class="max-w-4xl mx-auto">
                    <div class="section-card">
                        <h2 class="text-2xl font-bold mb-2 text-center">${t('joinPage.formTitle')}</h2>
                        ${data.user ? `<p class="text-center mb-6 text-sm" style="color:var(--text-secondary);">${t('joinPage.memberInfo')}</p>` : ''}
                        <form id="join-request-form" class="space-y-6">
                            <input type="text" name="name" required class="input-field w-full" placeholder="${t('joinPage.fullName')}">
                            <input type="text" name="contact" required class="input-field w-full" placeholder="${t('joinPage.contactInfo')}">
                            <input type="text" name="skills" required class="input-field w-full" placeholder="${t('joinPage.skillsPlaceholder')}">
                            <textarea name="message" rows="4" class="input-field w-full" placeholder="${t('joinPage.yourMessage')}"></textarea>
                            <button type="submit" class="w-full primary-btn py-3 text-lg font-bold">${t('joinPage.submitRequest')}</button>
                        </form>
                    </div>
                    ${userRole === 'admin' ? `
                    <div class="section-card">
                         <h2 class="text-2xl font-bold mb-6">${t('joinPage.pendingRequests')}</h2>
                         <div class="space-y-4">
                         ${data.joinRequests.length > 0 ? data.joinRequests.map(r => `
                             <div class="p-4 rounded-lg flex justify-between items-center" style="background-color: var(--bg-secondary)">
                                 <div>
                                    <p class="font-bold">${r.name}</p>
                                    <p class="text-sm" style="color:var(--text-secondary)">${r.contact}</p>
                                    <p class="text-sm mt-1" style="color:var(--accent-primary)">${r.skills}</p>
                                 </div>
                                 <div class="flex gap-2">
                                     <button data-action="open-approve-request-modal" data-request-id="${r.id}" class="bg-green-600 hover:bg-green-700 text-white p-2 rounded-lg" title="${t('approveRequestModal.title')}"><i class="fas fa-check"></i></button>
                                     <button data-action="reject-request" data-request-id="${r.id}" class="bg-red-600 hover:bg-red-700 text-white p-2 rounded-lg" title="رد درخواست"><i class="fas fa-times"></i></button>
                                 </div>
                             </div>`).join('') : `<p class="text-center" style="color: var(--text-secondary)">${t('joinPage.noRequests')}</p>`}
                         </div>
                     </div>
                     ` : ''}
                </div>`;

        case 'memberDetailModal': {
            const member = data.team.find(m => m.id === data.memberId);
            if (!member) return '';
            // --- FIXED: Permission check for modifying profile (avatar) or confirming role
            const isSelf = member && member.user_id && data.user && data.user.id && member.user_id === data.user.id;
            const canModify = userRole === 'admin' || isSelf;

            return `
                <div class="modal-overlay active" data-action="close-modal-overlay">
                    <div class="modal-content">
                        <button data-action="close-modal" class="absolute top-4 ${currentLang === 'fa' ? 'left-4' : 'right-4'} text-2xl">&times;</button>
                        <div class="text-center">
                             <img src="${getAvatar(member.avatar_url, member.name)}" alt="Avatar" class="w-24 h-24 rounded-full mx-auto -mt-16" style="border: 4px solid var(--accent-secondary)">
                            <h2 class="text-3xl font-bold mt-4">${member.name}</h2>
                            <div class="mt-3 flex flex-wrap justify-center gap-2">${member.roles.map(r => `<span class="role-tag role-tag-${r.tag}">${r.title}</span>`).join('')}</div>
                        </div>
                        <div class="mt-8">
                            <h3 class="font-bold text-xl mb-4">${t('memberModal.responsibilities')}</h3>
                            <ul class="space-y-3 list-inside" style="color: var(--text-secondary)">${member.responsibilities.map(resp => `<li class="flex items-start"><i class="fas fa-check-double mt-1 ${iconMargin}" style="color:var(--accent-primary)"></i><span>${resp}</span></li>`).join('')}</ul>
                        </div>
                         ${canModify ? `
                        <div class="mt-8 text-center border-t border-dashed pt-6" style="border-color: var(--border-color)">
                             ${isSelf && !member.confirmed ? `<button data-action="confirm-role" data-member-id="${member.id}" class="w-full primary-btn font-bold py-2 mb-4">${t('memberModal.confirmRole')}</button>` : ''}
                             ${member.confirmed ? `<p class="font-bold text-green-400"><i class="fas fa-shield-alt"></i> ${t('memberModal.roleConfirmed')}</p>` : ''}
                             <form id="avatar-upload-form" class="mt-4">
                                <label for="avatar-input-${member.id}" class="secondary-btn cursor-pointer py-2 px-4">${t('memberModal.uploadAvatar')}</label>
                                <input type="file" id="avatar-input-${member.id}" name="avatar" class="hidden" data-action="upload-avatar" data-member-id="${member.id}" accept="image/*">
                             </form>
                        </div>` : ''}
                    </div>
                </div>`;
        }

        // --- FIXED: Added responsibilities textarea to the approval modal ---
        case 'approveRequestModal': {
            const request = data.joinRequests.find(r => r.id == data.requestId);
            if (!request) return '';
            const suggestedUsername = request.name.toLowerCase().replace(/\s/g, '.').replace(/[^a-z0-9.]/g, '');
            return `
                 <div class="modal-overlay active" data-action="close-modal-overlay">
                    <div class="modal-content">
                        <h2 class="text-2xl font-bold mb-4">${t('approveRequestModal.title')}</h2>
                        <form id="approve-request-form" data-request-id="${request.id}" class="space-y-4">
                             <p><strong>${t('approveRequestModal.memberName')}</strong> ${request.name}</p>
                            <input type="text" name="username" required class="input-field w-full" placeholder="${t('approveRequestModal.username')}" value="${suggestedUsername}">
                            <div class="flex gap-2">
                                <input type="text" name="password" required class="input-field w-full" placeholder="${t('approveRequestModal.password')}">
                                <button type="button" data-action="generate-password" class="secondary-btn px-4">${t('approveRequestModal.generatePass')}</button>
                            </div>
                            <div>
                                <label class="font-bold">${t('approveRequestModal.roles')}:</label>
                                <div class="grid grid-cols-2 gap-2 mt-2">
                                    ${['frontend', 'backend', 'design', 'bot'].map(tag => `
                                    <div><input type="checkbox" id="role-${tag}" name="role" value="${tag}"><label for="role-${tag}" class="p-1">${t(`teamPage.synergy${tag.charAt(0).toUpperCase() + tag.slice(1)}`)}</label></div>
                                    `).join('')}
                                </div>
                            </div>
                            <div>
                               <label class="font-bold" for="responsibilities">${t('approveRequestModal.responsibilities')}:</label>
                               <textarea name="responsibilities" id="responsibilities" rows="3" class="input-field w-full" placeholder="هر مسئولیت در یک خط جدا"></textarea>
                            </div>
                             <div class="flex items-center gap-2">
                                <input type="checkbox" id="confirmed" name="confirmed">
                                <label for="confirmed">${t('memberModal.roleConfirmed')}</label>
                             </div>
                            <button type="submit" class="w-full primary-btn py-2">${t('approveRequestModal.confirm')}</button>
                        </form>
                    </div>
                </div>`;
        }

        case 'credentialsModal': {
            const {username, password} = data.credentials;
            return `
                <div class="modal-overlay active" data-action="close-modal">
                    <div class="modal-content text-center">
                        <i class="fas fa-key text-4xl text-green-400"></i>
                        <h2 class="text-2xl font-bold mt-4 mb-2">${t('approveRequestModal.credentialsTitle')}</h2>
                        <p class="mb-6" style="color:var(--text-secondary)">${t('approveRequestModal.credentialsMsg')}</p>
                        <div class="space-y-2 text-left">
                            <p><strong>Username:</strong> <code class="bg-gray-700 p-1 rounded">${username}</code></p>
                            <p><strong>Password:</strong> <code class="bg-gray-700 p-1 rounded">${password}</code></p>
                        </div>
                         <button data-action="close-modal" class="mt-8 w-full secondary-btn py-2">${t('approveRequestModal.close')}</button>
                    </div>
                </div>`;
        }

        case 'addTaskModal': return `
                <div class="modal-overlay active" data-action="close-modal-overlay">
                    <div class="modal-content">
                        <h2 class="text-2xl font-bold mb-4">${t('addTaskModal.title')}</h2>
                        <form id="add-task-form" class="space-y-4">
                            <input type="text" name="title" required class="input-field w-full" placeholder="${t('addTaskModal.taskTitle')}">
                            <textarea name="description" rows="3" class="input-field w-full" placeholder="${t('addTaskModal.description')}"></textarea>
                            <select name="assignee_id" class="input-field w-full"><option value="">-- Unassigned --</option>${data.team.map(m => `<option value="${m.id}">${m.name}</option>`).join('')}</select>
                            <select name="team" class="input-field w-full">${t('analysisPage.teamLabels').map((label, i) => `<option value="${['backend', 'frontend', 'bot', 'design'][i]}">${label}</option>`).join('')}</select>
                            <button type="submit" class="w-full primary-btn py-2">${t('addTaskModal.save')}</button>
                        </form>
                    </div>
                </div>`;

        case 'editTaskModal': {
            const task = data.tasks.find(t => t.id === data.taskId);
            if (!task) return '';
            return `
                <div class="modal-overlay active" data-action="close-modal-overlay">
                    <div class="modal-content">
                         <h2 class="text-2xl font-bold">${t('editTaskModal.title')}</h2>
                        <form id="edit-task-form" data-task-id="${task.id}" class="space-y-4 mt-4">
                            <div><label class="text-sm font-bold" style="color:var(--text-secondary)">${t('addTaskModal.taskTitle')}</label><input type="text" name="title" value="${task.title}" class="input-field w-full"></div>
                            <div><label class="text-sm font-bold" style="color:var(--text-secondary)">${t('addTaskModal.description')}</label><textarea name="description" rows="3" class="input-field w-full">${task.description || ''}</textarea></div>
                            <div><label class="text-sm font-bold" style="color:var(--text-secondary)">${t('addTaskModal.assignee')}</label><select name="assignee_id" class="input-field w-full"><option value="">-- Unassigned --</option>${data.team.map(m => `<option value="${m.id}" ${task.assignee_id === m.id ? 'selected' : ''}>${m.name}</option>`).join('')}</select></div>
                            <div><label class="text-sm font-bold" style="color:var(--text-secondary)">Status</label><select name="status" class="input-field w-full">
                                <option value="todo" ${task.status === 'todo' ? 'selected':''}>${t('boardPage.todo')}</option>
                                <option value="doing" ${task.status === 'doing' ? 'selected':''}>${t('boardPage.doing')}</option>
                                <option value="done" ${task.status === 'done' ? 'selected':''}>${t('boardPage.done')}</option>
                            </select></div>
                            <button type="submit" class="w-full py-3 text-lg font-bold primary-btn">${t('editTaskModal.saveChanges')}</button>
                        </form>
                    </div>
                </div>`;
        }
        default: return `<div class="text-center p-8">Template [${templateName}] not found.</div>`;
    }
}