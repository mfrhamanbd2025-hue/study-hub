import type { DayOfWeek, LanguageCode, TaskPriority } from '../types/models';

export interface Translations {
  appName: string;
  nav: {
    dashboard: string;
    tasks: string;
    routine: string;
    notes: string;
    profile: string;
    admin: string;
    signOut: string;
  };
  landing: {
    featuresNav: string;
    workflowNav: string;
    privacyNav: string;
    signInCta: string;
    signingIn: string;
    heroKicker: string;
    heroTitle: string;
    heroSubtitle: string;
    heroPrimaryCta: string;
    heroSecondaryCta: string;
    featureHeading: string;
    featureSubheading: string;
    features: {
      title: string;
      desc: string;
    }[];
    workspaceTitle: string;
    workspaceDesc: string;
    highlights: {
      value: string;
      label: string;
    }[];
    privacyTitle: string;
    privacyDesc: string;
    footerCopy: string;
    authErrorTitle: string;
    authPopupClosed: string;
  };
  dashboard: {
    morning: string;
    afternoon: string;
    evening: string;
    night: string;
    subtitle: string;
    todayProgress: string;
    tasksCompletedLabel: string;
    ofTasks: string;
    todaysClasses: string;
    pendingTasks: string;
    completedTasks: string;
    savedNotes: string;
    classesTodayHeading: string;
    pendingTasksHeading: string;
    announcementsHeading: string;
    viewAll: string;
    addTask: string;
    addClass: string;
    noClassesToday: string;
    noClassesTodayDesc: string;
    allCaughtUp: string;
    allCaughtUpDesc: string;
    quickAddNote: string;
    nextClass: string;
    completedAll: string;
  };
  admin: {
    title: string;
    subtitle: string;
    privacyNotice: string;
    totalUsers: string;
    activeRecently: string;
    publishedAnnouncements: string;
    usersHeading: string;
    searchUsersPlaceholder: string;
    colName: string;
    colEmail: string;
    colJoined: string;
    colLastActive: string;
    noUsers: string;
    noUsersMatch: string;
    announcementsHeading: string;
    newAnnouncement: string;
    editAnnouncement: string;
    deleteAnnouncement: string;
    deleteConfirmTitle: string;
    deleteConfirmDesc: string;
    fields: {
      title: string;
      titlePlaceholder: string;
      body: string;
      bodyPlaceholder: string;
      priority: string;
    };
    priorities: {
      normal: string;
      important: string;
      urgent: string;
    };
    emptyAnnouncementsTitle: string;
    emptyAnnouncementsDesc: string;
    createdToast: string;
    updatedToast: string;
    deletedToast: string;
    publish: string;
    never: string;
    accessDeniedTitle: string;
    accessDeniedDesc: string;
  };
  tasks: {
    title: string;
    subtitle: string;
    addTask: string;
    editTask: string;
    deleteTask: string;
    deleteConfirmTitle: string;
    deleteConfirmDesc: string;
    searchPlaceholder: string;
    filters: {
      all: string;
      pending: string;
      completed: string;
      high: string;
    };
    fields: {
      title: string;
      titlePlaceholder: string;
      course: string;
      coursePlaceholder: string;
      deadline: string;
      priority: string;
      description: string;
      descriptionPlaceholder: string;
    };
    emptyTitle: string;
    emptyDesc: string;
    emptyFilterTitle: string;
    emptyFilterDesc: string;
    overdue: string;
    dueToday: string;
    dueTomorrow: string;
    noDeadline: string;
    completedToast: string;
    reopenedToast: string;
    createdToast: string;
    updatedToast: string;
    deletedToast: string;
    priorities: Record<TaskPriority, string>;
  };
  routine: {
    title: string;
    subtitle: string;
    addClass: string;
    editClass: string;
    deleteClass: string;
    deleteConfirmTitle: string;
    deleteConfirmDesc: string;
    fields: {
      courseCode: string;
      courseCodePlaceholder: string;
      courseTitle: string;
      courseTitlePlaceholder: string;
      instructor: string;
      instructorPlaceholder: string;
      room: string;
      roomPlaceholder: string;
      day: string;
      startTime: string;
      endTime: string;
      accent: string;
    };
    classesOnDay: string;
    classOnDay: string;
    noClassesDay: string;
    noClassesDayDesc: string;
    invalidTimeRange: string;
    createdToast: string;
    updatedToast: string;
    deletedToast: string;
    days: Record<DayOfWeek, string>;
    daysShort: Record<DayOfWeek, string>;
    todayBadge: string;
  };
  notes: {
    title: string;
    subtitle: string;
    addNote: string;
    editNote: string;
    deleteNote: string;
    deleteConfirmTitle: string;
    deleteConfirmDesc: string;
    searchPlaceholder: string;
    allSubjects: string;
    pinnedSection: string;
    otherSection: string;
    pin: string;
    unpin: string;
    fields: {
      title: string;
      titlePlaceholder: string;
      subject: string;
      subjectPlaceholder: string;
      content: string;
      contentPlaceholder: string;
    };
    emptyTitle: string;
    emptyDesc: string;
    noMatchTitle: string;
    noMatchDesc: string;
    createdToast: string;
    updatedToast: string;
    deletedToast: string;
    pinnedToast: string;
    unpinnedToast: string;
    updatedLabel: string;
  };
  profile: {
    title: string;
    subtitle: string;
    academicInfo: string;
    displayName: string;
    email: string;
    university: string;
    universityPlaceholder: string;
    department: string;
    departmentPlaceholder: string;
    semester: string;
    semesterPlaceholder: string;
    saveProfile: string;
    saving: string;
    savedToast: string;
    preferences: string;
    appearance: string;
    appearanceDesc: string;
    lightMode: string;
    darkMode: string;
    language: string;
    languageDesc: string;
    english: string;
    bangla: string;
    account: string;
    accountNote: string;
    signOut: string;
    signOutDesc: string;
  };
  common: {
    save: string;
    create: string;
    cancel: string;
    delete: string;
    edit: string;
    close: string;
    retry: string;
    loading: string;
    errorTitle: string;
    errorGeneric: string;
    validationRequired: string;
    optional: string;
    clearSearch: string;
    seedStarter: string;
    seededToast: string;
  };
  errorBoundary: {
    title: string;
    description: string;
    reload: string;
  };
}

