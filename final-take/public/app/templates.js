// --- FIXED: Implemented user's requested avatar placeholder function ---
const getAvatar = (url, name) => {
    if (url) return url;
    const firstLetter = name ? name.charAt(0).toUpperCase() : '؟';
    const colors = ['e3b341', '34d399', 'f472b6', '60a5fa', 'c084fc', 'f87171'];
    const color = colors[Math.floor(Math.random() * colors.length)];
    return `https://placehold.co/80x80/161b22/${color}?text=${encodeURIComponent(firstLetter)}`;
}

const getFileIcon = (fileType) => {
    const iconMap = {
        pdf: 'fa-file-pdf',
        doc: 'fa-file-word',
        docx: 'fa-file-word',
        xls: 'fa-file-excel',
        xlsx: 'fa-file-excel',
        ppt: 'fa-file-powerpoint',
        pptx: 'fa-file-powerpoint',
        zip: 'fa-file-archive',
        rar: 'fa-file-archive',
        jpg: 'fa-file-image',
        jpeg: 'fa-file-image',
        png: 'fa-file-image',
        gif: 'fa-file-image',
        mp4: 'fa-file-video',
        mov: 'fa-file-video',
        mp3: 'fa-file-audio',
    };
    const extension = (fileType || '').toLowerCase();
    return iconMap[extension] || 'fa-file';
};

function renderCalendar() {
    if(!appData.settings.calendarMonth) appData.settings.calendarMonth = new Date().getMonth();
    if(!appData.settings.calendarYear) appData.settings.calendarYear = new Date().getFullYear();
    const month = appData.settings.calendarMonth;
    const year = appData.settings.calendarYear;
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const monthName = t('eventingPage.monthNames')[month];
    const dayNames = t('eventingPage.dayNames');
    const startDayOfWeek = 0; // 0 for Sunday, 6 for Saturday

    let html = `<div class="calendar-container">
        <div class="calendar-header">
            <button data-action="change-month" data-delta="-1" class="control-btn"><i class="fas fa-chevron-right"></i></button>
            <h3 class="font-bold text-lg">${monthName} ${year}</h3>
            <button data-action="change-month" data-delta="1" class="control-btn"><i class="fas fa-chevron-left"></i></button>
        </div>
        <div class="calendar-grid">
            ${dayNames.map(d => `<div class="calendar-day-name">${d}</div>`).join('')}`;

    let firstDayIndex = firstDay.getDay() - startDayOfWeek;
    if (firstDayIndex < 0) firstDayIndex += 7;

    for (let i = 0; i < firstDayIndex; i++) { html += `<div class="calendar-day other-month"></div>`; }

    for (let day = 1; day <= lastDay.getDate(); day++) {
        const today = new Date();
        const isToday = today.getDate() === day && today.getMonth() === month && today.getFullYear() === year;
        html += `<div class="calendar-day ${isToday ? 'is-today' : ''}"><span class="day-number">${day}</span>`;
        const dayEvents = appData.eventing.events.filter(e => {
            const eventDate = new Date(e.date);
            return eventDate.getDate() === day && eventDate.getMonth() === month && eventDate.getFullYear() === year;
        });
        dayEvents.forEach(e => { html += `<div class="calendar-day-event" data-action="open-modal" data-type="eventDetail" data-id="${e.id}">${e.title}</div>`; });
        html += `</div>`;
    }
    html += `</div></div>`;
    return html;
}

// --- CONFIGURATION ---
const API_URL = '';
const landingPage = '/landing'


// --- APP'S CORE STATE ---
let originalAppData = null;
let appData = null;
let currentLang = 'fa';
let currentTheme = 'dark';
let activeView = 'proposal'; // --- CHANGED: Default view is now proposal
let activeCharts = [];
let currentProject = localStorage.getItem('current-project');

let attachedFiles = [];
let activeConversationId = null;
const PHASE_COLORS = ['linear-gradient(45deg, #58a6ff, #3b82f6)', 'linear-gradient(45deg, #db61a2, #c026d3)', 'linear-gradient(45deg, #d2a8ff, #a855f7)', 'linear-gradient(45deg, #34d399, #10b981)', 'linear-gradient(45deg, #f87171, #ef4444)', 'linear-gradient(45deg, #facc15, #eab308)',];
const DEMO_USERNAME = 'demo';
const DEMO_PASSWORD = '1234';


