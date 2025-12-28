// --- I18N (STATIC UI LABELS ONLY) ---
const staticTranslations = {
    fa: {
        loadingText: "در حال بارگذاری اطلاعات...",
        loginButton: "ورود به پلتفرم", usernamePlaceholder: "نام کاربری (demo)", passwordPlaceholder: "رمز عبور (1234)",
        logoutButton: "خروج", switchToLang: "English", themeLight: "روشن", themeDark: "تیره",
        sidebar: { proposal: "پروپوزال محصول", team: "تیم پروژه", timeline: "تایم‌لاین", board: "بورد تسک‌ها", analysis: "تحلیل", join: "عضویت", docs: "مستندات" },
        proposalPage: { teamIntroTitle: "آشنایی با تیم پروژه", joinSectionTitle: "علاقه‌مند به همکاری هستید؟", joinSectionDesc: "ما همیشه به دنبال افراد بااستعداد برای پیوستن به تیم هم‌قدم هستیم. اگر چشم‌انداز ما برای شما جذاب است، درخواست خود را ارسال کنید.", joinButton: "به تیم ما بپیوندید", editContent: "ویرایش محتوا", saveContent: "ذخیره تغییرات" },
        teamPage: { membersTitle: "اعضای کلیدی تیم", synergyMapTitle: "نقشه هماهنگی تیم", synergyLead: "رهبری", synergyBackend: "بک‌اند", synergyFrontend: "فرانت‌اند", synergyBot: "ربات", synergyDesign: "طراحی" },
        memberModal: { responsibilities: "حوزه مسئولیت‌ها:", confirmRole: "تایید عضویت و پذیرش مسئولیت‌ها", roleConfirmed: "عضویت تایید شده", uploadAvatar: "آپلود آواتار", avatarUpdated: "آواتار به‌روزرسانی شد.", avatarUploading: "در حال آپلود..." },
        timelinePage: { activePhase: "فاز فعال", activatePhase: "فعال‌سازی این فاز", mainGoal: "هدف اصلی", achievements: "دستاوردها", keyScenarios: "سناریوهای کلیدی", weeklySchedule: "زمان‌بندی هفتگی", week: "هفته" },
        boardPage: { activePhase: "فاز فعال:", newTask: "تسک جدید", todo: "برای انجام", doing: "در حال انجام", done: "انجام شده" },
        analysisPage: { overallStats: "آمار کلی", totalTasks: "کل تسک‌ها", teamMembers: "اعضای تیم", projectPhases: "فازهای پروژه", tasksByTeam: "تسک‌ها بر اساس تیم", tasksByStatus: "تسک‌ها بر اساس وضعیت", statusLabels: ['انجام شده', 'در حال انجام', 'برای انجام'], teamLabels: ['بک‌اند', 'فرانت‌اند', 'ربات', 'طراحی'], taskCount: "تعداد تسک‌ها" },
        joinPage: { formTitle: "فرم درخواست عضویت", fullName: "نام کامل", contactInfo: "اطلاعات تماس (ایمیل/تلگرام)", mainSkills: "مهارت‌های اصلی", skillsPlaceholder: "مثال: React, Figma, Node.js", yourMessage: "پیام شما", submitRequest: "ارسال درخواست", pendingRequests: "درخواست‌های در حال بررسی", noRequests: "درخواستی برای بررسی وجود ندارد.", requestSuccess: "درخواست شما با موفقیت ثبت شد!", memberInfo: "به عنوان عضو تیم، می‌توانید برای دوستانی که می‌شناسید و علاقه‌مند به همکاری هستند، از طریق این فرم درخواست عضویت ارسال کنید." },
        docsPage: { archTitle: "معماری کلی", entitiesTitle: "موجودیت‌های اصلی", userStoryTitle: "داستان کاربر نمونه (سارا)", editContent: "ویرایش محتوا", saveContent: "ذخیره تغییرات" },
        addTaskModal: { title: "افزودن تسک جدید", taskTitle: "عنوان تسک", description: "توضیحات", assignee: "مسئول", team: "تیم", save: "ذخیره" },
        editTaskModal: { title: "ویرایش تسک", saveChanges: "ذخیره تغییرات" },
        approveRequestModal: { title: "تایید درخواست و ایجاد کاربر", memberName: "نام عضو:", username: "نام کاربری (انگلیسی)", password: "رمز عبور", generatePass: "ایجاد رمز تصادفی", roles: "نقش‌ها", responsibilities: "مسئولیت‌های اولیه (فارسی)", confirm: "تایید و ساخت کاربر", newMember: "عضو جدید", credentialsTitle: "اطلاعات کاربر جدید ایجاد شد", credentialsMsg: "این اطلاعات را به عضو جدید تحویل دهید. این پنجره پس از بسته شدن دیگر نمایش داده نخواهد شد.", close: "بستن" },
    },
    en: {
        loadingText: "Loading seed...",
        loginButton: "Enter Platform", usernamePlaceholder: "Username (demo)", passwordPlaceholder: "Password (1234)",
        logoutButton: "Logout", switchToLang: "فارسی", themeLight: "Light", themeDark: "Dark",
        sidebar: { proposal: "Proposal Artifact", team: "Project Team", timeline: "Timeline", board: "Task Board", analysis: "Analysis", join: "Join", docs: "Docs" },
        proposalPage: { teamIntroTitle: "Meet the Project Team", joinSectionTitle: "Interested in Collaborating?", joinSectionDesc: "We are always looking for motivated individuals to join the Ham-Qadam team. If our vision resonates with you, submit your application.", joinButton: "Join Our Team", editContent: "Edit Content", saveContent: "Save Changes" },
        teamPage: { membersTitle: "Key Team Members", synergyMapTitle: "Team Synergy Map", synergyLead: "Leadership", synergyBackend: "Backend", synergyFrontend: "Frontend", synergyBot: "Bot", synergyDesign: "Design" },
        memberModal: { responsibilities: "Areas of Responsibility:", confirmRole: "Confirm Membership & Accept Responsibilities", roleConfirmed: "Membership Confirmed", uploadAvatar: "Upload Avatar", avatarUpdated: "Avatar updated successfully.", avatarUploading: "Uploading..." },
        timelinePage: { activePhase: "Active Phase", activatePhase: "Set as Active Phase", mainGoal: "Main Goal", achievements: "Achievements", keyScenarios: "Key Scenarios", weeklySchedule: "Weekly Schedule", week: "Week" },
        boardPage: { activePhase: "Active Phase:", newTask: "New Task", todo: "To Do", doing: "In Progress", done: "Done" },
        analysisPage: { overallStats: "Overall Stats", totalTasks: "Total Tasks", teamMembers: "Team Members", projectPhases: "Project Phases", tasksByTeam: "Tasks by Team", tasksByStatus: "Tasks by Status", statusLabels: ['Done', 'In Progress', 'To Do'], teamLabels: ['Backend', 'Frontend', 'Bot', 'Design'], taskCount: "Number of Tasks" },
        joinPage: { formTitle: "Membership Request Form", fullName: "Full Name", contactInfo: "Contact Info (Email/Telegram)", mainSkills: "Main Skills", skillsPlaceholder: "e.g., React, Figma, Node.js", yourMessage: "Your Message", submitRequest: "Submit Request", pendingRequests: "Pending Requests", noRequests: "No pending requests to review.", requestSuccess: "Your request has been submitted successfully!", memberInfo: "As a team member, you can use this form to send a membership request for friends you know who are interested in collaborating." },
        docsPage: { archTitle: "Overall Architecture", entitiesTitle: "Core Entities", userStoryTitle: "Sample User Story (Sarah)", editContent: "Edit Content", saveContent: "Save Changes" },
        addTaskModal: { title: "Add New Task", taskTitle: "Task Title", description: "Description", assignee: "Assignee", team: "Team", save: "Save" },
        editTaskModal: { title: "Edit Task", saveChanges: "Save Changes" },
        approveRequestModal: { title: "Approve Request & Create User", memberName: "Member Name:", username: "Username (English)", password: "Password", generatePass: "Generate Random Pass", roles: "Roles", responsibilities: "Initial Responsibilities (English)", confirm: "Confirm & Create User", newMember: "New Member", credentialsTitle: "New User Credentials Created", credentialsMsg: "Deliver this information to the new member. This window will not be shown again after closing.", close: "Close" },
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