export const TRANSLATIONS: Record<LanguageCode, Translations> = {
  en: {
    appName: 'Study Hub',
    nav: {
      dashboard: 'Dashboard',
      tasks: 'Tasks',
      routine: 'Routine',
      notes: 'Notes',
      profile: 'Profile',
      admin: 'Admin',
      signOut: 'Sign out',
    },
    landing: {
      featuresNav: 'Features',
      workflowNav: 'Workflow',
      privacyNav: 'Privacy',
      signInCta: 'Sign in with Google',
      signingIn: 'Connecting...',
      heroKicker: 'Academic workspace for university students',
      heroTitle: 'Every lecture, deadline, and note in calm order.',
      heroSubtitle:
        'Plan your weekly routine, finish assignments ahead of time, and keep searchable lecture notes synced instantly across your phone and laptop.',
      heroPrimaryCta: 'Continue with Google',
      heroSecondaryCta: 'See how it works',
      featureHeading: 'Built for the real rhythm of a semester.',
      featureSubheading:
        'Everything stays fast, private, and uncluttered—whether you are checking your next room between classes or revising for finals.',
      features: [
        {
          title: 'Focused Task Tracking',
          desc: 'Set deadlines, course labels, and priorities. Filter pending work in one tap and feel each completed checkmark settle smoothly.',
        },
        {
          title: 'Weekly Class Routine',
          desc: 'Switch effortlessly between days from Saturday to Friday with room numbers, instructor details, and exact start and end times.',
        },
        {
          title: 'Searchable Study Notes',
          desc: 'Capture clean lecture notes, pin essential exam sheets to the top, and filter instantly by course or keyword.',
        },
      ],
      workspaceTitle: 'Private by default, synced in real time.',
      workspaceDesc:
        'Your tasks, class schedule, and lecture notes are stored exclusively under your personal account path with strict owner-only database rules.',
      highlights: [
        { value: 'Real-time', label: 'Instant cloud sync' },
        { value: 'EN / বাংলা', label: 'Bilingual interface' },
        { value: 'Light & Dark', label: 'Adaptive workspace themes' },
      ],
      privacyTitle: 'Your academic life belongs only to you.',
      privacyDesc:
        'Sign in securely with Google. No third-party tracking, no shared feeds, and zero secret keys required in the browser.',
      footerCopy: 'Study Hub — Crafted for focused university study.',
      authErrorTitle: 'Sign-in could not be completed',
      authPopupClosed: 'The sign-in window was closed before completing. Please try again.',
    },
    dashboard: {
      morning: 'Good morning',
      afternoon: 'Good afternoon',
      evening: 'Good evening',
      night: 'Good evening',
      subtitle: 'Here is your academic focus for today.',
      todayProgress: 'Task progress',
      tasksCompletedLabel: 'completed',
      ofTasks: 'of',
      todaysClasses: "Today's classes",
      pendingTasks: 'Pending tasks',
      completedTasks: 'Completed',
      savedNotes: 'Saved notes',
      classesTodayHeading: "Today's schedule",
      pendingTasksHeading: 'Up next',
      announcementsHeading: 'Announcements',
      viewAll: 'View all',
      addTask: 'Add task',
      addClass: 'Add class',
      noClassesToday: 'No classes scheduled today',
      noClassesTodayDesc: 'Use this open time to catch up on reading or add classes to your routine.',
      allCaughtUp: 'All tasks are complete',
      allCaughtUpDesc: 'Nothing pending right now. Add an upcoming assignment when you are ready.',
      quickAddNote: 'New note',
      nextClass: 'Next',
      completedAll: 'All scheduled tasks done',
    },
    admin: {
      title: 'Admin panel',
      subtitle: 'Monitor registered students and publish dashboard announcements.',
      privacyNotice: 'Private student notes, tasks, and routines are strictly inaccessible to admins by database security rules.',
      totalUsers: 'Total users',
      activeRecently: 'Active (7 days)',
      publishedAnnouncements: 'Announcements',
      usersHeading: 'Registered users',
      searchUsersPlaceholder: 'Search by name or email...',
      colName: 'Name',
      colEmail: 'Email',
      colJoined: 'Joined',
      colLastActive: 'Last active',
      noUsers: 'No users registered yet.',
      noUsersMatch: 'No users match your search.',
      announcementsHeading: 'Manage announcements',
      newAnnouncement: 'New announcement',
      editAnnouncement: 'Edit announcement',
      deleteAnnouncement: 'Delete announcement',
      deleteConfirmTitle: 'Delete this announcement?',
      deleteConfirmDesc: 'It will be removed immediately from every user dashboard.',
      fields: {
        title: 'Headline',
        titlePlaceholder: 'e.g. Midterm routine updated for Spring 2027',
        body: 'Message',
        bodyPlaceholder: 'Write a concise update visible to all signed-in students...',
        priority: 'Importance',
      },
      priorities: {
        normal: 'Normal',
        important: 'Important',
        urgent: 'Urgent',
      },
      emptyAnnouncementsTitle: 'No announcements published',
      emptyAnnouncementsDesc: 'Publish an update and it will appear instantly on every student dashboard.',
      createdToast: 'Announcement published',
      updatedToast: 'Announcement updated',
      deletedToast: 'Announcement deleted',
      publish: 'Publish',
      never: 'Not recorded',
      accessDeniedTitle: 'Admin access required',
      accessDeniedDesc: 'This area is restricted to the verified administrator account.',
    },
    tasks: {
      title: 'Tasks',
      subtitle: 'Track assignments, lab reports, and exam prep with clear deadlines.',
      addTask: 'New task',
      editTask: 'Edit task',
      deleteTask: 'Delete task',
      deleteConfirmTitle: 'Delete this task?',
      deleteConfirmDesc: 'This action removes the task permanently from your planner.',
      searchPlaceholder: 'Search tasks or courses...',
      filters: {
        all: 'All',
        pending: 'Pending',
        completed: 'Completed',
        high: 'High priority',
      },
      fields: {
        title: 'Task title',
        titlePlaceholder: 'e.g. Submit Calculus problem set 4',
        course: 'Course',
        coursePlaceholder: 'e.g. MATH 201',
        deadline: 'Deadline',
        priority: 'Priority',
        description: 'Details',
        descriptionPlaceholder: 'Pages, submission link notes, or study checklist...',
      },
      emptyTitle: 'No tasks yet',
      emptyDesc: 'Add your first assignment or study goal to start tracking progress.',
      emptyFilterTitle: 'No matching tasks',
      emptyFilterDesc: 'Try switching filter tabs or clearing your search query.',
      overdue: 'Overdue',
      dueToday: 'Due today',
      dueTomorrow: 'Tomorrow',
      noDeadline: 'No deadline',
      completedToast: 'Task completed',
      reopenedToast: 'Task moved back to pending',
      createdToast: 'Task added',
      updatedToast: 'Task updated',
      deletedToast: 'Task deleted',
      priorities: {
        high: 'High',
        medium: 'Medium',
        low: 'Low',
      },
    },
    routine: {
      title: 'Weekly routine',
      subtitle: 'Organize classes by day with rooms, instructors, and exact timings.',
      addClass: 'Add class',
      editClass: 'Edit class',
      deleteClass: 'Delete class',
      deleteConfirmTitle: 'Remove this class?',
      deleteConfirmDesc: 'This session will be deleted from your weekly schedule.',
      fields: {
        courseCode: 'Course code',
        courseCodePlaceholder: 'e.g. CSE 203',
        courseTitle: 'Course title',
        courseTitlePlaceholder: 'e.g. Data Structures',
        instructor: 'Instructor',
        instructorPlaceholder: 'e.g. Dr. Rahman',
        room: 'Room / Building',
        roomPlaceholder: 'e.g. Room 402, Academic B',
        day: 'Day',
        startTime: 'Start time',
        endTime: 'End time',
        accent: 'Accent color',
      },
      classesOnDay: 'classes',
      classOnDay: 'class',
      noClassesDay: 'No classes on this day',
      noClassesDayDesc: 'Add a class session to build your weekly timetable.',
      invalidTimeRange: 'End time must be after start time.',
      createdToast: 'Class added to routine',
      updatedToast: 'Class updated',
      deletedToast: 'Class removed',
      days: {
        saturday: 'Saturday',
        sunday: 'Sunday',
        monday: 'Monday',
        tuesday: 'Tuesday',
        wednesday: 'Wednesday',
        thursday: 'Thursday',
        friday: 'Friday',
      },
      daysShort: {
        saturday: 'Sat',
        sunday: 'Sun',
        monday: 'Mon',
        tuesday: 'Tue',
        wednesday: 'Wed',
        thursday: 'Thu',
        friday: 'Fri',
      },
      todayBadge: 'Today',
    },
    notes: {
      title: 'Notes',
      subtitle: 'Save lecture takeaways, formulas, and revision sheets in one searchable place.',
      addNote: 'New note',
      editNote: 'Edit note',
      deleteNote: 'Delete note',
      deleteConfirmTitle: 'Delete this note?',
      deleteConfirmDesc: 'This note will be permanently deleted from your account.',
      searchPlaceholder: 'Search notes by title, subject, or content...',
      allSubjects: 'All subjects',
      pinnedSection: 'Pinned',
      otherSection: 'All notes',
      pin: 'Pin note',
      unpin: 'Unpin note',
      fields: {
        title: 'Note title',
        titlePlaceholder: 'e.g. Graph Traversal Summary',
        subject: 'Subject or course',
        subjectPlaceholder: 'e.g. Algorithms',
        content: 'Content',
        contentPlaceholder: 'Write key definitions, formulas, lecture highlights, or questions to review...',
      },
      emptyTitle: 'No notes saved yet',
      emptyDesc: 'Write your first lecture summary or exam revision note.',
      noMatchTitle: 'No notes match your search',
      noMatchDesc: 'Adjust your search keywords or subject filter.',
      createdToast: 'Note saved',
      updatedToast: 'Note updated',
      deletedToast: 'Note deleted',
      pinnedToast: 'Note pinned',
      unpinnedToast: 'Note unpinned',
      updatedLabel: 'Updated',
    },
    profile: {
      title: 'Profile & settings',
      subtitle: 'Personalize your academic identity, theme, and language.',
      academicInfo: 'Academic profile',
      displayName: 'Display name',
      email: 'Google account',
      university: 'University',
      universityPlaceholder: 'e.g. University of Dhaka',
      department: 'Department',
      departmentPlaceholder: 'e.g. Computer Science & Engineering',
      semester: 'Current semester',
      semesterPlaceholder: 'e.g. Spring 2027',
      saveProfile: 'Save changes',
      saving: 'Saving...',
      savedToast: 'Profile updated',
      preferences: 'Preferences',
      appearance: 'Appearance',
      appearanceDesc: 'Choose between a bright daylight canvas or low-glare dark mode.',
      lightMode: 'Light',
      darkMode: 'Dark',
      language: 'Language',
      languageDesc: 'Switch all menus, labels, and dates between English and Bangla.',
      english: 'English',
      bangla: 'বাংলা',
      account: 'Account',
      accountNote: 'Your planner data is stored privately under your personal Google account.',
      signOut: 'Sign out',
      signOutDesc: 'End your session on this device. Your synced data stays safe.',
    },
    common: {
      save: 'Save',
      create: 'Create',
      cancel: 'Cancel',
      delete: 'Delete',
      edit: 'Edit',
      close: 'Close',
      retry: 'Retry',
      loading: 'Loading...',
      errorTitle: 'Something went wrong',
      errorGeneric: 'Unable to complete the request. Please try again.',
      validationRequired: 'Please fill in this required field.',
      optional: 'Optional',
      clearSearch: 'Clear search',
      seedStarter: 'Load sample semester',
      seededToast: 'Sample starter items added',
    },
    errorBoundary: {
      title: 'Study Hub ran into an error',
      description: 'An unexpected issue interrupted this view. Reloading usually fixes it.',
      reload: 'Reload app',
    },
  },
  bn: {
    appName: 'স্টাডি হাব',
    nav: {
      dashboard: 'ড্যাশবোর্ড',
      tasks: 'টাস্ক',
      routine: 'রুটিন',
      notes: 'নোটস',
      profile: 'প্রোফাইল',
      admin: 'অ্যাডমিন',
      signOut: 'সাইন আউট',
    },
    landing: {
      featuresNav: 'সুবিধাসমূহ',
      workflowNav: 'কার্যপ্রণালী',
      privacyNav: 'নিরাপত্তা',
      signInCta: 'Google দিয়ে সাইন ইন',
      signingIn: 'সংযুক্ত হচ্ছে...',
      heroKicker: 'বিশ্ববিদ্যালয় শিক্ষার্থীদের জন্য একাডেমিক প্ল্যানার',
      heroTitle: 'প্রতিটি ক্লাস, ডেডলাইন এবং নোট থাকুক শান্ত শৃঙ্খলায়।',
      heroSubtitle:
        'সাপ্তাহিক রুটিন সাজান, সময়মতো অ্যাসাইনমেন্ট শেষ করুন এবং সার্চযোগ্য লেকচার নোট মোবাইল ও ল্যাপটপে তাৎক্ষণিক সিঙ্ক রাখুন।',
      heroPrimaryCta: 'Google দিয়ে শুরু করুন',
      heroSecondaryCta: 'কীভাবে কাজ করে দেখুন',
      featureHeading: 'সেমিস্টারের বাস্তব ছন্দের জন্য তৈরি।',
      featureSubheading:
        'ক্লাসের ফাঁকে পরবর্তী রুম দেখা হোক বা পরীক্ষার আগে রিভিশন—সবকিছু থাকবে দ্রুত, ব্যক্তিগত এবং গুছানো।',
      features: [
        {
          title: 'সহজ টাস্ক ট্র্যাকিং',
          desc: 'ডেডলাইন, কোর্স ও অগ্রাধিকার নির্ধারণ করুন। এক ট্যাপে পেন্ডিং কাজ ফিল্টার করুন এবং কাজ শেষ হওয়ার মসৃণ অ্যানিমেশন উপভোগ করুন।',
        },
        {
          title: 'সাপ্তাহিক ক্লাস রুটিন',
          desc: 'শনিবার থেকে শুক্রবার প্রতিটি দিনের রুম নম্বর, শিক্ষক ও ক্লাসের সঠিক সময় সহজেই দেখুন ও সম্পাদনা করুন।',
        },
        {
          title: 'সার্চযোগ্য স্টাডি নোটস',
          desc: 'লেকচার নোট সংরক্ষণ করুন, গুরুত্বপূর্ণ শিট পিন করে উপরে রাখুন এবং বিষয় বা কিওয়ার্ড দিয়ে মুহূর্তেই খুঁজে নিন।',
        },
      ],
      workspaceTitle: 'সম্পূর্ণ ব্যক্তিগত, তাৎক্ষণিক রিয়েল-টাইম সিঙ্ক।',
      workspaceDesc:
        'আপনার টাস্ক, রুটিন এবং নোট কেবল আপনার ব্যক্তিগত Google অ্যাকাউন্টের অধীনেই সুরক্ষিত থাকে।',
      highlights: [
        { value: 'রিয়েল-টাইম', label: 'তাৎক্ষণিক ক্লাউড সিঙ্ক' },
        { value: 'EN / বাংলা', label: 'দ্বিভাষিক ইন্টারফেস' },
        { value: 'লাইট ও ডার্ক', label: 'চোখের আরামদায়ক থিম' },
      ],
      privacyTitle: 'আপনার পড়াশোনার তথ্য শুধুই আপনার।',
      privacyDesc:
        'Google দিয়ে নিরাপদে সাইন ইন করুন। কোনো বিজ্ঞাপন, থার্ড-পার্টি ট্র্যাকার বা সিক্রেট কী প্রয়োজন নেই।',
      footerCopy: 'স্টাডি হাব — মনোযোগী বিশ্ববিদ্যালয় পড়াশোনার জন্য তৈরি।',
      authErrorTitle: 'সাইন ইন সম্পন্ন হয়নি',
      authPopupClosed: 'সাইন ইন সম্পন্ন হওয়ার আগেই উইন্ডো বন্ধ হয়ে গেছে। আবার চেষ্টা করুন।',
    },
    dashboard: {
      morning: 'সুপ্রভাত',
      afternoon: 'শুভ অপরাহ্ণ',
      evening: 'শুভ সন্ধ্যা',
      night: 'শুভ সন্ধ্যা',
      subtitle: 'আজকের পড়াশোনার সারসংক্ষেপ নিচে দেওয়া হলো।',
      todayProgress: 'টাস্কের অগ্রগতি',
      tasksCompletedLabel: 'সম্পন্ন',
      ofTasks: 'এর মধ্যে',
      todaysClasses: 'আজকের ক্লাস',
      pendingTasks: 'বাকি টাস্ক',
      completedTasks: 'সম্পন্ন টাস্ক',
      savedNotes: 'সংরক্ষিত নোট',
      classesTodayHeading: 'আজকের সময়সূচি',
      pendingTasksHeading: 'পরবর্তী কাজসমূহ',
      announcementsHeading: 'ঘোষণাসমূহ',
      viewAll: 'সব দেখুন',
      addTask: 'টাস্ক যোগ',
      addClass: 'ক্লাস যোগ',
      noClassesToday: 'আজ কোনো ক্লাস নির্ধারিত নেই',
      noClassesTodayDesc: 'এই অবসর সময়ে পড়াশোনা এগিয়ে রাখুন অথবা রুটিনে ক্লাস যোগ করুন।',
      allCaughtUp: 'সব টাস্ক সম্পন্ন হয়েছে',
      allCaughtUpDesc: 'এই মুহূর্তে কোনো বাকি কাজ নেই। নতুন অ্যাসাইনমেন্ট থাকলে যোগ করুন।',
      quickAddNote: 'নতুন নোট',
      nextClass: 'পরবর্তী',
      completedAll: 'সব নির্ধারিত কাজ শেষ',
    },
    admin: {
      title: 'অ্যাডমিন প্যানেল',
      subtitle: 'নিবন্ধিত শিক্ষার্থী তালিকা দেখুন এবং ড্যাশবোর্ডে ঘোষণা প্রকাশ করুন।',
      privacyNotice: 'ডাটাবেস সিকিউরিটি রুলস অনুযায়ী শিক্ষার্থীদের ব্যক্তিগত নোট, টাস্ক বা রুটিন অ্যাডমিন দেখতে পারবেন না।',
      totalUsers: 'মোট ব্যবহারকারী',
      activeRecently: 'সক্রিয় (৭ দিন)',
      publishedAnnouncements: 'ঘোষণা সংখ্যা',
      usersHeading: 'নিবন্ধিত ব্যবহারকারীগণ',
      searchUsersPlaceholder: 'নাম বা ইমেইল দিয়ে খুঁজুন...',
      colName: 'নাম',
      colEmail: 'ইমেইল',
      colJoined: 'যোগদান',
      colLastActive: 'সর্বশেষ সক্রিয়',
      noUsers: 'এখনো কোনো ব্যবহারকারী নেই।',
      noUsersMatch: 'কোনো ব্যবহারকারীর মিল পাওয়া যায়নি।',
      announcementsHeading: 'ঘোষণা পরিচালনা',
      newAnnouncement: 'নতুন ঘোষণা',
      editAnnouncement: 'ঘোষণা সম্পাদনা',
      deleteAnnouncement: 'ঘোষণা মুছুন',
      deleteConfirmTitle: 'এই ঘোষণাটি মুছে ফেলবেন?',
      deleteConfirmDesc: 'ঘোষণাটি সকল শিক্ষার্থীর ড্যাশবোর্ড থেকে তাৎক্ষণিক মুছে যাবে।',
      fields: {
        title: 'শিরোনাম',
        titlePlaceholder: 'যেমন: স্প্রিং ২০২৭ মিডটার্ম রুটিন হালনাগাদ',
        body: 'বার্তা',
        bodyPlaceholder: 'সকল সাইন-ইন করা শিক্ষার্থীর জন্য সংক্ষিপ্ত ঘোষণা লিখুন...',
        priority: 'গুরুত্ব',
      },
      priorities: {
        normal: 'সাধারণ',
        important: 'গুরুত্বপূর্ণ',
        urgent: 'জরুরি',
      },
      emptyAnnouncementsTitle: 'কোনো ঘোষণা প্রকাশিত হয়নি',
      emptyAnnouncementsDesc: 'একটি ঘোষণা প্রকাশ করলে তা সাথে সাথে সকল ড্যাশবোর্ডে দেখা যাবে।',
      createdToast: 'ঘোষণা প্রকাশিত হয়েছে',
      updatedToast: 'ঘোষণা হালনাগাদ হয়েছে',
      deletedToast: 'ঘোষণা মুছে ফেলা হয়েছে',
      publish: 'প্রকাশ করুন',
      never: 'রেকর্ড নেই',
      accessDeniedTitle: 'অ্যাডমিন অনুমতি প্রয়োজন',
      accessDeniedDesc: 'এই অংশটি কেবল ভেরিফায়েড অ্যাডমিন অ্যাকাউন্টের জন্য সংরক্ষিত।',
    },
    tasks: {
      title: 'টাস্ক',
      subtitle: 'স্পষ্ট ডেডলাইনসহ অ্যাসাইনমেন্ট, ল্যাব রিপোর্ট এবং পরীক্ষার প্রস্তুতি গুছিয়ে রাখুন।',
      addTask: 'নতুন টাস্ক',
      editTask: 'টাস্ক সম্পাদনা',
      deleteTask: 'টাস্ক মুছুন',
      deleteConfirmTitle: 'এই টাস্কটি মুছে ফেলবেন?',
      deleteConfirmDesc: 'টাস্কটি আপনার প্ল্যানার থেকে স্থায়ীভাবে মুছে যাবে।',
      searchPlaceholder: 'টাস্ক বা কোর্স খুঁজুন...',
      filters: {
        all: 'সব',
        pending: 'বাকি',
        completed: 'সম্পন্ন',
        high: 'জরুরি',
      },
      fields: {
        title: 'টাস্কের শিরোনাম',
        titlePlaceholder: 'যেমন: ক্যালকুলাস অ্যাসাইনমেন্ট ৪ জমা',
        course: 'কোর্স',
        coursePlaceholder: 'যেমন: MATH 201',
        deadline: 'ডেডলাইন',
        priority: 'অগ্রাধিকার',
        description: 'বিস্তারিত',
        descriptionPlaceholder: 'পৃষ্ঠা নম্বর, জমা দেওয়ার নোট বা চেকলিস্ট...',
      },
      emptyTitle: 'এখনো কোনো টাস্ক নেই',
      emptyDesc: 'অগ্রগতি ট্র্যাক করতে আপনার প্রথম অ্যাসাইনমেন্ট বা পড়ার লক্ষ্য যোগ করুন।',
      emptyFilterTitle: 'কোনো মিল পাওয়া যায়নি',
      emptyFilterDesc: 'অন্য ফিল্টার নির্বাচন করুন অথবা সার্চ লেখাটি মুছে ফেলুন।',
      overdue: 'সময় পার',
      dueToday: 'আজ শেষ দিন',
      dueTomorrow: 'আগামীকাল',
      noDeadline: 'ডেডলাইন নেই',
      completedToast: 'টাস্ক সম্পন্ন হয়েছে',
      reopenedToast: 'টাস্ক আবার বাকি তালিকায় নেওয়া হয়েছে',
      createdToast: 'টাস্ক যোগ করা হয়েছে',
      updatedToast: 'টাস্ক হালনাগাদ হয়েছে',
      deletedToast: 'টাস্ক মুছে ফেলা হয়েছে',
      priorities: {
        high: 'উচ্চ',
        medium: 'মাঝারি',
        low: 'সাধারণ',
      },
    },
    routine: {
      title: 'সাপ্তাহিক রুটিন',
      subtitle: 'দিন অনুযায়ী ক্লাস, রুম নম্বর, শিক্ষক এবং সময় গুছিয়ে রাখুন।',
      addClass: 'ক্লাস যোগ করুন',
      editClass: 'ক্লাস সম্পাদনা',
      deleteClass: 'ক্লাস মুছুন',
      deleteConfirmTitle: 'এই ক্লাসটি রুটিন থেকে সরাবেন?',
      deleteConfirmDesc: 'ক্লাসটি আপনার সাপ্তাহিক সময়সূচি থেকে মুছে যাবে।',
      fields: {
        courseCode: 'কোর্স কোড',
        courseCodePlaceholder: 'যেমন: CSE 203',
        courseTitle: 'কোর্সের নাম',
        courseTitlePlaceholder: 'যেমন: ডেটা স্ট্রাকচারস',
        instructor: 'শিক্ষকের নাম',
        instructorPlaceholder: 'যেমন: ড. রহমান',
        room: 'রুম / ভবন',
        roomPlaceholder: 'যেমন: রুম ৪০২, একাডেমিক বি',
        day: 'বার',
        startTime: 'শুরুর সময়',
        endTime: 'শেষের সময়',
        accent: 'রঙ',
      },
      classesOnDay: 'টি ক্লাস',
      classOnDay: 'টি ক্লাস',
      noClassesDay: 'এই দিনে কোনো ক্লাস নেই',
      noClassesDayDesc: 'সাপ্তাহিক সময়সূচি তৈরি করতে নতুন ক্লাস যোগ করুন।',
      invalidTimeRange: 'শেষের সময় অবশ্যই শুরুর সময়ের পরে হতে হবে।',
      createdToast: 'রুটিনে ক্লাস যোগ হয়েছে',
      updatedToast: 'ক্লাস হালনাগাদ হয়েছে',
      deletedToast: 'ক্লাস মুছে ফেলা হয়েছে',
      days: {
        saturday: 'শনিবার',
        sunday: 'রবিবার',
        monday: 'সোমবার',
        tuesday: 'মঙ্গলবার',
        wednesday: 'বুধবার',
        thursday: 'বৃহস্পতিবার',
        friday: 'শুক্রবার',
      },
      daysShort: {
        saturday: 'শনি',
        sunday: 'রবি',
        monday: 'সোম',
        tuesday: 'মঙ্গল',
        wednesday: 'বুধ',
        thursday: 'বৃহঃ',
        friday: 'শুক্র',
      },
      todayBadge: 'আজ',
    },
    notes: {
      title: 'নোটস',
      subtitle: 'লেকচারের মূল পয়েন্ট, সূত্র এবং পরীক্ষার রিভিশন নোট এক জায়গায় সংরক্ষণ করুন।',
      addNote: 'নতুন নোট',
      editNote: 'নোট সম্পাদনা',
      deleteNote: 'নোট মুছুন',
      deleteConfirmTitle: 'এই নোটটি মুছে ফেলবেন?',
      deleteConfirmDesc: 'নোটটি আপনার অ্যাকাউন্ট থেকে স্থায়ীভাবে মুছে যাবে।',
      searchPlaceholder: 'শিরোনাম, বিষয় বা লেখা দিয়ে খুঁজুন...',
      allSubjects: 'সব বিষয়',
      pinnedSection: 'পিন করা',
      otherSection: 'সব নোট',
      pin: 'পিন করুন',
      unpin: 'আনপিন করুন',
      fields: {
        title: 'নোটের শিরোনাম',
        titlePlaceholder: 'যেমন: গ্রাফ ট্রাভার্সাল সারসংক্ষেপ',
        subject: 'বিষয় বা কোর্স',
        subjectPlaceholder: 'যেমন: অ্যালগরিদম',
        content: 'নোটের বিবরণ',
        contentPlaceholder: 'গুরুত্বপূর্ণ সংজ্ঞা, সূত্র, লেকচার নোট বা প্রশ্ন লিখুন...',
      },
      emptyTitle: 'এখনো কোনো নোট নেই',
      emptyDesc: 'আপনার প্রথম লেকচার নোট বা রিভিশন শিট লিখুন।',
      noMatchTitle: 'কোনো নোট পাওয়া যায়নি',
      noMatchDesc: 'সার্চ কিওয়ার্ড বা বিষয় ফিল্টার পরিবর্তন করে দেখুন।',
      createdToast: 'নোট সংরক্ষিত হয়েছে',
      updatedToast: 'নোট হালনাগাদ হয়েছে',
      deletedToast: 'নোট মুছে ফেলা হয়েছে',
      pinnedToast: 'নোট পিন করা হয়েছে',
      unpinnedToast: 'নোট আনপিন করা হয়েছে',
      updatedLabel: 'হালনাগাদ',
    },
    profile: {
      title: 'প্রোফাইল ও সেটিংস',
      subtitle: 'আপনার একাডেমিক তথ্য, থিম এবং ভাষা পছন্দমতো সেট করুন।',
      academicInfo: 'একাডেমিক তথ্য',
      displayName: 'নাম',
      email: 'Google অ্যাকাউন্ট',
      university: 'বিশ্ববিদ্যালয়',
      universityPlaceholder: 'যেমন: ঢাকা বিশ্ববিদ্যালয়',
      department: 'বিভাগ',
      departmentPlaceholder: 'যেমন: কম্পিউটার সায়েন্স অ্যান্ড ইঞ্জিনিয়ারিং',
      semester: 'বর্তমান সেমিস্টার',
      semesterPlaceholder: 'যেমন: স্প্রিং ২০২৭',
      saveProfile: 'পরিবর্তন সংরক্ষণ',
      saving: 'সংরক্ষণ হচ্ছে...',
      savedToast: 'প্রোফাইল হালনাগাদ হয়েছে',
      preferences: 'পছন্দসমূহ',
      appearance: 'থিম',
      appearanceDesc: 'উজ্জ্বল লাইট মোড অথবা চোখের আরামদায়ক ডার্ক মোড বেছে নিন।',
      lightMode: 'লাইট',
      darkMode: 'ডার্ক',
      language: 'ভাষা',
      languageDesc: 'সকল মেনু, লেখা এবং তারিখ ইংরেজি ও বাংলায় পরিবর্তন করুন।',
      english: 'English',
      bangla: 'বাংলা',
      account: 'অ্যাকাউন্ট',
      accountNote: 'আপনার সকল তথ্য আপনার ব্যক্তিগত Google অ্যাকাউন্টে সুরক্ষিত থাকে।',
      signOut: 'সাইন আউট',
      signOutDesc: 'এই ডিভাইস থেকে লগ আউট করুন। আপনার সিঙ্ক করা ডেটা নিরাপদ থাকবে।',
    },
    common: {
      save: 'সংরক্ষণ',
      create: 'তৈরি করুন',
      cancel: 'বাতিল',
      delete: 'মুছুন',
      edit: 'সম্পাদনা',
      close: 'বন্ধ করুন',
      retry: 'আবার চেষ্টা',
      loading: 'লোড হচ্ছে...',
      errorTitle: 'একটি সমস্যা হয়েছে',
      errorGeneric: 'কাজটি সম্পন্ন করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।',
      validationRequired: 'এই ঘরটি পূরণ করা আবশ্যক।',
      optional: 'ঐচ্ছিক',
      clearSearch: 'সার্চ মুছুন',
      seedStarter: 'নমুনা সেমিস্টার লোড করুন',
      seededToast: 'নমুনা ডেটা যোগ করা হয়েছে',
    },
    errorBoundary: {
      title: 'স্টাডি হাব-এ একটি ত্রুটি ঘটেছে',
      description: 'অপ্রত্যাশিত সমস্যার কারণে এই পেজটি বন্ধ হয়েছে। রিলোড করলে সাধারণত ঠিক হয়ে যায়।',
      reload: 'অ্যাপ রিলোড করুন',
    },
  },
};
