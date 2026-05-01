export const ONBOARDING_MESSAGES = {
  welcome: {
    greeting: "Hello",
    body: "Really glad you found your way here. I'm going to ask you a few things to get to know you a bit. Nothing heavy, more like a conversation than a questionnaire, no overthinking needed. Ready when you are!",
    cta: "Let's go!",
  },
  prompts: {
    careerPath:
      "Ask about career paths, e.g., 'Show me leadership roles' or 'How to become a CNO?'",
    fullName: "Your full name. If its just your first name, that works too.",
    currentRole: "e.g. ICU Nurse, CRC, Medical Assistant, lab Tech...",
    workSettingFree: "Or describe your setting in your own words..",
    sentimentFree: "Or just tell me how you're feeling..",
  },
  questions: {
    name: {
      lead: "Before anything else—",
      question: "What's your name?",
    },
    role: "What's your current role?",
    workSetting: {
      heading:
        "Same role can mean very different things depending on where you do it.",
      sub: "Where does most of your work happen?",
    },
    sentiment: {
      heading: "This one's just between us. No wrong answers—",
      sub: "How are you feeling about your current role these days?",
    },
  },
  roleIntro: (displayName: string) =>
    `Okay ${displayName} let's start simple. No need to dress it up.`,
  loading: "Pivotor is generating your answer",
  roleAck: (role: string) =>
    `Got it — ${role} is a solid foundation. More transferable than most people realize.`,
  workSettingAck: (selectedIds: string[]) =>
    selectedIds.includes("hospital-inpatient")
      ? "Inpatient experience runs deep. Got it, will keep that in mind as we go."
      : "Got it, will keep that in mind as we go.",
  sentimentAck: () =>
    "Understood. Let's make sure your next move is actually worth the jump 😊",
  direction: {
    open: {
      heading: "No wrong answers here—even a vague feeling counts.",
      sub: "If things could look different a year from now , what would you want to be doing?",
      placeholder:
        "A specific role, a direction, a feeling — even 'I have no idea yet but' works",
    },
    firstAck: () =>
      "Noted. There's actually a real path there from where you are. Let's keep going.",
    roleSuggestions: {
      heading:
        "Before moving on — here are some roles clinicians with your background often move into.",
      sub: "Does anything here catch your eye?",
      placeholder: "Or type a role you're curious about.",
      skipLabel: "Skip question",
      rolesAck: () =>
        "Great choices. I'll keep those in mind  when I pull your matches together.",
    },
    exploring: {
      heading:
        "Some people come in having done a ton of research. Others are starting fresh. Either is fine —",
      sub: "Have you started exploring your options yet?",
      placeholder: "Want to add anything else?",
      exploringAck: () =>
        "Okay, you got a good momentum going but worry not, this is exactly why we're here. You're in the right place.",
    },
    appliedRoles: {
      sub: "If you answer this one, it would be really helpful.",
      heading: "Have you applied to any roles and not heard back?",
      placeholder:
        "Type a role below and we'll find it in our system. It helps us understand exactly what you're drawn to.",
      inlineAck: () =>
        "Thanks — that helps us understand what you're aiming for.",
    },
    jobMatches: {
      heading: "Roles we have that match what you're looking for!",
      body: `One thing that changes response rates — being seen as a person, not just a PDF. A short video introduction makes you stand out in a way a resume simply can't.`,
      promptPlaceholder: "",
      inlineAck: () => "Got it. Next, let's dial in how you like to work.",
    },
    workSetup: {
      heading: "The role matters — but so does how and where you do it.",
      sub: "What does your ideal work set-up look like?",
      placeholder:
        "Anything else about how you want to work? (Or ask about career paths.)",
      skipLabel: "Skip question",
      workSetupAck: () =>
        "Got it — we'll factor that into what we surface for you.",
    },
  },
  drivingChange: {
    reasons: {
      heading:
        "Almost there! There’s no wrong answer— most people have a few things going on at once.",
      sub: "Whats making you want a change?",
      placeholder:
        "A specific role, a direction, a feeling — even ‘I have no idea yet but’ works",
      reasonsAck: () =>
        "A lot going on — that’s real. We’ll keep all of it in mind.",
    },
    comfort: {
      heading: "This one's a little different —",
      sub: "When you imagine talking to someone about why you’re making this move , how does that feel?",
      placeholder:
        "Optional — add anything about how you’d explain your move to someone.",
      comfortAck: () =>
        "That confidence is going to come through. Lets make sure people can actually see it.",
    },
  },
  yourWants: {
    sharedPlaceholder:
      "A specific role, a direction, a feeling — even ‘I have no idea yet but’ works",
    skills: {
      heading: "Try not to be modest here— you've built real skills.",
      sub: "What do you feel like you’re genuinely good at?",
    },
    notWants: {
      intro:
        "Knowing what you're moving away from is just as useful as knowing what you want.",
      sub: "What do you definetly not want in your next role?",
      notWantsAck: () =>
        "Clear boundaries — that actually narrows things in a good way.",
    },
  },
  videoResume: {
    placeholder:
      "A specific role, a direction, a feeling — even ‘I have no idea yet but’ works",
    headline:
      "Oone last thing before your matches\n\nYour resume shows what you've done. It can't show who you actually are.",
    bodyP1:
      "Most clinicians we work with say the same thing — their experience doesn't fit neatly on paper. So we built a way to change that.",
    bodyP2:
      "A 2-minute video introduction. No scripts, no editing. Just you, in your own words. It's the thing that makes you stand out.",
    introAckTellMore: () =>
      "Great — when you’re ready, we’ll guide you through a short video intro. No pressure.",
    introAckShowMatches: () =>
      "Got it. You can always add a video later from your profile.",
  },
  whereAt: {
    move: {
      heading:
        "Everyone moves at their own pace — and where you are now changes what's useful to show you.",
      sub: "Where are you at in terms of making a move?",
      placeholder:
        "Optional — add a bit more about where you are with your search.",
      moveAck: () => "Perfect timing. That’s exactly what we’re about to do.",
    },
    resume: {
      heading: "One thing we hear a lot from clinicians —",
      resumeAck: () =>
        "There’s always more to the story than a resume can hold—that’s exactly why we built something for this😉",
      placeholder:
        "Optional — anything else about how your resume represents you?",
    },
  },
  validation: {
    nameRequired: "Please enter your name.",
    nameTooLong: "That name is a bit long — try shortening it.",
    roleRequired: "Tell us your current role (a few words is fine).",
    roleTooShort: "Add a bit more detail about your role.",
    roleTooLong: "That description is too long — try a shorter version.",
    workSettingRequired:
      "Pick at least one option or describe your setting in your own words.",
    sentimentRequired:
      "Pick how you're feeling or use the text box to describe it.",
    directionYearVisionRequired:
      "Share a sentence or two — even a rough direction helps.",
    directionRolesRequired:
      "Pick a role, type one you're curious about, or skip this question.",
    directionExploringRequired:
      "Pick what applies or add a note in the text box.",
    directionWorkSetupRequired:
      "Pick at least one option or describe your setup below.",
    directionAppliedRolesRequired:
      "Add a role with + or type at least two characters in the box.",
    whereAtPickRequired:
      "Pick one option above or add a short note in the box (at least two characters).",
  },
} as const;
