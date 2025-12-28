const hamqadam = {
    project_id: 'hamqadam',
    name: {fa: "هم‌قدم", en: "Ham-Qadam"},
    logo: 'https://placehold.co/100x100/72f/fff?text=H',
    theme: "theme-midnight-slate",
    description: {
        fa: "پلتفرم مدیریت و توسعه پروژه شما",
        en: "Your Project Management & Development Platform"
    },
    team: [
        {
            id: "m1",
            project_id: 'hamqadam',
            user_id: 'mahdi',
            confirmed: true,
            roles: [{title: "رهبر تیم", tag: "lead"}, {title: "توسعه‌دهنده بک‌اند", tag: "backend"}],
            responsibilities: {
                fa: ["معماری و توسعه زیرساخت بک‌اند", "مدیریت کلی تیم و پروژه", "نظارت بر تحویل فازها"],
                en: ["Backend infrastructure architecture & development", "Overall project & team management", "Overseeing phase delivery"]
            }
        },
        {
            id: "m2",
            project_id: 'hamqadam',
            user_id: null,
            confirmed: true,
            roles: [{title: "توسعه‌دهنده بک‌اند", tag: "backend"}],
            responsibilities: {
                fa: ["توسعه APIهای اصلی سیستم", "مدیریت دیتابیس"],
                en: ["Developing core system APIs", "Database management"]
            }
        },
        {
            id: "m3",
            project_id: 'hamqadam',
            user_id: null,
            confirmed: true,
            roles: [{title: "توسعه‌دهنده فرانت‌اند", tag: "frontend"}],
            responsibilities: {
                fa: ["پیاده‌سازی رابط کاربری وب", "اطمینان از تجربه کاربری مناسب"],
                en: ["Implementing the web user interface", "Ensuring a good user experience"]
            }
        },
        {
            id: "m4",
            project_id: 'hamqadam',
            user_id: null,
            confirmed: false,
            roles: [{title: "طراح UI/UX", tag: "design"}],
            responsibilities: {
                fa: ["طراحی وایرفریم‌ها و ماکاپ‌ها", "ایجاد راهنمای استایل بصری"],
                en: ["Designing wireframes and mockups", "Creating the visual style guide"]
            }
        },
        {
            id: "m5",
            project_id: 'hamqadam',
            user_id: null,
            confirmed: true,
            roles: [{title: "توسعه‌دهنده ربات", tag: "bot"}],
            responsibilities: {
                fa: ["توسعه و نگهداری ربات تلگرام", "اتصال ربات به APIهای بک‌اند"],
                en: ["Developing and maintaining the Telegram bot", "Connecting the bot to backend APIs"]
            }
        }
    ],
    phases: [
        {
            id: "p1",
            title_fa: "فاز ۱: محصول اولیه (MVP)",
            project_id: 'hamqadam',
            title_en: "Phase 1: Minimum Viable Product (MVP)",
            goal_fa: "ایجاد یک هسته پایدار با قابلیت‌های اصلی مانند مدیریت تسک، تیم و احراز هویت.",
            goal_en: "Create a stable core with essential features like task management, team, and authentication.",
            duration: 4,
            start_date: "2025-05-21",
            end_date: "2025-06-20",
            features: {
                fa: ["احراز هویت کامل کاربران", "ساختار اولیه تیم و نقش‌ها", "بورد تسک‌ها با قابلیت درگ-دراپ"],
                en: ["Full User Authentication", "Basic Team & Role Structure", "Task Board with Drag-n-Drop"]
            },
            scenarios: {
                fa: ["کاربر با اکانت دمو وارد می‌شود", "کاربر تسکی را از 'todo' به 'doing' منتقل می‌کند"],
                en: ["User logs in with demo account", "User moves a task from 'todo' to 'doing'"]
            },
            weeks: {
                fa: [
                    {num: 1, desc: "راه‌اندازی پروژه و زیرساخت"},
                    {num: 2, desc: "توسعه ماژول احراز هویت"},
                    {num: 3, desc: "پیاده‌سازی بورد تسک‌ها"},
                    {num: 4, desc: "تست و آماده‌سازی نسخه اولیه"}
                ],
                en: [
                    {num: 1, desc: "Project and infra setup"},
                    {num: 2, desc: "Auth module development"},
                    {num: 3, desc: "Task board implementation"},
                    {num: 4, desc: "Testing and MVP prep"}
                ]
            },
            tasks: [
                {
                    id: "t1",
                    title: "پیاده‌سازی API احراز هویت",
                    project_id: 'hamqadam',
                    assignee_id: "m2",
                    status: "done",
                    team: "backend",
                    phaseId: "p1",
                    description: "JWT based authentication",
                    creator_id: adminUserId
                },
                {
                    id: "t2",
                    title: "طراحی UI صفحه لاگین",
                    project_id: 'hamqadam',
                    assignee_id: "m4",
                    status: "done",
                    team: "design",
                    phaseId: "p1",
                    description: "Figma design for login page",
                    creator_id: adminUserId
                },
                {
                    id: "t3",
                    title: "پیاده‌سازی کامپوننت بورد",
                    project_id: 'hamqadam',
                    assignee_id: "m3",
                    status: "doing",
                    team: "frontend",
                    phaseId: "p1",
                    description: "Create Vue/React component for Kanban board",
                    creator_id: adminUserId
                },
                {
                    id: "t4",
                    title: "ایجاد End-point تسک‌ها",
                    project_id: 'hamqadam',
                    assignee_id: "m1",
                    status: "doing",
                    team: "backend",
                    phaseId: "p1",
                    description: "CRUD APIs for tasks",
                    creator_id: adminUserId
                },
                {
                    id: "t5",
                    title: "طراحی ساختار ربات تلگرام",
                    project_id: 'hamqadam',
                    assignee_id: "m5",
                    status: "todo",
                    team: "bot",
                    phaseId: "p1",
                    description: "Define bot commands and flow",
                    creator_id: adminUserId
                },
                {
                    id: "t6",
                    title: "نوشتن مستندات اولیه API",
                    project_id: 'hamqadam',
                    assignee_id: "m2",
                    status: "todo",
                    team: "backend",
                    phaseId: "p1",
                    description: "Use Swagger/Postman for docs",
                    creator_id: saraUserId
                }
            ]
        },
        {
            id: "p2",
            title_fa: "فاز ۲: قابلیت‌های همکاری",
            project_id: 'hamqadam',
            title_en: "Phase 2: Collaboration Features",
            goal_fa: "افزودن ابزارهای ارتباطی و همکاری بین اعضای تیم.",
            goal_en: "Add communication and collaboration tools for team members.",
            duration: 6,
            start_date: "2025-06-21",
            end_date: "2025-08-01",
            features: {
                fa: ["سیستم کامنت‌گذاری روی تسک‌ها", "بخش مستندات پروژه"],
                en: ["Commenting system on tasks", "Project documentation section"]
            },
            scenarios: {
                fa: ["کاربر روی یک تسک کامنت می‌گذارد", "ادمین مستندات پروژه را ویرایش می‌کند"],
                en: ["User comments on a task", "Admin edits project documentation"]
            },
            weeks: {
                fa: [{num: 1, desc: "طراحی مدل داده کامنت"}, {num: 2, desc: "توسعه API کامنت"}, {
                    num: 3,
                    desc: "پیاده‌سازی UI کامنت"
                }, {num: 4, desc: "شروع بخش مستندات"}, {num: 5, desc: "توسعه ویرایشگر متن"}, {
                    num: 6,
                    desc: "تست نهایی فاز ۲"
                }],
                en: [{num: 1, desc: "Comment seed model design"}, {num: 2, desc: "Comment API dev"}, {
                    num: 3,
                    desc: "Comment UI implementation"
                }, {num: 4, desc: "Docs section kickoff"}, {num: 5, desc: "Text editor development"}, {
                    num: 6,
                    desc: "Phase 2 final testing"
                }]
            },
            tasks: [
                {
                    id: "t1",
                    title: "پیاده‌سازی API احراز هویت",
                    project_id: 'hamqadam',
                    assignee_id: "m2",
                    status: "done",
                    team: "backend",
                    phaseId: "p1",
                    description: "JWT based authentication",
                    creator_id: adminUserId
                },
                {
                    id: "t2",
                    title: "طراحی UI صفحه لاگین",
                    project_id: 'hamqadam',
                    assignee_id: "m4",
                    status: "done",
                    team: "design",
                    phaseId: "p1",
                    description: "Figma design for login page",
                    creator_id: adminUserId
                },
                {
                    id: "t3",
                    title: "پیاده‌سازی کامپوننت بورد",
                    project_id: 'hamqadam',
                    assignee_id: "m3",
                    status: "doing",
                    team: "frontend",
                    phaseId: "p1",
                    description: "Create Vue/React component for Kanban board",
                    creator_id: adminUserId
                },
                {
                    id: "t4",
                    title: "ایجاد End-point تسک‌ها",
                    project_id: 'hamqadam',
                    assignee_id: "m1",
                    status: "doing",
                    team: "backend",
                    phaseId: "p1",
                    description: "CRUD APIs for tasks",
                    creator_id: adminUserId
                },
                {
                    id: "t5",
                    title: "طراحی ساختار ربات تلگرام",
                    project_id: 'hamqadam',
                    assignee_id: "m5",
                    status: "todo",
                    team: "bot",
                    phaseId: "p1",
                    description: "Define bot commands and flow",
                    creator_id: adminUserId
                },
                {
                    id: "t6",
                    title: "نوشتن مستندات اولیه API",
                    project_id: 'hamqadam',
                    assignee_id: "m2",
                    status: "todo",
                    team: "backend",
                    phaseId: "p1",
                    description: "Use Swagger/Postman for docs",
                    creator_id: saraUserId
                }
            ]
        },
        {
            id: "p3",
            title_fa: "فاز ۲: قابلیت‌های همکاری",
            project_id: 'hamqadam',
            title_en: "Phase 2: Collaboration Features",
            goal_fa: "افزودن ابزارهای ارتباطی و همکاری بین اعضای تیم.",
            goal_en: "Add communication and collaboration tools for team members.",
            duration: 6,
            start_date: "2025-06-21",
            end_date: "2025-08-01",
            features: {
                fa: ["سیستم کامنت‌گذاری روی تسک‌ها", "بخش مستندات پروژه"],
                en: ["Commenting system on tasks", "Project documentation section"]
            },
            scenarios: {
                fa: ["کاربر روی یک تسک کامنت می‌گذارد", "ادمین مستندات پروژه را ویرایش می‌کند"],
                en: ["User comments on a task", "Admin edits project documentation"]
            },
            weeks: {
                fa: [{num: 1, desc: "طراحی مدل داده کامنت"}, {num: 2, desc: "توسعه API کامنت"}, {
                    num: 3,
                    desc: "پیاده‌سازی UI کامنت"
                }, {num: 4, desc: "شروع بخش مستندات"}, {num: 5, desc: "توسعه ویرایشگر متن"}, {
                    num: 6,
                    desc: "تست نهایی فاز ۲"
                }],
                en: [{num: 1, desc: "Comment seed model design"}, {num: 2, desc: "Comment API dev"}, {
                    num: 3,
                    desc: "Comment UI implementation"
                }, {num: 4, desc: "Docs section kickoff"}, {num: 5, desc: "Text editor development"}, {
                    num: 6,
                    desc: "Phase 2 final testing"
                }]
            },
            tasks: [
                {
                    id: "t1",
                    title: "پیاده‌سازی API احراز هویت",
                    project_id: 'hamqadam',
                    assignee_id: "m2",
                    status: "done",
                    team: "backend",
                    phaseId: "p1",
                    description: "JWT based authentication",
                    creator_id: adminUserId
                },
                {
                    id: "t2",
                    title: "طراحی UI صفحه لاگین",
                    project_id: 'hamqadam',
                    assignee_id: "m4",
                    status: "done",
                    team: "design",
                    phaseId: "p1",
                    description: "Figma design for login page",
                    creator_id: adminUserId
                },
                {
                    id: "t3",
                    title: "پیاده‌سازی کامپوننت بورد",
                    project_id: 'hamqadam',
                    assignee_id: "m3",
                    status: "doing",
                    team: "frontend",
                    phaseId: "p1",
                    description: "Create Vue/React component for Kanban board",
                    creator_id: adminUserId
                },
                {
                    id: "t4",
                    title: "ایجاد End-point تسک‌ها",
                    project_id: 'hamqadam',
                    assignee_id: "m1",
                    status: "doing",
                    team: "backend",
                    phaseId: "p1",
                    description: "CRUD APIs for tasks",
                    creator_id: adminUserId
                },
                {
                    id: "t5",
                    title: "طراحی ساختار ربات تلگرام",
                    project_id: 'hamqadam',
                    assignee_id: "m5",
                    status: "todo",
                    team: "bot",
                    phaseId: "p1",
                    description: "Define bot commands and flow",
                    creator_id: adminUserId
                },
                {
                    id: "t6",
                    title: "نوشتن مستندات اولیه API",
                    project_id: 'hamqadam',
                    assignee_id: "m2",
                    status: "todo",
                    team: "backend",
                    phaseId: "p1",
                    description: "Use Swagger/Postman for docs",
                    creator_id: saraUserId
                }
            ]
        },
    ],
    proposal: {
        proposal_vision_title: {fa: "چشم‌انداز (Vision)", en: "Vision"},
        proposal_vision_text: {
            fa: "هم‌قدم، بستری برای پرورش همکاری، تسهیل شکل‌گیری و پیشرفت کار تیمی، و فراهم آوردن محیطی برای ارائه، کشف و توسعه ایده‌ها، پروژه‌ها و محصولات است.",
            en: "Ham-Qadam is a platform for fostering collaboration, facilitating team formation and progress, and providing an environment for presenting, discovering, and developing ideas, projects, and products."
        },
        proposal_mission_title: {fa: "ماموریت (Mission)", en: "Mission"},
        proposal_mission_text: {
            fa: "هدف اصلی، ساخت یک پلتفرم آنلاین است که در آن افراد بتوانند تیم تشکیل دهند، پروژه‌ها را آغاز و مدیریت کنند، دانش خود را به اشتراک بگذارند و مسیر یادگیری و حرفه‌ای خود را پیش ببرند.",
            en: "The main goal is to build an online platform where individuals can form teams, initiate and manage projects, share their knowledge, and advance their learning and professional careers."
        },
        proposal_goals_title: {fa: "اهداف (Goals)", en: "Goals"},
        proposal_goals_text: {
            fa: "هدف اصلی، ساخت یک پلتفرم آنلاین است که در آن افراد بتوانند تیم تشکیل دهند، پروژه‌ها را آغاز و مدیریت کنند، دانش خود را به اشتراک بگذارند و مسیر یادگیری و حرفه‌ای خود را پیش ببرند.",
            en: "The main goal is to build an online platform where individuals can form teams, initiate and manage projects, share their knowledge, and advance their learning and professional careers."
        },
        proposal_features_title: {fa: "ویژگی‌ها (Features)", en: "Features"},
        proposal_features_text: {
            fa: "هدف اصلی، ساخت یک پلتفرم آنلاین است که در آن افراد بتوانند تیم تشکیل دهند، پروژه‌ها را آغاز و مدیریت کنند، دانش خود را به اشتراک بگذارند و مسیر یادگیری و حرفه‌ای خود را پیش ببرند.",
            en: "The main goal is to build an online platform where individuals can form teams, initiate and manage projects, share their knowledge, and advance their learning and professional careers."
        },
    },
    document: {
        docs_user_story_list: {
            fa: `<ol><li>سارا (توسعه‌دهنده فرانت‌اند) از طریق صفحه ورود وارد پلتفرم می‌شود.</li><li>او ابتدا از بخش «پروپوزال محصول» دیدن می‌کند تا با اهداف کلی پروژه آشنا شود.</li><li>سپس به بخش «تیم» رفته، با اعضا و نقش‌هایشان آشنا می‌شود.</li><li>او در «تایم‌لاین» نگاهی به نقشه راه کلی و جزئیات فاز فعال می‌اندازد.</li><li>در نهایت وارد «بورد تسک‌ها» شده و تسک مربوط به طراحی صفحه اصلی را از ستون 'برای انجام' به ستون 'در حال انجام' منتقل می‌کند.</li></ol>`,
            en: `<ol><li>Sarah (a frontend developer) logs into the platform via the login page.</li><li>She first visits the 'Product Proposal' section to understand the project's overall goals.</li><li>Next, she goes to the 'Team' section to get acquainted with members and their roles.</li><li>In the 'Timeline', she reviews the overall roadmap and the details of the active phase.</li><li>Finally, she enters the 'Task Board' and moves the task related to designing the homepage from the 'To Do' column to the 'In Progress' column.</li></ol>`
        },
        docs_arch_p1: {
            fa: "<p>سیستم هم‌قدم از یک معماری سه لایه سرویس‌گرا بهره می‌برد. تمام منطق‌ها در <strong>هسته مرکزی (Backend)</strong> متمرکز شده و کلاینت‌ها (<strong>وب</strong> و <strong>ربات</strong>) صرفاً مصرف‌کننده و ارائه‌دهنده این منطق‌ها هستند. این معماری انعطاف‌پذیری و توسعه‌پذیری بالایی را فراهم می‌کند.</p>",
            en: "<p>The Ham-Qadam system utilizes a three-tier service-oriented architecture. All logic is centralized in the <strong>Core Backend</strong>, and clients (<strong>Web</strong> and <strong>Bot</strong>) are merely consumers and presenters of this logic. This architecture provides high flexibility and scalability.</p>"
        },
        docs_subsystems: {
            fa: `<ol><li>سارا (توسعه‌دهنده فرانت‌اند) از طریق صفحه ورود وارد پلتفرم می‌شود.</li><li>او ابتدا از بخش «پروپوزال محصول» دیدن می‌کند تا با اهداف کلی پروژه آشنا شود.</li><li>سپس به بخش «تیم» رفته، با اعضا و نقش‌هایشان آشنا می‌شود.</li><li>او در «تایم‌لاین» نگاهی به نقشه راه کلی و جزئیات فاز فعال می‌اندازد.</li><li>در نهایت وارد «بورد تسک‌ها» شده و تسک مربوط به طراحی صفحه اصلی را از ستون 'برای انجام' به ستون 'در حال انجام' منتقل می‌کند.</li></ol>`,
            en: `<ol><li>Sarah (a frontend developer) logs into the platform via the login page.</li><li>She first visits the 'Product Proposal' section to understand the project's overall goals.</li><li>Next, she goes to the 'Team' section to get acquainted with members and their roles.</li><li>In the 'Timeline', she reviews the overall roadmap and the details of the active phase.</li><li>Finally, she enters the 'Task Board' and moves the task related to designing the homepage from the 'To Do' column to the 'In Progress' column.</li></ol>`
        },
        docs_entities: {
            fa: `<ul><li><strong>User:</strong> کاربر سیستم که می‌تواند عضو تیم‌ها باشد، تسک دریافت کند و در بحث‌ها شرکت نماید.</li><li><strong>Team:</strong> گروهی از کاربران که برای یک هدف مشترک کار می‌کنند و دارای نقش‌های مختلف هستند.</li><li><strong>Phase:</strong> یک فاز اصلی از پروژه با اهداف، دستاوردها و زمان‌بندی مشخص.</li><li><strong>Task:</strong> یک کار یا وظیفه مشخص در یک فاز که به فردی تخصیص داده شده و دارای وضعیت است.</li></ul>`,
            en: `<ul><li><strong>User:</strong> A system user who can be a member of teams, receive tasks, and participate in discussions.</li><li><strong>Team:</strong> A group of users working towards a common goal, holding different roles.</li><li><strong>Phase:</strong> A major phase of the project with specific goals, deliverables, and timelines.</li><li><strong>Task:</strong> A specific task or duty within a phase, assigned to an individual, and has a status.</li></ul>`
        },
        docs_api_list: {
            fa: `<ol><li>سارا (توسعه‌دهنده فرانت‌اند) از طریق صفحه ورود وارد پلتفرم می‌شود.</li><li>او ابتدا از بخش «پروپوزال محصول» دیدن می‌کند تا با اهداف کلی پروژه آشنا شود.</li><li>سپس به بخش «تیم» رفته، با اعضا و نقش‌هایشان آشنا می‌شود.</li><li>او در «تایم‌لاین» نگاهی به نقشه راه کلی و جزئیات فاز فعال می‌اندازد.</li><li>در نهایت وارد «بورد تسک‌ها» شده و تسک مربوط به طراحی صفحه اصلی را از ستون 'برای انجام' به ستون 'در حال انجام' منتقل می‌کند.</li></ol>`,
            en: `<ol><li>Sarah (a frontend developer) logs into the platform via the login page.</li><li>She first visits the 'Product Proposal' section to understand the project's overall goals.</li><li>Next, she goes to the 'Team' section to get acquainted with members and their roles.</li><li>In the 'Timeline', she reviews the overall roadmap and the details of the active phase.</li><li>Finally, she enters the 'Task Board' and moves the task related to designing the homepage from the 'To Do' column to the 'In Progress' column.</li></ol>`
        },
    },
    project_active: true
}
