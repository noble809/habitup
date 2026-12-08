/**
 * French UI copy. Every user-facing string lives here so another language can
 * be added later by writing a second file with the same shape (`Messages`).
 *
 * Tone (design.md §7): friendly, short, hype-y, "tu", at most one emoji per
 * line, never shame missed days.
 */

/** French treats 0 and 1 as singular. */
export function plural(n: number, one: string, other: string): string {
  return Math.abs(n) < 2 ? one : other;
}

const jours = (n: number) => `${n} ${plural(n, "jour", "jours")}`;

export const fr = {
  meta: {
    description: "Petites habitudes, grand glow-up. Valide tes habitudes chaque jour, fais grandir tes séries et motive tes potes.",
  },

  common: {
    newHabit: "+ Nouvelle habitude",
    newHabitTitle: "Nouvelle habitude",
    editHabitTitle: "Modifier l'habitude",
    cancel: "Annuler",
    close: "Fermer",
    edit: "Modifier",
    saving: "Enregistrement…",
    backToToday: "← Retour à Aujourd'hui",
    dayStreak: "Jours de série",
    streakAria: (days: number) => `Série de ${jours(days)}`,
    startSmall: "Commence petit. Une mini-habitude, c'est tout ce qu'il faut.",
    private: "Privée",
    goalPrefix: "Objectif",
    days: jours,
  },

  nav: {
    main: "Navigation principale",
    home: "Accueil HabitUp",
    today: "Aujourd'hui",
    habits: "Mes habitudes",
    calendar: "Calendrier",
    friends: "Amis",
    wrap: "Bilan de la semaine",
    wrapShort: "Bilan",
    reminders: "Rappels",
    signOut: "Déconnexion",
    streakAlive: "Ta plus longue série en cours. Continue sur ta lancée !",
    streakNone: "Valide une habitude aujourd'hui pour allumer ta première flamme.",
  },

  dates: {
    /** Monday first, matching `habits.days_of_week`. */
    weekdaysShort: ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"],
    weekdaysLong: ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"],
    weekdayLetters: ["L", "M", "M", "J", "V", "S", "D"],
    upLate: "Encore debout",
    morning: "Bonjour",
    afternoon: "Bon après-midi",
    evening: "Bonsoir",
    justNow: "à l'instant",
    minutesAgo: (n: number) => `il y a ${n} min`,
    hoursAgo: (n: number) => `il y a ${n} h`,
    daysAgo: (n: number) => `il y a ${n} j`,
  },

  auth: {
    heroTitle: "Petites habitudes. Grand glow-up.",
    heroBlurb: "Valide tes habitudes en quelques secondes, fais grandir tes séries et motive tes potes.",
    heroHabitRun: "Footing du matin",
    heroHabitSpanish: "Réviser l'espagnol",
    heroGoalRun: "Objectif · 5 km",
    heroGoalSpanish: "Objectif · 15 min",
    heroCheer: "Maya t'envoie un bravo 🎉",

    loginTitle: "Bon retour",
    loginSubtitle: "Tes séries t'attendaient.",
    loginMeta: "Connexion",
    badLink: "Ce lien a expiré ou a déjà été utilisé. Connecte-toi ci-dessous : si ton e-mail n'est pas encore confirmé, on t'en renvoie un.",
    emailConfirmed: "E-mail confirmé ! Connecte-toi pour lancer ta première série. ✅",
    signInFailed: "La connexion n'a pas marché. On réessaie ?",
    newHere: "Première visite ?",
    createAccountLink: "Créer un compte",

    signupMeta: "Créer un compte",
    signupTitle: "C'est parti",
    signupSubtitle: "Ta première série commence aujourd'hui.",
    haveAccount: "Déjà un compte ?",
    signInLink: "Se connecter",

    forgotMeta: "Réinitialiser le mot de passe",
    forgotTitle: "Oublié ? Pas de stress",
    forgotSubtitle: "On t'envoie un lien par e-mail pour choisir un nouveau mot de passe.",
    backToSignIn: "← Retour à la connexion",
    resetLinkBad:
      "Ce lien a expiré, a déjà servi ou a été ouvert dans un autre navigateur. Redemande un lien ici et ouvre-le sur cet appareil.",

    resetMeta: "Nouveau mot de passe",
    resetTitle: "Choisis un nouveau mot de passe",

    google: "Continuer avec Google",
    orEmail: "ou avec ton e-mail",

    email: "E-mail",
    emailPlaceholder: "toi@ecole.fr",
    password: "Mot de passe",
    newPassword: "Nouveau mot de passe",
    forgotPassword: "Mot de passe oublié ?",
    yourName: "Ton prénom",
    username: "Nom d'utilisateur",
    usernameHint: "Tes amis te trouvent grâce à lui. 3 à 20 lettres, chiffres ou _",
    passwordHint: "Au moins 8 caractères",

    signIn: "Se connecter →",
    signingIn: "Connexion…",
    createAccount: "Créer mon compte 🚀",
    creating: "Création…",
    sendReset: "Envoyer le lien",
    sending: "Envoi…",
    savePassword: "Enregistrer le mot de passe",

    errors: {
      email: "Entre une adresse e-mail valide",
      password: "Entre ton mot de passe",
      emailNotConfirmed: "Confirme d'abord ton e-mail : on vient de te renvoyer le lien. 📬",
      wrongCredentials: "Cet e-mail et ce mot de passe ne correspondent pas. On réessaie ?",
      name: "Comment on t'appelle ?",
      username: "Le nom d'utilisateur fait 3 à 20 lettres, chiffres ou _",
      passwordLength: "Utilise au moins 8 caractères",
      usernameTaken: (u: string) => `@${u} est déjà pris. Un autre ?`,
      alreadyRegistered: "Cet e-mail a déjà un compte. Connecte-toi plutôt ?",
      weakPassword: "Ce mot de passe est trop facile à deviner. Essaie-en un plus long.",
      signUpFailed: "L'inscription n'a pas marché. On réessaie ?",
      updatePassword: "Impossible de changer ton mot de passe. Réessaie avec le lien de réinitialisation ?",
    },
    checkInbox: "Regarde ta boîte mail pour confirmer ton adresse, puis connecte-toi. 📬",
    resetSent: "Si cet e-mail a un compte, un lien est en route. Ouvre-le dans ce navigateur. 📬",
    passwordUpdated: "Mot de passe mis à jour. Tout est bon ! ✅",
  },

  today: {
    meta: "Aujourd'hui",
    nextReminder: "Prochain rappel",
    reminderAt: (habit: string, time: string) => `${habit} à ${time}`,
    progressAria: "Ta progression du jour",
    doneOfTotal: (done: number, total: number) => `${done} sur ${total} ${plural(done, "faite", "faites")} aujourd'hui`,
    todaysHabits: "Habitudes du jour",
    tapCircle: "Touche le cercle pour valider",
    emptyTitle: "Rien à valider aujourd'hui",
    encouragement: {
      rest: "Rien de prévu aujourd'hui. Profite de ta journée off ! 🌴",
      allDone: "Tout est fait ! Toutes tes séries sont sauvées pour aujourd'hui. 🎉",
      fresh: "Nouveau jour, nouveau départ. Touche un cercle pour valider.",
      more: (left: number) => (left === 1 ? "Plus qu'une" : left === 2 ? "Plus que deux" : `Plus que ${left}`),
      withStreak: (more: string, streak: number) =>
        `${more} et ta série de ${jours(streak)} continue. Tu gères ! 💪`,
      noStreak: (more: string) => `${more}. Tu gères ! 💪`,
    },
    thisWeek: "Cette semaine",
    soFar: (done: number, total: number) => `${done}/${total} jusqu'ici`,
  },

  habitRow: {
    graceLeft: (n: number) => `Nouvelle · période de grâce, encore ${jours(n)}`,
    check: (name: string) => `Valider ${name}`,
    undo: (name: string) => `Annuler ${name} pour aujourd'hui`,
  },

  habits: {
    meta: "Mes habitudes",
    title: "Mes habitudes",
    activeCount: (n: number) =>
      `${n} ${plural(n, "habitude active", "habitudes actives")}. Touche-en une pour voir les stats et le calendrier complet.`,
    emptyTitle: "Pas encore d'habitude",
    archived: "Archivées",
    goal: (g: string) => ` · Objectif · ${g}`,
    privateSuffix: " · 🔒 Privée",
    fallbackTitle: "Habitude",
  },

  frequency: {
    daily: "Tous les jours",
    weekdays: "En semaine",
    perWeek: (n: number) => `${n}× par semaine`,
    perWeekSuffix: "× par semaine",
    custom: "Perso",
  },

  goals: {
    time: "fois",
    times: "fois",
    thisWeek: "cette semaine",
    thisMonth: "ce mois-ci",
    byDate: (date: string) => `d'ici le ${date}`,
    hints: {
      done: "objectif explosé 🎉",
      on_track: "dans les temps 🚀",
      behind: "continue comme ça 💪",
      not_started: "commence bientôt",
      ended: "cet objectif est terminé",
    },
  },

  detail: {
    back: "Retour à Mes habitudes",
    backLink: "← Mes habitudes",
    habit: "Habitude",
    edit: "Modifier l'habitude",
    sharedWith: (n: number) => `Partagée avec ${n} ${plural(n, "ami", "amis")}`,
    sharedWithFriends: "Partagée avec tes amis",
    friendsCount: (n: number) => `${n} ${plural(n, "ami", "amis")}`,
    stats: {
      current: "Série actuelle",
      currentCaption: "jours d'affilée",
      best: "Meilleure série",
      bestSoFar: "ton record jusqu'ici",
      bestThisMonth: "établie ce mois-ci",
      bestIn: (month: string) => `établie en ${month}`,
      completion: "Réussite",
      completionCaption: "depuis le début",
      total: "Validations",
      totalCaption: "et ça continue",
    },
    archivedTitle: "Cette habitude est archivée.",
    archivedBody: "Elle n'apparaît plus dans Aujourd'hui, et son historique est en sécurité.",
    howStreaks: "Comment marchent les séries",
    graceIntro: (n: number) =>
      `Les nouvelles habitudes ont une période de grâce de ${jours(n)} : un jour manqué ne remet pas ta série à zéro le temps de t'installer.`,
    graceLeft: (n: number) => `Il te reste ${jours(n)}.`,
    graceAfter: "Ensuite, si tu manques un jour prévu, la série repart de zéro. Les jours de repos ne comptent jamais.",
    squad: "Ta team de supporters",
    cheered: (name: string, ago: string) => `${name} t'a envoyé un encouragement ${ago} 🎉`,
    squadCanSee: "Ta team voit cette habitude et peut t'encourager.",
    addFriends: "Ajoute des amis",
    addFriendsRest: "pour que quelqu'un te motive.",
    doneToday: "✓ Fait aujourd'hui",
    doneUndo: "✓ Fait ! Touche pour annuler",
  },

  calendar: {
    title: "Calendrier de régularité",
    prev: "Mois précédent",
    next: "Mois suivant",
    legend: { done: "Fait", grace: "Jour de grâce", missed: "Manqué", today: "Aujourd'hui" },
    dayStates: {
      done: "fait",
      missed: "manqué",
      grace: "jour de grâce",
      today: "aujourd'hui",
      future: "à venir",
      off: "jour de repos",
    },
  },

  goalCard: {
    title: "Objectif",
    progressAria: (current: string, target: string) => `Progression de l'objectif : ${current} sur ${target}`,
    addTarget: "Ajoute une cible pour suivre ta progression.",
    setOne: "En définir une",
    none: "Pas encore d'objectif.",
    setTarget: "Définis une cible",
    noneRest: "pour voir où tu en es.",
  },

  manage: {
    editMeta: "Modifier l'habitude",
    breakTitle: "Envie d'une pause ?",
    breakBody: "Archiver retire cette habitude d'Aujourd'hui mais garde toutes tes validations. Tu peux la ramener quand tu veux.",
    archive: "📦 Archiver",
    unarchive: "↩︎ Désarchiver",
    delete: "Supprimer l'habitude",
    deleteAria: (name: string) => `Supprimer ${name} ?`,
    deleteConfirmBefore: "Supprimer ",
    deleteConfirmAfter:
      " et toutes ses validations ? C'est définitif. Archiver garde l'historique à la place.",
    keep: "La garder",
    deleting: "Suppression…",
    deleteForever: "Oui, supprimer pour de bon",
  },

  form: {
    pickIcon: "Choisis une icône",
    name: "Nom de l'habitude",
    namePlaceholder: "ex. Lire 20 pages",
    howOften: "À quelle fréquence ?",
    timesPerWeek: "Fois par semaine",
    goal: "Objectif (facultatif)",
    goalPlaceholder: "ex. Courir 100 km ce trimestre",
    trackTarget: "Suivre une cible",
    target: "Cible",
    targetPlaceholder: "ex. 100",
    unit: "Unité",
    unitHint: "(vide = compter les validations)",
    unitPlaceholder: "ex. km, pages",
    perCheckIn: "Chaque validation compte pour",
    perCheckInPlaceholder: "ex. 5",
    when: "Quand ?",
    periods: { week: "Cette semaine", month: "Ce mois-ci", by_date: "D'ici une date" },
    goalEndDate: "Date de fin de l'objectif",
    remindMe: "Me le rappeler",
    reminderTime: "Heure du rappel",
    share: "Partager avec mes amis",
    shareHint: "Tes amis voient ta progression sur cette habitude",
    graceTitle: (n: number) => `Période de grâce de ${jours(n)}.`,
    graceBody: (n: number) =>
      `Les nouvelles habitudes ont ${jours(n)} pour s'installer. Manquer un jour pendant ce temps ne remet pas ta série à zéro.`,
    saveChanges: "Enregistrer",
    create: "Créer l'habitude 🚀",
    errors: {
      number: "Utilise un nombre supérieur à 0",
      icon: "Choisis une icône",
      name: "Donne un nom à ton habitude",
      nameLength: "Reste sous les 60 caractères",
      frequency: "Choisis une fréquence",
      date: "Choisis une date",
      reminderTime: "Choisis une heure de rappel",
      days: "Choisis au moins un jour",
      goalPeriod: "Choisis quand cet objectif se déroule",
      perCheckIn: (unit: string) => `Combien de ${unit} compte une validation ?`,
      endDate: "Choisis une date de fin",
      pastDate: "Choisis une date qui n'est pas encore passée",
    },
  },

  actions: {
    invalid: "Ça n'a pas l'air bon. On réessaie ?",
    invalidShort: "Ça n'a pas l'air bon.",
    habitMissing: "Cette habitude n'existe pas.",
    checkInFailed: "Impossible d'enregistrer cette validation. On réessaie ?",
    createFailed: "Impossible de créer cette habitude. On réessaie ?",
    saveFailed: "Impossible d'enregistrer tes modifications. On réessaie ?",
    updateFailed: "Impossible de mettre à jour cette habitude. On réessaie ?",
    deleteFailed: "Impossible de supprimer cette habitude. On réessaie ?",
    sendFailed: "Impossible d'envoyer ça. On réessaie ?",
  },

  squad: {
    title: "Ta team aujourd'hui",
    seeAll: "Tout voir",
    empty: "Les habitudes tiennent mieux entre amis.",
    addSquad: "Ajoute ta team",
    streak: "série",
    cheer: "🎉 Bravo",
    nudge: "👋 Coup de pouce",
    sent: "Envoyé ! ✨",
    cheerAria: (name: string) => `Envoyer un bravo à ${name}`,
    nudgeAria: (name: string) => `Donner un coup de pouce à ${name}`,
  },

  friends: {
    title: "Ta team",
    subtitle: "Les personnes qui voient tes progrès et te motivent.",
    subtitleShort: "Ta team voit tes progrès et te motive.",
    addLabel: "Ajouter quelqu'un",
    addPlaceholder: "@pseudo",
    addHint: "Demande son pseudo à ton ou ta pote.",
    openAdd: "Ajouter quelqu'un à ta team",
    closeAdd: "Fermer l'ajout",
    invite: "Inviter",
    inviting: "Envoi…",
    requestSent: (name: string) => `Demande envoyée à ${name} ✨`,
    nowFriends: (name: string) => `${name} et toi, vous êtes maintenant dans la même team 🎉`,
    errors: {
      empty: "Écris un pseudo.",
      format: "Un pseudo, c'est 3 à 20 lettres, chiffres ou _.",
      notFound: "Personne n'a ce pseudo. Vérifie l'orthographe ?",
      self: "C'est toi ! Invite plutôt un ou une pote.",
      alreadyFriends: (name: string) => `${name} est déjà dans ta team.`,
      alreadySent: (name: string) => `Ta demande à ${name} attend encore une réponse.`,
      sendFailed: "Impossible d'envoyer la demande. On réessaie ?",
      respondFailed: "Impossible de répondre à cette demande. On réessaie ?",
      removeFailed: "Impossible de faire ça pour l'instant. On réessaie ?",
    },
    request: {
      title: (name: string) => `${name} veut rejoindre ta team`,
      blurb: "Vous verrez vos séries et validations partagées.",
      accept: "Accepter",
      decline: "Refuser",
      acceptAria: (name: string) => `Accepter la demande de ${name}`,
      declineAria: (name: string) => `Refuser la demande de ${name}`,
    },
    outgoing: {
      title: "Demandes envoyées",
      waiting: "En attente de réponse",
      cancel: "Annuler",
      cancelAria: (name: string) => `Annuler la demande envoyée à ${name}`,
    },
    card: {
      today: "Aujourd'hui",
      todayShort: (done: number, total: number) => `${done}/${total} aujourd'hui`,
      progressAria: (name: string, done: number, total: number) =>
        `${name} a fait ${done} ${plural(done, "habitude", "habitudes")} sur ${total} aujourd'hui`,
      allDone: "Tout est fait",
      restDay: "Jour off",
      noShared: "Aucune habitude partagée pour l'instant.",
      sharedHabits: (name: string) => `Habitudes partagées par ${name}`,
      cheer: "🎉 Envoyer un bravo",
      nudge: "👋 Donner un coup de pouce",
      remove: "Retirer",
      removeAria: (name: string) => `Retirer ${name} de ta team`,
      removeConfirm: (name: string) => `Retirer ${name} ? Vous ne verrez plus vos progrès.`,
      removeYes: "Oui, retirer",
      removeNo: "Non",
    },
    empty: {
      title: "Ta team t'attend",
      blurb: "Les habitudes tiennent mieux à plusieurs. Invite un ou une pote avec son pseudo.",
    },
  },

  activity: {
    title: "Activité de la team",
    empty: "Rien de neuf cette semaine. Une petite validation pour lancer le mouvement ?",
    checkIn: (name: string, habit: string) => `${name} a validé ${habit}`,
    milestone: (name: string, days: number, habit: string) => `${name} atteint une série de ${jours(days)} sur ${habit}`,
    newHabit: (name: string, habit: string) => `${name} a lancé une nouvelle habitude : ${habit}`,
    cheerReceived: (name: string) => `${name} t'a envoyé un bravo`,
    nudgeReceived: (name: string) => `${name} t'a donné un coup de pouce`,
    cheerSent: (name: string) => `Tu as envoyé un bravo à ${name}`,
    nudgeSent: (name: string) => `Tu as donné un coup de pouce à ${name}`,
  },

  calendarPage: {
    title: "Calendrier",
    subtitle: "Ton mois en un coup d'œil. Touche un jour pour voir le détail.",
    subtitleShort: "Ton mois en un coup d'œil.",
    filterLabel: "Filtrer par habitude",
    allHabits: "Toutes",
    perfectDays: (n: number) => `${n} ${plural(n, "jour parfait", "jours parfaits")}`,
    checkIns: (n: number) => `${n} ${plural(n, "validation", "validations")}`,
    legend: {
      all: "Tout fait",
      some: "En partie",
      none: "Rien fait",
      grace: "Jour de grâce",
      today: "Aujourd'hui",
    },
    dayAria: (date: string, done: number, due: number) =>
      due === 0 ? `${date}, rien de prévu` : `${date}, ${done} sur ${due} ${plural(due, "faite", "faites")}`,
    graceAria: "jour de grâce",
    todayAria: "aujourd'hui",
    panel: {
      summary: (done: number, due: number) =>
        due === 0 ? "Rien de prévu" : `${done} sur ${due} ${plural(due, "faite", "faites")}`,
      allDone: "Journée parfaite 🎉",
      rest: "Rien de prévu ce jour-là. Repos bien mérité 😌",
      future: "Ce jour n'est pas encore arrivé.",
      before: "Tu n'avais pas encore d'habitude ce jour-là.",
      openHabit: (name: string) => `Voir ${name}`,
    },
    states: {
      done: "Fait",
      missed: "Manqué",
      grace: "Jour de grâce",
      todo: "À faire",
      off: "Pas prévu",
    },
    empty: {
      title: "Ton calendrier est vide",
      blurb: "Crée ta première habitude et chaque jour viendra le remplir.",
    },
  },

  wrap: {
    title: "Ta semaine, emballée",
    metaTitle: "Bilan de la semaine",
    prevWeek: "Semaine précédente",
    nextWeek: "Semaine suivante",
    share: "Partager mon bilan",
    shareShort: "Partager",
    sharing: "Préparation…",
    shareFailed: "Impossible de créer l'image. On réessaie ?",
    downloaded: "Image téléchargée ✨",
    shareText: "Ma semaine sur HabitUp 🎁",
    checkIns: {
      label: "Validations",
      text: (n: number, last: number, bestEver: boolean) => {
        const v = plural(n, "validation", "validations");
        if (n === 0) return "Pas de validation cette semaine. Lundi, c'est un nouveau départ !";
        if (bestEver) return `${v} cette semaine. Ta meilleure semaine !`;
        if (n > last) return `${v} cette semaine, ${n - last} de plus que la semaine d'avant.`;
        if (n === last) return `${v} cette semaine, autant que la semaine d'avant.`;
        return `${v} cette semaine. Chaque validation compte 💪`;
      },
      vsLastWeek: "vs semaine d'avant",
    },
    streak: {
      label: "Plus longue série",
      value: (n: number, weekly: boolean) => (weekly ? `${n}` : jours(n)),
      text: (name: string) => `${name} est en feu. Continue comme ça !`,
      none: "Pas de série en cours. Une validation suffit pour en lancer une !",
    },
    consistent: {
      label: "La plus régulière",
      text: (name: string, done: number, due: number) =>
        done === due ? `${name}, à chaque fois. Bravo !` : `${name}, ta valeur sûre cette semaine.`,
      none: "Ta régularité s'affichera ici dès ta première validation.",
    },
    days: {
      title: "Jour par jour",
      aria: (day: string, done: number, due: number) =>
        due === 0 ? `${day} : rien de prévu` : `${day} : ${done} sur ${due}`,
      legend: { all: "Tout fait", some: "En partie" },
    },
    love: {
      label: "À chouchouter",
      score: (done: number, due: number) => `${done} sur ${due} cette semaine.`,
      tipReminder: (time: string) => `Et si tu décalais ton rappel de ${time} ?`,
      tipNoReminder: "Un rappel pourrait t'aider à y penser.",
      changeReminder: "Changer le rappel",
      addReminder: "Ajouter un rappel",
      allGood: "Tout a été fait cette semaine. Rien à chouchouter 🎉",
    },
    leaderboard: {
      title: "Classement de la team",
      note: "Validations sur les habitudes partagées",
      you: "Toi",
      count: (n: number) => `${n} ${plural(n, "validation", "validations")}`,
      empty: "Ajoute des amis pour comparer vos semaines.",
      findFriends: "Trouver des amis",
    },
    empty: {
      title: "Rien à emballer pour l'instant",
      blurb: "Ton premier bilan arrive le lundi qui suit ta première semaine. Valide tes habitudes d'ici là !",
    },
    story: {
      open: "Revoir en story",
      close: "Fermer le bilan",
      next: "Suivant",
      prev: "Précédent",
      done: "Terminer",
      hint: "Touche Suivant pour voir tes séries, ta top habitude et ta team",
      kicker: (range: string) => `Bilan · ${range}`,
      checkedIn: "Tu as validé",
      times: () => "fois cette semaine.",
      bestWeek: "Ta meilleure semaine ! 🚀",
      position: (i: number, n: number) => `Story ${i} sur ${n}`,
    },
  },

  comingSoon: {
    reminders: { title: "Rappels", blurb: "Les réglages des rappels arrivent bientôt." },
  },
};