// --- TEMPLATES ---
const selectTemplate = (templateName, data) => {
    if (!data) return `<div>${t('loadingText')}</div>`;
    const iconMargin = currentLang === 'fa' ? 'ml-3' : 'mr-3';
    const userRole = data.user?.role;

    switch (templateName) {

        // NEW: Template for a single dynamic section
        case 'sectionCard': {
            const {section, userRole} = data;
            const title = section[`title`] || 'بدون عنوان';
            // *** SECURITY FIX: Sanitize user-generated content before rendering ***
            const unsafeContent = section[`content`] || '';
            const cleanContent = DOMPurify.sanitize(unsafeContent);
            return `
            <div class="section-card" draggable="${userRole === 'admin'}" data-section-id="${section.id}">
                ${userRole === 'admin' ? `
                <div class="dynamic-section-controls">
                    <button class="control-btn drag-handle" title="${t('dynamicSection.drag')}"><i class="fas fa-grip-vertical"></i></button>
                    <button class="control-btn" data-action="open-section-modal" data-section-id="${section.id}" data-page="${section.page}" title="${t('dynamicSection.editSection')}"><i class="fas fa-pen"></i></button>
                    <button class="control-btn" data-action="delete-section" data-section-id="${section.id}" data-page="${section.page}"  title="${t('dynamicSection.deleteSection')}"><i class="fas fa-trash"></i></button>
                </div>` : ''}
                <h2 class="text-3xl font-bold mb-4">${title}</h2>
                <div class="prose prose-invert max-w-none text-lg leading-relaxed" style="color: var(--text-secondary)">${cleanContent}</div>

                ${(section.files && section.files.length > 0) || userRole === 'admin' ? `
                <div class="file-gallery">
                    ${(section.files || []).map(file => selectTemplate('fileCard', {file, userRole})).join('')}
                    ${userRole === 'admin' ? `
                        <label class="upload-file-btn">
                            <input type="file" class="hidden" data-action="upload-file" data-section-id="${section.id}" multiple>
                            <i class="fas fa-cloud-upload-alt"></i>
                            <span>${t('dynamicSection.addFile')}</span>
                        </label>
                    ` : ''}
                </div>
                ` : ''}
            </div>`;
        }

        // NEW: Template for a file card
        case 'fileCard': {
            const {file, userRole, page} = data;
            return `
            <a href="${file.url}" target="_blank" class="file-card">
                ${userRole === 'admin' ? `<button class="file-card-delete" data-action="delete-file" data-file-id="${file.id}" data-section-id="${file.section_id}" title="حذف فایل"><i class="fas fa-times"></i></button>` : ''}
                <div class="file-card-icon"><i class="fas ${getFileIcon(file.type)}"></i></div>
                <div class="file-card-name">${file.title}</div>
                <div class="file-card-size">${file.description}</div>
            </a>`;
        }

        // NEW: Template for Add/Edit Section Modal
        case 'sectionModal': {
            const {page, section} = data; // section is optional
            const isEditing = !!section;
            const title = isEditing ? (section[`title`] || '') : '';
            const content = isEditing ? (section[`content`] || '') : '';
            return `
            <div class="modal-overlay active" data-action="close-modal-overlay">
                <div class="modal-content">
                    <h2 class="text-2xl font-bold mb-4">${isEditing ? t('dynamicSection.editSection') : t('proposalPage.addNewSection')}</h2>
                    <form id="section-form" data-page="${page}" ${isEditing ? `data-section-id="${section.id}"` : ''} class="space-y-4">
                        <input type="text" name="title" required class="input-field w-full" placeholder="${t('dynamicSection.sectionTitle')}" value="${title}">
                        <textarea name="content" rows="6" class="input-field w-full" placeholder="${t('dynamicSection.sectionContent')}">${content}</textarea>
                        <button type="submit" class="w-full primary-btn py-2">${t('dynamicSection.save')}</button>
                    </form>
                </div>
            </div>`;
        }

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
                <button data-action="demo-login" class="w-full py-3 px-4 text-lg font-bold secondary-btn">${t('demoLoginButton')}</button>
                <div class="text-center text-sm text-secondary">
                    <a href="${landingPage}" class="hover:underline">${t('backToMainPage')}</a>
                </div>`;

        case 'sidebar':
            return `
                <div class="text-center mb-10 p-4">
                    <i class="fas fa-rocket text-4xl" style="color: var(--accent-primary)"></i>
                    <h1 class="text-2xl font-bold mt-2 gradient-text">${t('appName', data.content)}</h1>
                </div>
                <nav class="flex-grow space-y-2">
                    ${['proposal', 'team', 'communication', 'timeline', 'eventing', 'board', 'analysis', 'join', 'docs', 'projects'].map(view => `
                    <a class="sidebar-link" data-action="go-to-view" data-view="${view}">
                        <i class="fas ${{
                            'proposal': 'fa-file-alt',
                            'team': 'fa-users',
                            'communication': 'fa-comments',
                            'timeline': 'fa-stream',
                            'eventing': 'fa-clock',
                            'board': 'fa-th-large',
                            'analysis': 'fa-chart-line',
                            'join': 'fa-user-plus',
                            'docs': 'fa-book',
                            'projects': 'fa-table'
                        }[view]} fa-fw ${iconMargin}"></i>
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

        case 'proposal': {
            const userRole = data.user?.role;
            return `
                <div class="flex justify-between items-center mb-8">
                    <h1 class="text-4xl font-black flex gap-2" style="flex-direction: ${currentLang === 'fa' ? 'row': 'row-reverse'}"><span>${t('sidebar.proposal')}</span> <span class="gradient-text">${t('appName', data.content)}</span></h1>
                    ${userRole === 'admin' ? `
                    <button data-action="open-section-modal" data-page="proposal" class="primary-btn py-2 px-4 flex items-center gap-2">
                        <i class="fas fa-plus"></i> ${t('proposalPage.addNewSection')}
                    </button>
                    ` : ''}
                </div>

                <div id="dynamic-sections-container-proposal" class="dynamic-sections-container">
                    ${Object.values((appData.proposal || {})).map(s => s[currentLang]).filter(i=>!!i).map(section => selectTemplate('sectionCard', {
                            section, userRole, ...data
                        })).join('')}
                </div>

                <div class="section-card">
                    <h2 class="text-2xl font-bold mb-6 text-center">${t('proposalPage.teamIntroTitle')}</h2>
                    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
                    ${data.team.map(m => `
                        <div class="member-card" data-action="open-member-modal" data-member-id="${m.id}">
                            <div>
                                <img src="${getAvatar(m.avatar_url, m.full_name)}" alt="Avatar" class="member-avatar">
                                <h4 class="font-bold text-xl">${m.full_name}</h4>
                                <div class="mt-2 flex flex-wrap justify-center gap-1">
                                    ${m.roles.map(r => `<span class="role-tag role-tag-${r.tag}">${r.title}</span>`).join('')}
                                </div>
                            </div>
                            <div class="mt-4 text-xs font-bold ${m.confirmed ? 'text-green-400' : 'text-yellow-400'}">
                                ${m.confirmed ? '<i class="px-2 fas fa-check-circle"></i>' + t('memberModal.roleConfirmed') : '<i class="px-2 fas fa-hourglass-half"></i>' + t('memberModal.waitingConfirm')}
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
        }

        case 'team': return `
                <h1 class="text-4xl font-bold mb-8">${t('sidebar.team')}</h1>
                <div class="section-card">
                    <h2 class="text-2xl font-bold mb-6 text-center">${t('teamPage.membersTitle')}</h2>
                    <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
                    ${data.team.map(m => `
                        <div class="member-card" data-action="open-member-modal" data-member-id="${m.id}">
                            <img src="${getAvatar(m.avatar_url, m.full_name)}" alt="Avatar" class="member-avatar">
                            <h4 class="font-bold text-xl">${m.full_name}</h4>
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
                            <div class="synergy-column ${data.team.filter(m => m.roles.some(r => r.tag === teamKey)).length > 0 ? '' : 'hidden'}">
                                <h3 style="color: var(--accent-primary)">${t(`teamPage.synergy${teamKey.charAt(0).toUpperCase() + teamKey.slice(1)}`)}</h3>
                                <div class="space-y-2">
                                ${data.team.filter(m => m.roles.some(r => r.tag === teamKey)).map(m => `
                                    <div class="synergy-person">
                                        <img src="${getAvatar(m.avatar_url, m.full_name)}" alt="Avatar">
                                        <div>
                                            <p class="font-bold flex items-center">${m.full_name} ${m.roles.some(r => r.tag === 'lead') ? `<i class="fas fa-star lead-star"></i>` : ''}</p>
                                            <p class="roles">${m.roles.map(r => r.title).join(', ')}</p>
                                        </div>
                                    </div>`).join('') || `<p class="text-sm" style="color: var(--text-secondary);">No members.</p>`}
                                </div>
                            </div>`).join('')}
                     </div>
                </div>`;

        case 'communication': {
            const currentUserId = data.user.id;
            const activeConversationId = data.settings.activeConversationId;

            const conversationsMap = new Map();
            conversationsMap.set('broadcast', {
                id: 'broadcast',
                name: t('communicationPage.broadcast'),
                avatar: 'public/broadcast.png',
                lastMessage: '',
                timestamp: 0,
                unreadCount: 0
            });

            (data.messages || []).forEach(msg => {
                const isBroadcast = msg.is_broadcast;
                let otherPartyId = isBroadcast ? 'broadcast' : (msg.sender_id + '' === currentUserId + '' ? msg.recipient_id + '' : msg.sender_id + '');

                if (!conversationsMap.has(otherPartyId + '')) {
                    const otherUser = data.team.find(u => u.user_id + '' === otherPartyId + '');
                    conversationsMap.set(otherPartyId + '', {
                        id: otherPartyId,
                        name: otherUser?.full_name || 'Unknown',
                        avatar: otherUser?.avatar_url,
                        lastMessage: '',
                        timestamp: 0,
                        unreadCount: 0
                    });
                }

                const convo = conversationsMap.get(otherPartyId);
                const msgTimestamp = new Date(msg.sent_at || msg.timestamp).getTime();
                if (msgTimestamp > convo.timestamp) {
                    convo.timestamp = msgTimestamp;
                    let lastMessageText = msg.content;
                    if (msg.files && msg.files.length > 0) {
                        lastMessageText = `[${msg.files.length} فایل] ${lastMessageText}`;
                    }
                    convo.lastMessage = (msg.sender_id === currentUserId ? t('communicationPage.sentBy') + ' ' : '') + lastMessageText;
                }
                if ((!msg.views || msg.views.length === 0 || !msg.views.find(v => v.user_id + '' === currentUserId + '')) && (msg.recipient_id + '' === currentUserId + '' || !msg.recipient_id) && msg.sender_id + '' !== currentUserId + '') {
                    convo.unreadCount++;
                }
            });

            const sortedConversations = [...conversationsMap.values()].sort((a, b) => {
                if (a.id === 'broadcast') return -1;
                if (b.id === 'broadcast') return 1;
                return b.timestamp - a.timestamp;
            });

            const activeConversationMessages = activeConversationId ? (data.messages || []).filter(m => {
                if (activeConversationId === 'broadcast') return m.recipient_id === null;
                return (m.sender_id + '' === activeConversationId + '' && m.recipient_id + '' === currentUserId + '') || (m.sender_id + '' === currentUserId + '' && m.recipient_id + '' === activeConversationId + '');
            }).sort((a, b) => new Date(a.sent_at || a.timestamp) - new Date(b.sent_at || b.timestamp)) : [];

            // --- Helper function to render attachments ---
            const renderAttachments = (files) => {
                if (!files || files.length === 0) return '';
                return `
                    <div class="message-attachments">
                        ${files.map(file => `
                        <a href="${file.url}" target="_blank" download class="attachment-chip">
                            <i class="fas ${getFileIcon(file.type)}"></i>
                            <div class="attachment-info">
                                <span class="attachment-name">${file.name}</span>
                                <span class="attachment-size">${file.size}</span>
                            </div>
                        </a>`).join('')}
                    </div>`;
            };

            return `
                <div class="flex justify-between items-center mb-4">
                    <h1 class="text-3xl font-bold">${t('communicationPage.title')}</h1>
                </div>
                <div class="communication-container">
                    <!-- Conversations Panel -->
                    <div class="conversations-panel">
                        <div class="conversations-header"><h2 class="text-xl font-bold">${t('communicationPage.conversations')}</h2><button data-action="open-new-chat-modal" class="primary-btn !rounded-full w-10 h-10 flex items-center justify-center text-xl"><i class="fas fa-plus"></i></button></div>
                        <div class="conversations-list">
                            ${sortedConversations.map(convo => `<div class="conversation-item ${convo.id + '' === activeConversationId + '' ? 'active' : ''}" data-action="select-conversation" data-id="${convo.id}"><img src="${getAvatar(convo.avatar, convo.name)}" alt="${convo.name}" class="conversation-avatar"><div class="conversation-details"><p class="conversation-name">${convo.name}</p><p class="conversation-last-message">${convo.lastMessage}</p></div>${convo.unreadCount > 0 ? `<div class="unread-badge">${convo.unreadCount}</div>` : ''}</div>`).join('')}
                        </div>
                    </div>
            
                    <!-- Chat Window -->
                    <div class="chat-window">
                        ${activeConversationId ? `
                        <div id="chat-message-feed" class="chat-message-feed" dir="ltr">
                            ${activeConversationMessages.map(msg => {
                                const sender = data.team.find(u => u.user_id + '' === msg.sender_id + '') || {
                                    name: msg.sender_name, avatar_url: msg.sender_avatar
                                };
                                const attachmentsHTML = renderAttachments(msg.files);
                                if (activeConversationId === 'broadcast') {
                                    return `<div class="broadcast-message-wrapper"><div class="broadcast-bubble"><p class="broadcast-sender">${sender.full_name}</p><div>${DOMPurify.sanitize(msg.content)}</div>${attachmentsHTML}<div class="message-meta">${new Date(msg.sent_at || msg.timestamp).toLocaleString(currentLang === 'fa' ? 'fa-IR' : 'en-US')}</div></div></div>`;
                                }
                                return `<div class="message-bubble ${msg.sender_id + '' === currentUserId + '' ? 'is-self' : 'is-other'}"><div>${DOMPurify.sanitize(msg.content)}</div>${attachmentsHTML}<div class="message-meta">${new Date(msg.sent_at || msg.timestamp).toLocaleTimeString(currentLang === 'fa' ? 'fa-IR' : 'en-US', {
                                    hour: '2-digit', minute: '2-digit'
                                })}</div></div>`;
                            }).join('')}
                        </div>
                        <div class="chat-composer">
                            <div id="attachment-preview-grid" class="attachment-preview-grid"></div>
                            <form id="message-form" class="chat-composer-main">
                                <button type="button" data-action="attach-file" class="secondary-btn !rounded-full w-12 h-12 flex-shrink-0"><i class="fas fa-paperclip"></i></button>
                                <input type="file" id="file-attachment-input" class="hidden" multiple>
                                <textarea name="content" class="input-field" placeholder="${t('communicationPage.messagePlaceholder')}"></textarea>
                                <button type="submit" class="primary-btn !rounded-full w-12 h-12 flex-shrink-0"><i class="fas fa-paper-plane"></i></button>
                            </form>
                        </div>` : `<div class="chat-placeholder"><i class="fas fa-comments"></i><h2 class="text-xl font-bold">${t('communicationPage.conversations')}</h2><p>${t('communicationPage.startAConversation')}</p></div>`}
                    </div>
                </div>`;
        }

        case 'newChatModal': {
            const currentUserId = data.user.id;
            const existingPartners = new Set();
            (data.messages || []).forEach(msg => {
                if (msg.sender_id !== currentUserId) existingPartners.add(msg.sender_id + '');
                if (msg.recipient_id !== currentUserId && msg.recipient_id !== 'broadcast') existingPartners.add(msg.recipient_id + '');
            });
            const availableMembers = data.team.filter(m => m.user_id + '' !== currentUserId + '' && !existingPartners.has(m.user_id + ''));

            return `<div class="modal-overlay active" data-action="close-modal-overlay"><div class="modal-content"><h2 class="text-2xl font-bold mb-4">${t('communicationPage.newChat')}</h2><div class="space-y-2">${availableMembers.length > 0 ? availableMembers.map(m => `<div class="new-chat-list-item" data-action="start-new-chat" data-id="${m.user_id}"><img src="${getAvatar(m.avatar_url, m.full_name)}" alt="${m.full_name}" class="conversation-avatar"><span class="font-bold">${m.full_name}</span></div>`).join('') : `<p class="text-center text-secondary">${t('communicationPage.noMessagesTitle')}</p>`}</div></div></div>`;
        }

        case 'timeline': {
            const userRole = data.user?.role;

            if (!data.phases || data.phases.length === 0) {
                return `<div class="empty-state-card"><i class="fas fa-stream"></i><h2 class="text-2xl font-bold">${t('timelinePage.emptyTitle')}</h2><p class="text-lg mt-2 mb-6" style="color: var(--text-secondary);">${t('timelinePage.emptyDesc')}</p>${userRole === 'admin' ? `<button data-action="open-phase-modal" class="primary-btn py-2 px-5 text-lg">${t('timelinePage.startProject')}</button>` : ''}</div>`;
            }

            const viewingPhaseId = data.settings.viewingPhaseId || data.phases[0].id;
            const viewingPhase = data.phases.find(p => p.id + '' === viewingPhaseId + '');

            const getItemsArray = (items) => {
                if (!items) return [];
                if (!Array.isArray(items)) return items[currentLang] || [];
                return items;
            };

            const features = getItemsArray(viewingPhase.features || []);
            const scenarios = getItemsArray(viewingPhase.scenarios || []);
            const weeks = getItemsArray(viewingPhase.weeks || []).sort((a, b) => (a.week_num || 0) - (b.week_num || 0));

            const totalDuration = data.phases.reduce((sum, p) => sum + (new Date(p.end_date) - new Date(p.start_date)), 0);
            const formatDate = (dateStr) => dateStr ? new Date(dateStr).toLocaleDateString(currentLang === 'fa' ? 'fa-IR-u-nu-latn' : 'en-US', {
                year: 'numeric', month: 'long', day: 'numeric'
            }) : '';

            return `
    <div class="flex justify-between items-center mb-8">
        <h1 class="text-4xl font-black">${t('sidebar.timeline')}</h1>
        ${userRole === 'admin' ? `<button data-action="open-phase-modal" class="primary-btn py-2 px-4 flex items-center gap-2"><i class="fas fa-plus"></i> ${t('timelinePage.definePhase')}</button>` : ''}
    </div>

    <div class="section-card">
        <div class="timeline-track-wrapper">
            <div class="timeline-track">
                ${data.phases.map((p, index) => {
                const phaseDuration = new Date(p.end_date) - new Date(p.start_date);
                return `<div class="timeline-progress-segment ${viewingPhaseId + '' === p.id + '' ? 'active' : ''}" style="width: ${(phaseDuration / totalDuration) * 100}%; background-image: ${PHASE_COLORS[index % PHASE_COLORS.length]}" data-action="view-phase" data-phase-id="${p.id}" title="${p[`title_${currentLang}`]}"></div>`;
            }).join('')}
            </div>
            <div id="today-marker" class="timeline-today-marker hidden" data-tooltip=""></div>
        </div>
        <div class="flex justify-between items-center text-sm font-mono px-1 mt-2" style="color: var(--text-secondary)"><span>${formatDate(data.phases[0].start_date)}</span><span>${formatDate(data.phases[data.phases.length - 1].end_date)}</span></div>
    </div>

    ${viewingPhase ? `
    <div class="section-card">
        <div class="flex flex-wrap justify-between items-center gap-4 mb-6"><h2 class="text-3xl font-black">${viewingPhase[`title_${currentLang}`] || t('timelinePage.noDescription')}</h2><div class="flex items-center gap-2">${viewingPhase.id + '' === data.settings.activePhaseId + '' ? `<div class="font-bold text-green-400 bg-green-500/10 px-4 py-2 rounded-lg flex items-center gap-2"><i class="fas fa-check-circle"></i>${t('timelinePage.activePhase')}</div>` : (userRole === 'admin' ? `<button data-action="set-active-phase" data-phase-id="${viewingPhase.id}" class="secondary-btn py-2 px-4 font-bold">${t('timelinePage.activatePhase')}</button>` : '')}${userRole === 'admin' ? `<button data-action="open-phase-modal" data-phase-id="${viewingPhase.id}" class="control-btn" title="${t('timelinePage.editPhase')}"><i class="fas fa-pen"></i></button>` : ''}</div></div>
        <div class="info-box mb-6"><div class="info-box-header"><i class="fas fa-bullseye fa-fw"></i>${t('timelinePage.mainGoal')}</div><p class="text-sm leading-relaxed" style="color:var(--text-secondary)">${viewingPhase[`goal_${currentLang}`] || t('timelinePage.noDescription')}</p></div>
        <div class="grid md:grid-cols-2 gap-6 mb-6">
            <div class="info-box"><div class="flex justify-between items-center info-box-header"><span class="flex gap-2"><i class="fas fa-box-open fa-fw"></i>${t('timelinePage.achievements')}</span>${userRole === 'admin' ? `<button data-action="open-item-modal" data-type="feature" data-phase-id="${viewingPhase.id}" class="control-btn" title="${t('timelinePage.addFeature')}"><i class="fas fa-plus"></i></button>` : ''}</div><ul class="space-y-2 text-sm">${features.map(item => {
                const isObject = typeof item === 'object' && item !== null;
                const text = isObject ? (item[`description_${currentLang}`] || t('timelinePage.noDescription')) : item;
                return `<li class="editable-list-item ${isObject && item.is_done ? 'is-done' : ''}">
                    <span>${text}</span>
                    ${userRole === 'admin' && isObject ? 
                    `<div class="editable-item-controls">
                        <input type="checkbox" id="toggle-${item.id}" class="toggle-switch-input hidden" data-action="toggle-item-status" data-item-id="${item.id}" data-type="feature" ${item.is_done ? 'checked' : ''}>
                        <label for="toggle-${item.id}" class="toggle-switch-label"><span class="slider-dot"></span></label>
                        <button data-action="open-item-modal" data-item-id="${item.id}" data-phase-id="${viewingPhase.id}" data-type="feature" class="control-btn" title="ویرایش"><i class="fas fa-pen"></i></button>
                        <button class="control-btn" data-action="delete-item"  data-item-id="${item.id}" data-phase-id="${viewingPhase.id}" data-type="feature" title="${t('timelinePage.deleteItem')}"><i class="fas fa-trash"></i></button>
                    </div>` : ''}</li>`;
            }).join('')}</ul></div>
            <div class="info-box"><div class="flex justify-between items-center info-box-header"><span class="flex gap-2"><i class="fas fa-clipboard-list fa-fw"></i>${t('timelinePage.keyScenarios')}</span>${userRole === 'admin' ? `<button data-action="open-item-modal" data-type="scenario" data-phase-id="${viewingPhase.id}" class="control-btn" title="${t('timelinePage.addScenario')}"><i class="fas fa-plus"></i></button>` : ''}</div><ul class="space-y-2 text-sm">${scenarios.map(item => {
                const isObject = typeof item === 'object' && item !== null;
                const text = isObject ? (item[`description_${currentLang}`] || t('timelinePage.noDescription')) : item;
                return `<li class="editable-list-item ${isObject && item.is_done ? 'is-done' : ''}">
                    <span>${text}</span>
                    ${userRole === 'admin' && isObject ? 
                    `<div class="editable-item-controls">
                        <input type="checkbox" id="toggle-${item.id}" class="toggle-switch-input hidden" data-action="toggle-item-status" data-item-id="${item.id}" data-type="scenario" ${item.is_done ? 'checked' : ''}>
                        <label for="toggle-${item.id}" class="toggle-switch-label"><span class="slider-dot"></span></label>
                        <button data-action="open-item-modal" data-item-id="${item.id}" data-phase-id="${viewingPhase.id}" data-type="scenario" class="control-btn" title="ویرایش"><i class="fas fa-pen"></i></button>
                        <button class="control-btn" data-action="delete-item"  data-item-id="${item.id}" data-phase-id="${viewingPhase.id}" data-type="scenario" title="${t('timelinePage.deleteItem')}"><i class="fas fa-trash"></i></button>
                    </div>` : ''}</li>`;
            }).join('')}</ul></div>
        </div>
        <div class="info-box"><div class="flex justify-between items-center info-box-header"><span class="flex gap-2"><i class="fas fa-calendar-week fa-fw"></i>${t('timelinePage.weeklySchedule')}</span>${userRole === 'admin-can-not-edit-weeks' ? `<button data-action="open-week-modal" data-phase-id="${viewingPhase.id}" class="control-btn" title="${t('timelinePage.addWeek')}"><i class="fas fa-plus"></i></button>` : ''}</div><ul class="space-y-2 text-sm">${weeks.map(item => `<li class="editable-list-item ${item.is_passed ? 'is-done' : ''}"><span class="font-bold">${t('timelinePage.week')} ${item.num}:</span><span class="flex-1 mx-2">${item[`desc`] || t("timelinePage.noDescription")}</span>${userRole === 'admin' ? `<div class="editable-item-controls"><input type="checkbox" id="toggle-${item.id}" class="toggle-switch-input hidden" data-action="toggle-item-status" data-item-id="${item.id}" data-type="week" ${item.is_passed ? 'checked' : ''}><label for="toggle-${item.id}" class="toggle-switch-label"><span class="slider-dot"></span></label><button data-action="open-week-modal" data-item-id="${item.id}" data-phase-id="${viewingPhase.id}" class="control-btn" title="ویرایش"><i class="fas fa-pen"></i></button></div>` : ''}</li>`).join('')}</ul></div>
    </div>` : ''}
    `;
        }

        case 'eventing': {
            const activeTab = appData.settings.activeEventingTab || 'calendar';
            let tabContent = '';
            switch (activeTab) {
                case 'routines':
                    tabContent = `<div class="page-header"><h2 class="text-2xl font-bold">${t('eventingPage.routines')}</h2><button data-action="open-modal" data-type="routine" class="primary-btn py-2 px-4">${t('eventingPage.addRoutine')}</button></div><div>${(appData.eventing.routines || []).map(r => `<div class="list-card"><div><p class="font-bold">${r.title}</p><p class="recurrence-text">${r.description}</p></div><button data-action="open-modal" data-type="routine" data-id="${r.id}" class="control-btn"><i class="fas fa-pen"></i></button></div>`).join('')}</div>`;
                    break;
                case 'spaces':
                    tabContent = `<div class="page-header"><h2 class="text-2xl font-bold">${t('eventingPage.spaces')}</h2><button data-action="open-modal" data-type="space" class="primary-btn py-2 px-4">${t('eventingPage.addSpace')}</button></div><div>${(appData.eventing.spaces || []).map(s => `<div class="list-card"><div><p class="font-bold">${s.name} <span class="text-sm text-secondary">(${s.type === 'virtual' ? t('eventingPage.virtual') : t('eventingPage.physical')})</span></p><p class="recurrence-text">${s.location}</p></div><button data-action="open-modal" data-type="space" data-id="${s.id}" class="control-btn"><i class="fas fa-pen"></i></button></div>`).join('')}</div>`;
                    break;
                case 'calendar':
                default:
                    tabContent = `<div class="page-header"><h2 class="text-2xl font-bold">${t('eventingPage.calendar')}</h2><button data-action="open-modal" data-type="event" class="primary-btn py-2 px-4">${t('eventingPage.addEvent')}</button></div><div id="calendar-view">${renderCalendar()}</div>`;
                    break;
            }
            return `
                <h1 class="text-4xl font-black mb-4">${t('eventingPage.title')}</h1>
                <div class="eventing-tabs">
                    <div class="eventing-tab ${activeTab === 'calendar' ? 'active' : ''}" data-action="switch-event-tab" data-tab="calendar">${t('eventingPage.calendar')}</div>
                    <div class="eventing-tab ${activeTab === 'routines' ? 'active' : ''}" data-action="switch-event-tab" data-tab="routines">${t('eventingPage.routines')}</div>
                    <div class="eventing-tab ${activeTab === 'spaces' ? 'active' : ''}" data-action="switch-event-tab" data-tab="spaces">${t('eventingPage.spaces')}</div>
                </div>
                <div id="eventing-tab-content">${tabContent}</div>`;
        }

        case 'eventModal': {
            const {item} = data;
            const currentUserId = originalAppData.user.id

            const toInputDate = (dateStr) => dateStr ? new Date(dateStr).toISOString().split('T')[0] : '';
            const toInputTime = (dateStr) => dateStr ? new Date(dateStr).toTimeString().substring(0, 5) : '';
            return `<div class="modal-overlay active" data-action="close-modal-overlay"><div class="modal-content"><h2 class="text-2xl font-bold mb-4">${item ? t('eventingPage.editEvent') : t('eventingPage.addEvent')}</h2>
                        <form id="eventing-form" data-type="event" data-id="${item?.id || ''}" class="space-y-4">
                            <input name="title" required class="input-field w-full" placeholder="${t('eventingPage.eventTitle')}" value="${item?.title || ''}">
                            <div class="grid grid-cols-2 gap-4">
                                <input name="date" type="date" required class="input-field" value="${toInputDate(item?.date)}">
                                <input name="time" type="time" required class="input-field" value="${toInputTime(item?.date)}">
                            </div>
                            <select name="space_id" class="input-field w-full"><option value="">${t('eventingPage.selectSpace')}</option>${appData.eventing.spaces.map(s => `<option value="${s.id}" ${item?.space_id === s.id ? 'selected' : ''}>${s.name}</option>`).join('')}</select>
                            <textarea name="description" class="input-field w-full" placeholder="${t('eventingPage.description')}">${item?.description || ''}</textarea>
                            <p>${t('eventingPage.inviteMembers')}</p>
                            <div class="max-h-32 overflow-y-auto p-2 rounded border border-gray-600">${appData.team.map(m => `<div><label class="flex items-center gap-2"><input type="checkbox" name="attendees" value="${m.user_id}" ${item?.attendees.some(a => a.user_id + '' === m.user_id + '') || (!item && m.user_id + '' === currentUserId + '') ? 'checked' : ''}> ${m.full_name}</label></div>`).join('')}</div>
                            <button type="submit" class="py-2 primary-btn w-full">${t('eventingPage.save')}</button>
                        </form>
                    </div></div>`;
        }

        case 'eventDetailModal': {
            const {item} = data;
            const space = appData.eventing.spaces.find(s => s.id + '' === item.space_id + '');
            const currentUserAttendance = item.attendees.find(a => a.user_id + '' === appData.user.id + '');
            return `<div class="modal-overlay active" data-action="close-modal"><div class="modal-content">
                        <h2 class="text-2xl font-bold mb-2">${item.title}</h2>
                        <p class="text-secondary mb-4">${new Date(item.date).toLocaleString(currentLang, {
                                dateStyle: 'full', timeStyle: 'short'
                            })}</p>
                        <p>${item.description}</p>
                        ${space ? `<p class="mt-2"><strong>فضا:</strong> ${space.name} (${space.location})</p>` : ''}
                        <div class="my-4 border-t border-gray-700"></div>
                        <h3 class="font-bold mb-2">${t('eventingPage.attendees')}</h3>
                        <div class="attendee-list">${item.attendees.map(a => `<div class="attendee-item"><div class="attendee-info"><img src="${getAvatar(a.avatar_url, a.name)}" class="conversation-avatar"><span>${a.name}</span></div><span class="attendee-status-badge p-2 status-${a.rsvp}">${t(`eventingPage.${a.rsvp}`)}</span></div>`).join('')}</div>
                        ${currentUserAttendance ? `
                            <div class="my-4 border-t border-gray-700 pt-4 flex justify-center gap-4">
                                <button data-action="rsvp" data-event-id="${item.id}" data-rsvp="going" class="primary-btn p-3">${t('eventingPage.going')}</button>
                                <button data-action="rsvp" data-event-id="${item.id}" data-rsvp="notGoing" class="secondary-btn p-3">${t('eventingPage.notGoing')}</button>
                            </div>` : ''}
                    </div></div>`;
        }

        case 'routineModal': { /* ... implementation for routine modal ... */
        }
            break;

        case 'spaceModal': { /* ... implementation for space modal ... */
        }
            break;

        case 'analysis':
            return `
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

        case 'docs': {
            const userRole = data.user?.role;
            return `
          <div class="flex justify-between items-center mb-8">
              <h1 class="text-4xl font-black">${t('sidebar.docs')}</h1>
              ${userRole === 'admin' ? `
              <button data-action="open-section-modal" data-page="docs" class="primary-btn py-2 px-4 flex items-center gap-2">
                  <i class="fas fa-plus"></i> ${t('docsPage.addNewSection')}
              </button>
              ` : ''}
          </div>

          <div id="dynamic-sections-container-docs" class="dynamic-sections-container">
               ${Object.values((appData.document || {})).map(s => s[currentLang]).filter(i=>!!i).map(section => selectTemplate('sectionCard', {
                section, userRole, ...data
            })).join('')}
          </div>`;
        }

        case 'projects':
            return `
          <div class="projects-header">
            <h1 class="title">${t('projectsPage.yourProjects')}</h1>
          </div>

          <div id="projects-grid" class="projects-grid">
            ${Object.values(data.projects || {}).map(project => `
              <a data-action="select-project" data-project="${project.projectInfo.id}" class="project-card">
                <div class="project-inner">
                  <img src="${project.projectInfo.logo || 'https://placehold.co/100x100/72f/fff?text=' + (project.content.en.appName || 'H').substring(0,1) }" alt="${project.content[currentLang].appName}" class="project-logo">
                  <h3 class="project-name">${project.content[currentLang].appName || `${t('addProjectModal.name')} ${t('projectsPage.unset')}`}</h3>
                  <p class="project-tagline">${project.content[currentLang].appDescription || `${t('addProjectModal.description')} ${t('projectsPage.unset')}`}</p>
                  <button data-action="open-edit-project-modal" data-project="${project.projectInfo.id}" class="edit-btn">
                    <i class="fas fa-pen px-1"></i> ${t('projectsPage.edit')}
                  </button>
                  <p id="project-item-${project.projectInfo.id}" class="project-status ${project.projectInfo.id === appData.projectInfo.id ? 'active' : 'hidden'}">
                    <i class="fas fa-check-circle"></i> ${t('projectsPage.currentProject')}
                  </p>
                </div>
              </a>
            `).join('')}

            <a data-action="open-create-project-modal" class="project-card new-project-card">
              <div class="project-inner">
                <div class="plus-icon"><i class="fas fa-plus"></i></div>
                <h3 class="project-name">${t('projectsPage.addNewProject')}</h3>
                <p class="project-tagline">${t('projectsPage.addNewProjectDescription')}</p>
              </div>
            </a>
          </div>`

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
                                    <span class="text-sm" style="color: var(--text-secondary)">${assignee ? assignee.full_name : 'Unassigned'}</span>
                                    ${assignee ? `<img src="${getAvatar(assignee.avatar_url, assignee.full_name)}" class="w-6 h-6 rounded-full">` : ''}
                                </div>
                            </div>`
            }).join('')}
                        </div>
                    </div>`).join('')}
                </div>`
        }

        case 'join':
            return `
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
                                    <p class="text-sm" style="color:var(--text-secondary)">${r.message}</p>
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
            const member = data.team.find(m => m.id + '' === data.memberId + '');
            if (!member) return '';
            // --- FIXED: Permission check for modifying profile (avatar) or confirming role
            const isSelf = member && member.user_id && data.user && data.user.id && member.user_id + '' === data.user.id + '';
            const canModify = userRole === 'admin' || isSelf;

            return `
                <div class="modal-overlay active" data-action="close-modal-overlay">
                    <div class="modal-content">
                        <button data-action="close-modal" class="absolute top-4 ${currentLang === 'fa' ? 'left-4' : 'right-4'} text-2xl">&times;</button>
                        <div class="text-center">
                             <img src="${getAvatar(member.avatar_url, member.full_name)}" alt="Avatar" class="w-24 h-24 rounded-full mx-auto -mt-16" style="border: 4px solid var(--accent-secondary)">
                            <h2 class="text-3xl font-bold mt-4">${member.full_name}</h2>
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

        //                                 <div class="grid grid-cols-2 gap-2 mt-2">
        //                                     ${['frontend', 'backend', 'design', 'bot'].map(tag => `
        //                                     <div><input type="checkbox" id="role-${tag}" name="role" value="${tag}"><label for="role-${tag}" class="p-1">${t(`teamPage.synergy${tag.charAt(0).toUpperCase() + tag.slice(1)}`)}</label></div>
        //                                     `).join('')}
        //                                 </div>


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
                            <input type="text" name="username" required class="input-field w-full" placeholder="${t('approveRequestModal.username')}" value="${suggestedUsername === '.' ? '': suggestedUsername}">
                            <div class="flex gap-2">
                                <input type="text" name="password" required class="input-field w-full" placeholder="${t('approveRequestModal.password')}">
                                <button type="button" data-action="generate-password" class="secondary-btn px-4">${t('approveRequestModal.generatePass')}</button>
                            </div>
                            <div>
                                <label class="font-bold">${t('approveRequestModal.roles')}:</label>
                                <textarea name="team_name" id="team_name" rows="3" required class="input-field w-full" placeholder="${t('approveRequestModal.teamName')}"></textarea>
                            </div>
                            <div>
                               <label class="font-bold" for="responsibilities">${t('approveRequestModal.responsibilities')}:</label>
                               <textarea name="responsibilities" id="responsibilities" rows="3" class="input-field w-full" placeholder="${t('approveRequestModal.responsibilitiesPlaceholder')}"></textarea>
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

        case 'addTaskModal':
            return `
                <div class="modal-overlay active" data-action="close-modal-overlay">
                    <div class="modal-content">
                        <h2 class="text-2xl font-bold mb-4">${t('addTaskModal.title')}</h2>
                        <form id="add-task-form" class="space-y-4">
                            <input type="text" name="title" required class="input-field w-full" placeholder="${t('addTaskModal.taskTitle')}">
                            <textarea name="description" rows="3" class="input-field w-full" placeholder="${t('addTaskModal.description')}"></textarea>
                            <select name="assignee_id" class="input-field w-full"><option value="">-- Unassigned --</option>${data.team.map(m => `<option value="${m.id}">${m.full_name}</option>`).join('')}</select>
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
                            <div><label class="text-sm font-bold" style="color:var(--text-secondary)">${t('addTaskModal.assignee')}</label><select name="assignee_id" class="input-field w-full"><option value="">-- Unassigned --</option>${data.team.map(m => `<option value="${m.id}" ${task.assignee_id === m.id ? 'selected' : ''}>${m.full_name}</option>`).join('')}</select></div>
                            <div><label class="text-sm font-bold" style="color:var(--text-secondary)">Status</label><select name="status" class="input-field w-full">
                                <option value="todo" ${task.status === 'todo' ? 'selected' : ''}>${t('boardPage.todo')}</option>
                                <option value="doing" ${task.status === 'doing' ? 'selected' : ''}>${t('boardPage.doing')}</option>
                                <option value="done" ${task.status === 'done' ? 'selected' : ''}>${t('boardPage.done')}</option>
                            </select></div>
                            <button type="submit" class="w-full py-3 text-lg font-bold primary-btn">${t('editTaskModal.saveChanges')}</button>
                        </form>
                    </div>
                </div>`;
        }

        case 'addProjectModal':
            return `
                <div class="modal-overlay active" data-action="close-modal-overlay">
                    <div class="modal-content">
                        <h2 class="text-2xl font-bold mb-4">${t('addProjectModal.title')}</h2>
                        <form id="add-project-form" class="space-y-4">
                            <input type="text" name="title" required class="input-field w-full" placeholder="${t('addProjectModal.name')}">
                            <textarea name="description" rows="3" class="input-field w-full" placeholder="${t('addProjectModal.description')}"></textarea>
                            <button type="submit" class="w-full primary-btn py-2">${t('addProjectModal.start')}</button>
                        </form>
                    </div>
                </div>`;

        case 'editProjectModal': {
            const project = data.projects[data.editingProject];
            if (!project) return '';

            const appName = project.content[currentLang].appName || '';
            const appDescription = project.content[currentLang].appDescription || '';

            const isActive = project.projectInfo.is_active === 1;
            const isPublic = project.projectInfo.private === 0;
            console.log(project.projectInfo)

            return `
            <div class="modal-overlay active" data-action="close-modal-overlay">
              <div class="modal-content max-w-lg">
                <h2 class="text-2xl font-bold mb-6">${t('editProjectModal.title')}</h2>
                <form id="edit-project-form" data-project-id="${project.projectInfo.id}" class="space-y-5">

                  <div>
                    <label class="form-label">${t('addProjectModal.name')}</label>
                    <input type="text" name="title" value="${appName}" class="input-field w-full" />
                  </div>

                  <div>
                    <label class="form-label">${t('addProjectModal.description')}</label>
                    <textarea name="description" rows="3" class="input-field w-full resize-none">${appDescription}</textarea>
                  </div>

                  <div class="flex justify-between items-center gap-6">
                    <label class="switch-field">
                      <input type="checkbox" name="publish" class="toggle-switch" ${isPublic ? 'checked' : ''}>
                      <span class="slider"></span>
                      <span class="form-label">${t('addProjectModal.publish')}</span>
                    </label>

                    <label class="switch-field">
                      <input type="checkbox" name="active" class="toggle-switch" ${isActive ? 'checked' : ''}>
                      <span class="slider"></span>
                      <span class="form-label">${t('addProjectModal.active')}</span>
                    </label>
                  </div>


                  <button type="submit" class="w-full py-3 text-lg font-bold primary-btn">
                    ${t('editTaskModal.saveChanges')}
                  </button>
                </form>
              </div>
            </div>`;
        }

        // Modal for adding/editing a phase
        case 'phaseModal': {
            const {phaseId} = data;
            const isEditing = !!phaseId;
            const phase = isEditing ? appData.phases.find(p => p.id + '' === phaseId + '') : null;
            const toInputDate = (dateStr) => dateStr ? new Date(dateStr).toISOString().split('T')[0] : '';
            return `
    <div class="modal-overlay active" data-action="close-modal-overlay">
        <div class="modal-content">
            <h2 class="text-2xl font-bold mb-4">${isEditing ? t('timelinePage.editPhase') : t('timelinePage.definePhase')}</h2>
            <form id="phase-form" ${isEditing ? `data-phase-id="${phaseId}"` : ''} class="space-y-4">
                <input type="text" name="title" required class="input-field w-full" placeholder="${t('timelinePage.phaseTitle')}" value="${phase ? (phase[`title_${currentLang}`] || '') : ''}">
                <textarea name="goal" rows="3" class="input-field w-full" placeholder="${t('timelinePage.phaseGoal')}">${phase ? (phase[`goal_${currentLang}`] || '') : ''}</textarea>
                <input 
                    type="number" 
                    name="duration" 
                    min="1"
                    required
                    class="input-field w-full" 
                    placeholder="${t('timelinePage.phaseDuration')}" 
                    value="${phase ? (phase.duration || '') : ''}"
                >
                <button type="submit" class="w-full primary-btn py-2">${t('timelinePage.save')}</button>
            </form>
        </div>
    </div>`;
        }

        // Modal for adding/editing a week
        case 'weekModal': {
            const {phaseId, itemId} = data;
            const isEditing = !!itemId;
            const phase = appData.phases.find(p => p.id + '' === phaseId + '');
            const week = isEditing ? phase.weeks.find(w => w.id + '' === itemId + '') : null;
            return `
    <div class="modal-overlay active" data-action="close-modal-overlay">
        <div class="modal-content">
            <h2 class="text-2xl font-bold mb-4">${isEditing ? `ویرایش هفته ${week.num}` : t('timelinePage.addWeek')}</h2>
            <form id="week-form" data-phase-id="${phaseId}" ${isEditing ? `data-item-id="${itemId}"` : ''} class="space-y-4">
                <textarea name="description" rows="3" required class="input-field w-full" placeholder="${t('timelinePage.weekGoal')}">${week ? week['desc'] || '' : ''}</textarea>
                <button type="submit" class="w-full primary-btn py-2">${t('timelinePage.save')}</button>
            </form>
        </div>
    </div>`;
        }

        // Generic modal for adding/editing features or scenarios
        case 'itemModal': {
            const {phaseId, itemId, type} = data;
            const isEditing = !!itemId;
            const phase = appData.phases.find(p => p.id + '' === phaseId + '');
            const item = isEditing ? phase[type === 'feature' ? 'features' : 'scenarios'].find(i => i.id + '' === itemId + '') : null;
            const placeholder = type === 'feature' ? t('timelinePage.featureText') : t('timelinePage.scenarioText');
            return `
    <div class="modal-overlay active" data-action="close-modal-overlay">
        <div class="modal-content">
            <h2 class="text-2xl font-bold mb-4">${isEditing ? `ویرایش آیتم` : (type === 'feature' ? t('timelinePage.addFeature') : t('timelinePage.addScenario'))}</h2>
            <form id="item-form" data-phase-id="${phaseId}" data-type="${type}" ${isEditing ? `data-item-id="${itemId}"` : ''} class="space-y-4">
                <textarea name="description" rows="3" required class="input-field w-full" placeholder="${placeholder}">${item ? item[`description_${currentLang}`] : ''}</textarea>
                <button type="submit" class="w-full primary-btn py-2">${t('timelinePage.save')}</button>
            </form>
        </div>
    </div>`;
        }

        default:
            return `<div class="text-center p-8">Template [${templateName}] not found.</div>`;
    }
}
