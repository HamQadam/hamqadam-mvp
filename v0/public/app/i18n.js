// --- I18N (STATIC UI LABELS ONLY) ---
const staticTranslations = {

    fa: {
        appName: 'هم‌قدم',
        appDescription: "پلتفرم مدیریت و توسعه پروژه شما",
        backToMainPage: 'بازگشت به صفحه اصلی',
        loadingText: "در حال بارگذاری اطلاعات...",
        loginButton: "ورود به پلتفرم",
        demoLoginButton: "ورود به نسخه نمایشی",
        usernamePlaceholder: "نام کاربری",
        passwordPlaceholder: "رمز عبور",
        logoutButton: "خروج",
        switchToLang: "English",
        themeLight: "روشن",
        themeDark: "تیره",
        sidebar: {
            proposal: "پروپوزال",
            team: "تیم پروژه",
            communication: "تعاملات",
            timeline: "تایم‌لاین",
            eventing: "روی‌دادها",
            board: "بورد تسک‌ها",
            analysis: "تحلیل",
            join: "عضویت",
            docs: "مستندات",
            projects: "پروژه‌ها"
        },
        proposalPage: {
            addNewSection: "نوشتن محتوا",
            teamIntroTitle: "آشنایی با تیم پروژه",
            joinSectionTitle: "علاقه‌مند به همکاری هستید؟",
            joinSectionDesc: "ما همیشه به دنبال افراد بااستعداد برای پیوستن به تیم‌های هم‌قدم هستیم. اگر چشم‌انداز ما برای شما جذاب است، درخواست خود را ارسال کنید.",
            joinButton: "به تیم ما بپیوندید",
            editContent: "ویرایش محتوا",
            saveContent: "ذخیره تغییرات"
        },
        teamPage: {
            membersTitle: "اعضای کلیدی تیم",
            synergyMapTitle: "نقشه هماهنگی تیم",
            synergyLead: "مدیریت",
            synergyBackend: "بک‌اند",
            synergyFrontend: "فرانت‌اند",
            synergyBot: "ربات",
            synergyDesign: "طراحی"
        },
        memberModal: {
            responsibilities: "حوزه مسئولیت‌ها:",
            confirmRole: "تایید عضویت و پذیرش مسئولیت‌ها",
            roleConfirmed: "عضویت تایید شده",
            waitingConfirm: "در انتظار تایید",
            uploadAvatar: "آپلود آواتار",
            avatarUpdated: "آواتار به‌روزرسانی شد.",
            avatarUploading: "در حال آپلود..."
        },
        timelinePage: {
            noDescription: "بدون توضیحات",
            deleteConfirm: "آیا از حذف این آیتم اطمینان دارید؟",
            deleteItem: "حذف آیتم",
            phaseDuration: 'تعداد هفته‌های فاز',
            emptyTitle: "هنوز هیچ فازی تعریف نشده است",
            emptyDesc: "برای شروع، اولین فاز پروژه خود را تعریف کنید.",
            startProject: "شروع و تعریف اولین فاز",
            editPhase: "ویرایش فاز",
            addWeek: "افزودن هفته",
            addFeature: "افزودن قابلیت",
            addScenario: "افزودن سناریو",
            phaseTitle: "عنوان فاز",
            phaseGoal: "هدف اصلی فاز",
            startDate: "تاریخ شروع",
            endDate: "تاریخ پایان",
            save: "ذخیره",
            weekGoal: "هدف هفته",
            featureText: "شرح قابلیت",
            scenarioText: "شرح سناریو",
            completed: "انجام شد",
            itemText: "متن آیتم",

            today: "امروز",
            definePhase: 'تعریف فاز جدید',
            activePhase: "فاز فعال",
            activatePhase: "فعال‌سازی این فاز",
            mainGoal: "هدف اصلی",
            achievements: "دستاوردها",
            keyScenarios: "سناریوهای کلیدی",
            weeklySchedule: "زمان‌بندی هفتگی",
            week: "هفته"
        },
        boardPage: {
            activePhase: "فاز فعال:",
            newTask: "تسک جدید",
            todo: "برای انجام",
            doing: "در حال انجام",
            done: "انجام شده"
        },
        analysisPage: {
            overallStats: "آمار کلی",
            totalTasks: "کل تسک‌ها",
            teamMembers: "اعضای تیم",
            projectPhases: "فازهای پروژه",
            tasksByTeam: "تسک‌ها بر اساس تیم",
            tasksByStatus: "تسک‌ها بر اساس وضعیت",
            statusLabels: ['انجام شده', 'در حال انجام', 'برای انجام'],
            teamLabels: ['بک‌اند', 'فرانت‌اند', 'ربات', 'طراحی'],
            taskCount: "تعداد تسک‌ها"
        },
        joinPage: {
            formTitle: "فرم درخواست عضویت",
            fullName: "نام کامل",
            contactInfo: "اطلاعات تماس (ایمیل/تلگرام)",
            mainSkills: "مهارت‌های اصلی",
            skillsPlaceholder: "مثال: React, Figma, Node.js",
            yourMessage: "پیام شما",
            submitRequest: "ارسال درخواست",
            pendingRequests: "درخواست‌های در حال بررسی",
            noRequests: "درخواستی برای بررسی وجود ندارد.",
            requestSuccess: "درخواست شما با موفقیت ثبت شد!",
            memberInfo: "به عنوان عضو تیم، می‌توانید برای دوستانی که می‌شناسید و علاقه‌مند به همکاری هستند، از طریق این فرم درخواست عضویت ارسال کنید."
        },
        docsPage: {
            addNewSection: "نوشتن سند",
            archTitle: "معماری کلی",
            entitiesTitle: "موجودیت‌های اصلی",
            userStoryTitle: "داستان کاربر نمونه (سارا)",
            editContent: "ویرایش محتوا",
            saveContent: "ذخیره تغییرات"
        },
        addTaskModal: {
            title: "افزودن تسک جدید",
            taskTitle: "عنوان تسک",
            description: "توضیحات",
            assignee: "مسئول",
            team: "تیم",
            save: "ذخیره"
        },
        editTaskModal: {title: "ویرایش تسک", saveChanges: "ذخیره تغییرات"},

        dynamicSection: {
            editSection: "ویرایش محتوا",
            deleteSection: "حذف محتوا",
            drag: "جابجایی",
            deleteConfirm: "آیا از حذف این محتوا اطمینان دارید؟",
            addFile: "افزودن فایل",
            uploadFile: "برای آپلود کلیک کنید یا فایل را بکشید",
            save: "ذخیره",
            sectionTitle: "عنوان محتوا",
            sectionContent: "بدنه محتوا",
            deleteFileConfirm: "آیا از حذف این فایل اطمینان دارید؟",
        },

        addPhaseModal: {
            title: "تعریف فاز جدید",
            taskTitle: "عنوان فاز",
            description: "توضیحات",
            assignee: "مسئول",
            team: "تیم",
            save: "ذخیره"
        },

        editProjectModal: {title: "ویرایش پروژه", saveChanges: "ذخیره تغییرات"},
        addProjectModal: {
            publish: 'انتشار پروژه',
            active: 'فعال',
            title: "پروژه جدیدی را شروع کنید",
            start: "شروع",
            description: 'توضیحات فارسی',
            name: 'نام فارسی'
        },

        approveRequestModal: {
            responsibilitiesPlaceholder: "هر مسئولیت در یک خط جدا",
            teamName: 'نام هر تیم در یک خط جدا، گزینه ها: (lead, backend, frontend, design, bot)',
            title: "تایید درخواست و ایجاد کاربر",
            memberName: "نام عضو:",
            username: "نام کاربری (انگلیسی)",
            password: "رمز عبور",
            generatePass: "ایجاد رمز تصادفی",
            roles: "نقش‌ها (انگلیسی)",
            responsibilities: "مسئولیت‌های اولیه (فارسی)",
            confirm: "تایید و ساخت کاربر",
            newMember: "عضو جدید",
            credentialsTitle: "اطلاعات کاربر جدید ایجاد شد",
            credentialsMsg: "این اطلاعات را به عضو جدید تحویل دهید. این پنجره پس از بسته شدن دیگر نمایش داده نخواهد شد.",
            close: "بستن"
        },
        projectsPage: {
            unset: 'تنظیم نشده است',
            edit: 'ویرایش',
            currentProject: 'پروژه فعلی',
            addNewProject: 'ثبت پروژه جدید',
            addNewProjectDescription: 'ایده خود را به اشتراک بگذارید.',
            yourProjects: 'پروژه‌های شما'
        },

        communicationPage: {
            title: "ارتباطات و اعلانات",
            composerTitle: "پیام جدید",
            to: "به:",
            recipientPlaceholder: "یک گیرنده انتخاب کنید",
            broadcast: "ارسال به همه اعضای تیم",
            messagePlaceholder: "پیام خود را اینجا بنویسید...",
            attachFile: "ضمیمه کردن فایل",
            send: "ارسال",
            sentBy: "ارسال شده توسط:",
            toYouPrivate: "(خصوصی برای شما)",
            toRecipientPrivate: "ارسال خصوصی به:",
            broadcastMessage: "پیام همگانی",
            noMessagesTitle: "صندوق پیام خالی است",
            noMessagesDesc: "هنوز هیچ پیامی برای نمایش وجود ندارد. اولین پیام را شما ارسال کنید!",
            fileAttached: "فایل ضمیمه شد",

            conversations: "گفتگوها",
            selectConversation: "یک گفتگو را برای شروع انتخاب کنید",
            loadNewMessages: "بارگذاری پیام‌های جدید",
            startAConversation: "یک گفتگو را از لیست انتخاب کنید تا پیام‌ها نمایش داده شوند.",

            newChat: "گفتگوی جدید",
            startChatWith: "شروع گفتگو با",


        },

        eventingPage: {
            title: "رویدادها و روتین‌ها",
            calendar: "تقویم",
            routines: "روتین‌ها",
            spaces: "فضاها",
            addEvent: "رویداد جدید",
            addRoutine: "روتین جدید",
            addSpace: "فضای جدید",
            editEvent: "ویرایش رویداد",
            editRoutine: "ویرایش روتین",
            editSpace: "ویرایش فضا",
            eventTitle: "عنوان رویداد",
            eventDate: "تاریخ",
            eventTime: "ساعت",
            selectSpace: "انتخاب فضا",
            noSpace: "هیچ فضایی انتخاب نشده",
            description: "توضیحات",
            inviteMembers: "دعوت اعضا",
            attendees: "شرکت‌کنندگان",
            files: "فایل‌ها",
            routineTitle: "عنوان روتین",
            recurrence: "قانون تکرار",
            daily: "روزانه",
            weekly: "هفتگی",
            days: "روزها",
            spaceName: "نام فضا",
            spaceType: "نوع فضا",
            virtual: "مجازی (لینک)",
            physical: "فیزیکی (آدرس)",
            spaceLocation: "لینک یا آدرس",
            going: "شرکت می‌کنم",
            notGoing: "شرکت نمی‌کنم",
            pending: "در انتظار پاسخ",
            attended: "حاضر",
            absent: "غایب",
            confirmAttendance: "تأیید حضور",
            dayNames: ["ی", "د", "س", "چ", "پ", "ج", "ش"], // یکشنبه تا شنبه
            monthNames: ["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور", "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"],
            save: 'ذخیره'
        },
    }, en: {
        appName: 'Ham-Qadam',
        appDescription: "Your Project Management & Development Platform",
        backToMainPage: 'Back To The Main Page',
        loadingText: "Loading data...",
        loginButton: "Enter Platform",
        demoLoginButton: "View Demo Version",
        usernamePlaceholder: "Username",
        passwordPlaceholder: "Password",
        logoutButton: "Logout",
        switchToLang: "فارسی",
        themeLight: "Light",
        themeDark: "Dark",
        sidebar: {
            proposal: "Proposal",
            team: "Project Team",
            communication: "Communication",
            timeline: "Timeline",
            eventing: "Eventing",
            board: "Task Board",
            analysis: "Analysis",
            join: "Join",
            docs: "Docs",
            projects: "Projects"
        },
        proposalPage: {
            addNewSection: "Write Content",
            teamIntroTitle: "Meet the Project Team",
            joinSectionTitle: "Interested in Collaborating?",
            joinSectionDesc: "We are always looking for motivated individuals to join the Ham-Qadam teams. If our vision resonates with you, submit your application.",
            joinButton: "Join Our Team",
            editContent: "Edit Content",
            saveContent: "Save Changes"
        },
        teamPage: {
            membersTitle: "Key Team Members",
            synergyMapTitle: "Team Synergy Map",
            synergyLead: "Leadership",
            synergyBackend: "Backend",
            synergyFrontend: "Frontend",
            synergyBot: "Bot",
            synergyDesign: "Design"
        },
        memberModal: {
            responsibilities: "Areas of Responsibility:",
            confirmRole: "Confirm Membership & Accept Responsibilities",
            roleConfirmed: "Membership Confirmed",
            waitingConfirm: "Waiting For Confirmation",
            uploadAvatar: "Upload Avatar",
            avatarUpdated: "Avatar updated successfully.",
            avatarUploading: "Uploading..."
        },
        timelinePage: {
            noDescription: "No description",
            deleteConfirm: "Are you sure you want to delete this item?",
            deleteItem: "Delete Item",
            phaseDuration: 'Phase Duration',
            emptyTitle: "No Phases Defined Yet",
            emptyDesc: "Define the first phase of your project to get started.",
            startProject: "Start & Define First Phase",
            editPhase: "Edit Phase",
            addWeek: "Add Week",
            addFeature: "Add Feature",
            addScenario: "Add Scenario",
            phaseTitle: "Phase Title",
            phaseGoal: "Main Goal of The Phase",
            startDate: "Start Date",
            endDate: "End Date",
            save: "Save",
            weekGoal: "Goal of The Week",
            featureText: "Feature Description",
            scenarioText: "Scenario Description",
            completed: "Completed",
            itemText: "Item Text",
            today: "Today",
            definePhase: 'Define New Phase',
            activePhase: "Active Phase",
            activatePhase: "Set as Active Phase",
            mainGoal: "Main Goal",
            achievements: "Achievements",
            keyScenarios: "Key Scenarios",
            weeklySchedule: "Weekly Schedule",
            week: "Week"
        },
        boardPage: {
            activePhase: "Active Phase:", newTask: "New Task", todo: "To Do", doing: "In Progress", done: "Done"
        },
        analysisPage: {
            overallStats: "Overall Stats",
            totalTasks: "Total Tasks",
            teamMembers: "Team Members",
            projectPhases: "Project Phases",
            tasksByTeam: "Tasks by Team",
            tasksByStatus: "Tasks by Status",
            statusLabels: ['Done', 'In Progress', 'To Do'],
            teamLabels: ['Backend', 'Frontend', 'Bot', 'Design'],
            taskCount: "Number of Tasks"
        },
        joinPage: {
            formTitle: "Membership Request Form",
            fullName: "Full Name",
            contactInfo: "Contact Info (Email/Telegram)",
            mainSkills: "Main Skills",
            skillsPlaceholder: "e.g., React, Figma, Node.js",
            yourMessage: "Your Message",
            submitRequest: "Submit Request",
            pendingRequests: "Pending Requests",
            noRequests: "No pending requests to review.",
            requestSuccess: "Your request has been submitted successfully!",
            memberInfo: "As a team member, you can use this form to send a membership request for friends you know who are interested in collaborating."
        },
        docsPage: {
            addNewSection: "Write Documentation",
            archTitle: "Overall Architecture",
            entitiesTitle: "Core Entities",
            userStoryTitle: "Sample User Story (Sarah)",
            editContent: "Edit Content",
            saveContent: "Save Changes"
        },
        addTaskModal: {
            title: "Add New Task",
            taskTitle: "Task Title",
            description: "Description",
            assignee: "Assignee",
            team: "Team",
            save: "Save"
        },
        editTaskModal: {title: "Edit Task", saveChanges: "Save Changes"},

        dynamicSection: {
            editSection: "Edit Section",
            deleteSection: "Delete Section",
            drag: "Drag to Reorder",
            deleteConfirm: "Are you sure you want to delete this section?",
            addFile: "Add File",
            uploadFile: "Click to upload or drag & drop",
            save: "Save",
            sectionTitle: "Section Title",
            sectionContent: "Section Content",
            deleteFileConfirm: "Are you sure you want to delete this file?",
        },

        addPhaseModal: {
            title: "Define New Phase",
            taskTitle: "Phase Title",
            description: "Description",
            assignee: "Assignee",
            team: "Team",
            save: "Save"
        },

        editProjectModal: {title: "Edit Project", saveChanges: "Save Changes"},
        addProjectModal: {
            publish: 'Publish Project',
            active: 'Active',
            title: "Start New Project",
            start: "Start",
            description: 'English Description',
            name: 'English Name'
        },

        approveRequestModal: {
            teamName: 'Each Team Name in seperated line, Options: (lead, backend, frontend, design, bot).',
            responsibilitiesPlaceholder: "Each Responsibility in seperated line",
            title: "Approve Request & Create User",
            memberName: "Member Name:",
            username: "Username (English)",
            password: "Password",
            generatePass: "Generate Random Pass",
            roles: "Roles (English)",
            responsibilities: "Initial Responsibilities (English)",
            confirm: "Confirm & Create User",
            newMember: "New Member",
            credentialsTitle: "New User Credentials Created",
            credentialsMsg: "Deliver this information to the new member. This window will not be shown again after closing.",
            close: "Close"
        },
        projectsPage: {
            unset: 'Unset',
            edit: 'Edit',
            currentProject: 'Current project',
            addNewProject: 'Add New Project',
            addNewProjectDescription: 'Share your idea.',
            yourProjects: 'Your Projects'
        },

        communicationPage: {
            title: "Communication & Announcements",
            composerTitle: "New Message",
            to: "To:",
            recipientPlaceholder: "Select a recipient",
            broadcast: "Broadcast to all team members",
            messagePlaceholder: "Write your message here...",
            attachFile: "Attach File",
            send: "Send",
            sentBy: "Sent by:",
            toYouPrivate: "(Private to you)",
            toRecipientPrivate: "Private message to:",
            broadcastMessage: "Broadcast Message",
            noMessagesTitle: "Message Box is Empty",
            noMessagesDesc: "There are no messages to display yet. Be the first one to send a message!",
            fileAttached: "File attached",

            conversations: "Conversations",
            selectConversation: "Select a conversation to begin",
            loadNewMessages: "Load New Messages",
            startAConversation: "Select a conversation from the list to display messages.",

            newChat: "New Chat",
            startChatWith: "Start Chat With",
        },

        eventingPage: {
            title: "Events & Routines",
            calendar: "Calendar",
            routines: "Routines",
            spaces: "Spaces",
            addEvent: "New Event",
            addRoutine: "New Routine",
            addSpace: "New Space",
            editEvent: "Edit Event",
            editRoutine: "Edit Routine",
            editSpace: "Edit Space",
            eventTitle: "Event Title",
            eventDate: "Date",
            eventTime: "Time",
            selectSpace: "Select Space",
            noSpace: "No space selected",
            description: "Description",
            inviteMembers: "Invite Members",
            attendees: "Attendees",
            files: "Files",
            routineTitle: "Routine Title",
            recurrence: "Recurrence Rule",
            daily: "Daily",
            weekly: "Weekly",
            days: "Days",
            spaceName: "Space Name",
            spaceType: "Space Type",
            virtual: "Virtual (Link)",
            physical: "Physical (Address)",
            spaceLocation: "Link or Address",
            going: "Going",
            notGoing: "Not Going",
            pending: "Pending",
            attended: "Attended",
            absent: "Absent",
            confirmAttendance: "Confirm Attendance",
            dayNames: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
            monthNames: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
            save: "Save",
        }
    }
};

const t = (key, dynamicData = null) => {
    const data = dynamicData || appData?.content;
    if (data) {
        const langData = data[currentLang] || {};
        if (Object.prototype.hasOwnProperty.call(langData, key)) {
            let value = langData[key];
            try {
                const parsed = JSON.parse(value);
                return Array.isArray(parsed) ? parsed : value;
            } catch (e) {
                return value;
            }
        }
    }
    const keys = key.split('.');
    let result = staticTranslations[currentLang];
    for (const k of keys) {
        if (result === undefined) return key;
        result = result[k];
    }
    return result === undefined ? key : result;
}
