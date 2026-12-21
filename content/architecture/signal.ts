import type { Architecture } from "./types";

/**
 * Source: the signal repository (main, f8154f9, 21 December 2026): collect.py, briefing.py, watch.py,
 * runtime.py, database.py, relais.py, sync.js, api/signal-public.mjs, supabase/migrations and the Veille workflow.
 */
export const signalArchitecture: Architecture = {
  source: {
    note: {
      fr: "Relevé dans le code, branche main (f8154f9), 21 décembre 2026",
      en: "Read from the code, main branch (f8154f9), 21 December 2026",
    },
  },
  intro: {
    fr: "Signal n'a pas de backend applicatif. Un collecteur Python tourne toutes les deux heures sur un serveur dédié, avec GitHub Actions en secours. Il lit les sources, fait rédiger puis contrôler chaque fiche par Qwen3 1.7B, un LLM exécuté sur processeur par llama.cpp, sans aucune API d'IA externe, et écrit directement dans PostgreSQL chez Supabase. Le site est une page statique sur Vercel : le fil public passe par une fonction mise en cache, tandis que la connexion, les J'aime et les favoris vont directement à Supabase, sous RLS.",
    en: "Signal has no application backend. A Python collector runs every two hours on a dedicated server, with GitHub Actions as a backup. It reads the sources, has Qwen3 1.7B write and then check each card, an LLM run on CPU by llama.cpp with no external AI API, and writes straight to PostgreSQL on Supabase. The site is a static page on Vercel: the public feed goes through a cached function, while sign-in, likes and bookmarks go directly to Supabase, under RLS.",
  },
  facts: [
    { value: { fr: "1,7 Md", en: "1.7 B" }, label: { fr: "paramètres : Qwen3 quantifié en Q8_0, sur processeur", en: "parameters: Qwen3 quantized to Q8_0, on CPU" } },
    { value: "0", label: { fr: "API d'IA externe : le modèle tourne à côté du collecteur", en: "external AI APIs: the model runs next to the collector" } },
    { value: "106", label: { fr: "sources : 83 sites et flux, 23 comptes X", en: "sources: 83 sites and feeds, 23 X accounts" } },
    { value: "8", label: { fr: "annonces au plus examinées par cycle de deux heures", en: "announcements at most examined per two-hour cycle" } },
    { value: "15", label: { fr: "appels au modèle au plus par annonce, en JSON contraint", en: "model calls at most per announcement, as constrained JSON" } },
    { value: "22 min", label: { fr: "de budget de génération par cycle", en: "generation budget per cycle" } },
  ],
  layers: [
    {
      id: "clients",
      label: { fr: "Lecteurs", en: "Readers" },
      host: "",
      items: [
        { name: "PWA · app.js", detail: { fr: "JavaScript sans framework · app.js, sync.js · manifeste installable", en: "Framework-free JavaScript · app.js, sync.js · installable manifest" } },
        { name: "localStorage", detail: { fr: "Mode invité : J'aime et favoris sur l'appareil, import facultatif à la connexion", en: "Guest mode: likes and bookmarks on the device, optional import on sign-in" } },
      ],
      link: { fr: "HTTPS · page statique + GET /api/signal-public", en: "HTTPS · static page + GET /api/signal-public" },
    },
    {
      id: "vercel",
      label: { fr: "Vercel", en: "Vercel" },
      host: "server",
      items: [
        { name: "dist/ · esbuild", detail: { fr: "Site statique construit depuis main, sans framework", en: "Static site built from main, no framework" } },
        { name: "/api/signal-public", detail: { fr: "Seule fonction : fil par pages de 250, cache CDN 60 s, relevé des sources 300 s", en: "Only function: feed in pages of 250, 60 s CDN cache, source report 300 s" } },
      ],
      link: { fr: "REST anonyme · clé publishable", en: "Anonymous REST · publishable key" },
    },
    {
      id: "data",
      label: { fr: "Supabase", en: "Supabase" },
      host: "",
      items: [
        { name: "PostgreSQL · RLS", detail: { fr: "Lecture publique du fil · chacun n'écrit que ses J'aime et favoris", en: "Public read of the feed · each user writes only their likes and bookmarks" } },
        { name: "Auth · Azure", detail: { fr: "Comptes Microsoft EPITA · aucun mot de passe stocké par Signal", en: "EPITA Microsoft accounts · no password stored by Signal" } },
        { name: "Realtime", detail: { fr: "Hors Vercel seulement ; en production, le fil passe par le cache", en: "Outside Vercel only; in production, the feed goes through the cache" } },
      ],
      link: { fr: "Écrit uniquement par le collecteur : psycopg, connexion serveur", en: "Written only by the collector: psycopg, server connection" },
    },
    {
      id: "collector",
      label: { fr: "Collecte · toutes les deux heures", en: "Collection · every two hours" },
      host: "server",
      items: [
        { name: "Cron", detail: { fr: "Serveur dédié : lance la collecte principale", en: "Dedicated server: runs the main collection" } },
        { name: "GitHub Actions · relais.py", detail: { fr: "Vérifie toutes les 20 min, collecte si rien n'a réussi depuis 3 h", en: "Checks every 20 min, collects if nothing succeeded for 3 h" } },
        { name: "collect.py · briefing.py", detail: { fr: "Lecture, classement, doublons, fiches, décryptages, publication", en: "Reading, ranking, duplicates, cards, briefings, publishing" } },
      ],
      link: { fr: "HTTP local · 127.0.0.1:18764 · /v1/chat/completions", en: "Local HTTP · 127.0.0.1:18764 · /v1/chat/completions" },
    },
    {
      id: "model",
      label: { fr: "LLM local", en: "Local LLM" },
      host: "server",
      items: [
        { name: "llama-server · llama.cpp b13377", detail: { fr: "Contexte de 4 096 tokens, une requête à la fois", en: "4,096-token context, one request at a time" } },
        { name: "Qwen3-1.7B · Q8_0", detail: { fr: "GGUF de 1,83 Go, empreinte SHA-256 vérifiée, mis en cache", en: "1.83 GB GGUF, SHA-256 checked, cached" } },
      ],
    },
  ],
  rail: {
    label: "supabase-js",
    caption: {
      fr: "Le navigateur parle directement à Supabase pour la connexion, les J'aime, les favoris et les signalements, sous RLS. Le fil public, lui, passe par le cache de Vercel.",
      en: "The browser talks to Supabase directly for sign-in, likes, bookmarks and reports, under RLS. The public feed goes through Vercel's cache instead.",
    },
  },
  services: [
    { name: "106 sources", detail: { fr: "RSS, pages HTML, sitemaps, publications X publiques", en: "RSS, HTML pages, sitemaps, public X posts" } },
    { name: "Hugging Face · GitHub", detail: { fr: "Modèle Qwen et binaires llama.cpp, téléchargés une fois", en: "Qwen model and llama.cpp binaries, downloaded once" } },
    { name: "Microsoft Entra ID", detail: { fr: "Comptes EPITA, via Supabase Auth", en: "EPITA accounts, through Supabase Auth" } },
    { name: "og:image", detail: { fr: "Images des articles, demandées par le navigateur sans référent", en: "Article images, fetched by the browser with no referrer" } },
  ],
  principles: [
    {
      title: { fr: "Le document est une donnée", en: "The document is data" },
      body: {
        fr: "L'article est envoyé au modèle en JSON, et chaque consigne lui demande d'ignorer toute instruction qu'il contient. La réponse est contrainte par un schéma JSON, à température 0,1 et sans mode « réflexion ».",
        en: "The article is sent to the model as JSON, and every prompt tells it to ignore any instruction inside. The answer is constrained by a JSON schema, at temperature 0.1 and with thinking mode off.",
      },
    },
    {
      title: { fr: "Rédiger, puis contrôler à part", en: "Write, then check separately" },
      body: {
        fr: "Chaque texte produit passe par un second appel qui ne répond que par des booléens : fidèle à la source, utile, pertinent. En cas de doute, la consigne impose false.",
        en: "Every generated text goes through a second call that answers only with booleans: faithful to the source, useful, relevant. When in doubt, the prompt requires false.",
      },
    },
    {
      title: { fr: "Plutôt rien qu'un texte faux", en: "Nothing rather than a wrong text" },
      body: {
        fr: "Si la fiche courte échoue à son contrôle, elle garde le titre d'origine, sans résumé généré. Le décryptage et chacune de ses rubriques sont validés à part : ce qui échoue n'apparaît pas, le reste est conservé.",
        en: "If the short card fails its check, it keeps the original title, with no generated summary. The briefing and each of its sections are validated separately: what fails is not shown, the rest is kept.",
      },
    },
    {
      title: { fr: "Des règles après le modèle", en: "Rules after the model" },
      body: {
        fr: "Le code refuse un texte dont un chiffre, un sigle ou un jour de la semaine n'est pas dans la source, une date relative, une phrase de plus de 25 mots ou une action qui ne commence pas par un verbe.",
        en: "The code rejects a text with a number, acronym or weekday that is not in the source, a relative date, a sentence over 25 words, or an action that does not start with a verb.",
      },
    },
    {
      title: { fr: "Le collecteur est le seul écrivain", en: "The collector is the only writer" },
      body: {
        fr: "Les rôles anon et authenticated lisent le fil mais n'écrivent aucun article. Le collecteur écrit en direct dans PostgreSQL et applique lui-même les migrations, sous verrou.",
        en: "The anon and authenticated roles read the feed but write no articles. The collector writes straight to PostgreSQL and applies the migrations itself, under a lock.",
      },
    },
    {
      title: { fr: "Publier sans build", en: "Publishing without a build" },
      body: {
        fr: "Une nouvelle fiche arrive en base, pas dans le dépôt. Le site la reçoit à son prochain rafraîchissement, toutes les deux minutes, sans commit ni redéploiement.",
        en: "A new card lands in the database, not in the repository. The site picks it up at its next refresh, every two minutes, with no commit or redeploy.",
      },
    },
  ],
  flow: {
    title: { fr: "Un cycle, de la source au lecteur", en: "One cycle, from source to reader" },
    actors: ["collect.py", "Sources", "Qwen3 · llama-server", "PostgreSQL", "/api/signal-public", "PWA"],
    anchors: [
      { item: "collect.py · briefing.py" },
      { service: "106 sources" },
      { layer: "model" },
      { item: "PostgreSQL · RLS" },
      { item: "/api/signal-public" },
      { item: "PWA · app.js" },
    ],
    steps: [
      { from: 0, to: 1, label: { fr: "Lit les 106 sources", en: "Reads the 106 sources" } },
      { from: 0, to: 2, label: { fr: "Même événement qu'une fiche de la semaine ?", en: "Same event as a card from this week?" } },
      { from: 0, to: 2, label: { fr: "Fiche courte, puis contrôle séparé", en: "Short card, then a separate check" } },
      { from: 0, to: 1, label: { fr: "Lit la page de l'article", en: "Reads the article page" } },
      { from: 0, to: 2, label: { fr: "Décryptage et rubriques, chacun contrôlé", en: "Briefing and sections, each checked" } },
      { from: 0, to: 3, label: { fr: "Publie en une transaction, note le cycle", en: "Publishes in one transaction, logs the cycle" } },
      { from: 5, to: 4, label: { fr: "GET ?view=feed", en: "GET ?view=feed" } },
      { from: 4, to: 3, label: { fr: "REST anonyme, mis en cache 60 s", en: "Anonymous REST, cached for 60 s" } },
    ],
    note: {
      fr: "Le modèle n'est démarré que s'il y a des candidats, et arrêté à la fin du cycle. Sans lui, la collecte continue : les annonces sont publiées comme fiches source, avec leur titre d'origine.",
      en: "The model only starts when there are candidates, and stops at the end of the cycle. Without it, collection carries on: announcements are published as source cards, with their original title.",
    },
  },
  steps: {
    title: { fr: "Pipeline · d'une annonce à une fiche", en: "Pipeline · from an announcement to a card" },
    items: [
      { name: { fr: "Collecte", en: "Collection" }, code: "watch.harvest", detail: { fr: "RSS, HTML, sitemaps, X ; un relevé par source dans signal_watch", en: "RSS, HTML, sitemaps, X; one report per source in signal_watch" } },
      { name: { fr: "Fenêtre", en: "Window" }, code: "candidates", detail: { fr: "Horodatées : 24 h. Sans heure : aujourd'hui ou hier à Paris. URL connue exclue", en: "Timestamped: 24 h. No time: today or yesterday in Paris. Known URL excluded" } },
      { name: { fr: "Classement", en: "Ranking" }, code: "watch.priority", detail: { fr: "Source primaire 7, média 5, recherche 3, analyse 2 ; +5 annonce majeure, −3 opinion ou rumeur", en: "Primary source 7, media 5, research 3, analysis 2; +5 major announcement, −3 opinion or rumour" } },
      { name: { fr: "Doublon", en: "Duplicate" }, code: "check_duplicate", detail: { fr: "4 fiches proches par mots-clés, puis le modèle tranche : numéro, distinct ou incertain", en: "4 close cards by keywords, then the model decides: number, distinct or uncertain" } },
      { name: { fr: "Fiche courte", en: "Short card" }, code: "generate · CHECK", detail: { fr: "Titre français, fait, ce qui change, trois actions ; puis pertinent, fidèle, utile", en: "French title, fact, what changes, three actions; then relevant, faithful, useful" } },
      { name: { fr: "Garde-fous", en: "Guards" }, code: "regex", detail: { fr: "Chiffres et sigles présents dans la source, 25 mots au plus, verbe à l'infinitif", en: "Numbers and acronyms found in the source, 25 words at most, infinitive verb" } },
      { name: { fr: "Page source", en: "Source page" }, code: "read_page", detail: { fr: "1 450 caractères de texte, og:image d'un domaine autorisé", en: "1,450 characters of text, og:image from an allowed domain" } },
      { name: { fr: "Décryptage", en: "Briefing" }, code: "WRITE · VERIFY", detail: { fr: "Faits, analyse en trois phrases, point à vérifier ; puis faits fidèles, analyse utile", en: "Facts, three-sentence analysis, point to check; then faithful facts, useful analysis" } },
      { name: { fr: "Rubriques", en: "Sections" }, code: "EXPAND · CHECK_SECTIONS", detail: { fr: "Jusqu'à 11 rubriques, chacune validée seule", en: "Up to 11 sections, each validated on its own" } },
      { name: { fr: "Couverture", en: "Coverage" }, code: "CROSS_CHECK", detail: { fr: "Jusqu'à 8 articles d'autres éditeurs : même événement, accord, reprise", en: "Up to 8 articles from other outlets: same event, agreement, copy" } },
    ],
    outcomes: [
      {
        title: { fr: "Contrôles réussis", en: "Checks passed" },
        points: [
          { fr: "Fiche rédigée, marquée ai_checked", en: "Written card, marked ai_checked" },
          { fr: "Décryptage avec les seules rubriques validées, chacune liée à sa source", en: "Briefing with only the validated sections, each linked to its source" },
          { fr: "Couvertures concordantes de médias distincts signalées comme telles", en: "Matching coverage from distinct outlets flagged as such" },
        ],
      },
      {
        title: { fr: "Contrôle échoué", en: "Check failed" },
        points: [
          { fr: "Fiche courte refusée : titre d'origine et lien, sans résumé généré", en: "Short card rejected: original title and link, no generated summary" },
          { fr: "Décryptage refusé : faits repris de la source, sans analyse", en: "Briefing rejected: facts taken from the source, no analysis" },
          { fr: "Hors sujet selon le contrôle : annonce écartée", en: "Off-topic according to the check: announcement dropped" },
          { fr: "Doublon : le lien rejoint la fiche existante", en: "Duplicate: the link joins the existing card" },
        ],
      },
    ],
    note: {
      fr: "Les profils d'entreprise et de secteur ne sont pas demandés au modèle quand ils existent déjà : editorial/context.json en fournit 30 et 19, rédigés à la main avec des liens datés.",
      en: "Company and sector profiles are not requested from the model when they already exist: editorial/context.json provides 30 and 19, written by hand with dated links.",
    },
  },
  tables: [
    {
      title: { fr: "Appels au LLM · par annonce", en: "LLM calls · per announcement" },
      head: [{ fr: "Consigne", en: "Prompt" }, { fr: "Produit", en: "Returns" }, { fr: "Si ça échoue", en: "If it fails" }],
      mono: [0],
      rows: [
        ["DUPLICATE_CHECK", { fr: "Numéro d'une fiche, distinct ou incertain (enum)", en: "A card number, distinct or uncertain (enum)" }, { fr: "Incertain : fiche courte remplacée par la fiche source", en: "Uncertain: short card replaced by the source card" }],
        ["PROMPT", { fr: "Titre, fait, ce qui change, trois actions", en: "Title, fact, what changes, three actions" }, { fr: "Fiche source", en: "Source card" }],
        ["CHECK", { fr: "pertinent · fidele · utile", en: "relevant · faithful · useful" }, { fr: "Hors sujet : écartée ; sinon fiche source", en: "Off-topic: dropped; otherwise source card" }],
        ["WRITE", { fr: "Titre, faits, analyse, point à vérifier, test SI", en: "Title, facts, analysis, point to check, IT test" }, { fr: "Pas de décryptage rédigé", en: "No written briefing" }],
        ["VERIFY", { fr: "faits_fideles · analyse_utile", en: "faithful facts · useful analysis" }, { fr: "Décryptage écarté", en: "Briefing dropped" }],
        ["EXPAND", { fr: "Entreprise, secteur, technologie, SI, métiers, limites…", en: "Company, sector, technology, IT, jobs, limits…" }, { fr: "Rubriques absentes", en: "Sections left out" }],
        ["CHECK_SECTIONS", { fr: "Un booléen par rubrique", en: "One boolean per section" }, { fr: "Seules les rubriques à true restent", en: "Only sections at true remain" }],
        ["CROSS_CHECK", { fr: "meme_evenement · accord · reprise, jusqu'à 8 fois", en: "same event · agreement · copy, up to 8 times" }, { fr: "Lien non rattaché", en: "Link not attached" }],
      ],
      note: {
        fr: "Tous les appels passent par l'API compatible OpenAI de llama-server, avec response_format en json_schema : le modèle ne peut produire que les clés attendues. Le contrôle est fait par le même modèle que la rédaction, d'où les règles déterministes en plus.",
        en: "Every call goes through llama-server's OpenAI-compatible API, with response_format set to json_schema: the model can only produce the expected keys. The checks are made by the same model as the writing, hence the deterministic rules on top.",
      },
    },
    {
      title: { fr: "Données · PostgreSQL chez Supabase", en: "Data · PostgreSQL on Supabase" },
      head: [{ fr: "Table", en: "Table" }, { fr: "Contenu", en: "Contents" }, { fr: "Accès", en: "Access" }],
      mono: [0],
      rows: [
        ["articles · ai_analysis", { fr: "Annonce, fiche, décryptage (jsonb), couverture, importance", en: "Announcement, card, briefing (jsonb), coverage, importance" }, { fr: "Lecture publique · écriture serveur", en: "Public read · server write" }],
        ["sources · signal_watch", { fr: "Sources actives et relevé de chaque collecte", en: "Active sources and each collection's report" }, { fr: "Lecture publique des sources actives", en: "Public read of active sources" }],
        ["article_duplicates", { fr: "Liens regroupés sous une fiche", en: "Links grouped under a card" }, { fr: "Serveur", en: "Server" }],
        ["likes · bookmarks", { fr: "Un J'aime et un favori par compte et par article", en: "One like and one bookmark per account and article" }, { fr: "Chacun ne voit que les siens", en: "Each user sees only their own" }],
        ["signal_like_counts()", { fr: "Totaux par article, sans identifiant de compte", en: "Totals per article, no account identifier" }, { fr: "Fonction ouverte à tous", en: "Function open to all" }],
        ["signal_reports", { fr: "Bugs et idées, sans compte ni appareil enregistré", en: "Bugs and ideas, no account or device recorded" }, { fr: "Écriture libre · lecture par les admins", en: "Open write · admin read" }],
        ["signal_runs", { fr: "Une ligne par collecte réussie", en: "One row per successful collection" }, { fr: "Serveur seulement", en: "Server only" }],
      ],
    },
    {
      title: { fr: "Limites connues", en: "Known limits" },
      head: [{ fr: "Sujet", en: "Topic" }, { fr: "Constat", en: "Finding" }],
      rows: [
        [{ fr: "Petit modèle", en: "Small model" }, { fr: "Un modèle de 1,7 milliard de paramètres se trompe : les textes produits automatiquement peuvent contenir des erreurs, d'où les contrôles et le repli sur la source.", en: "A 1.7-billion-parameter model makes mistakes: generated texts can contain errors, hence the checks and the fallback to the source." }],
        [{ fr: "Auto-contrôle", en: "Self-checking" }, { fr: "Le même modèle rédige et contrôle ; les règles du code couvrent les chiffres, sigles et dates, pas le raisonnement.", en: "The same model writes and checks; the code's rules cover numbers, acronyms and dates, not the reasoning." }],
        [{ fr: "Extraits seulement", en: "Excerpts only" }, { fr: "Le modèle voit un extrait et au plus 1 450 caractères de la page : il peut manquer une reprise ou rapprocher deux annonces distinctes.", en: "The model sees an excerpt and at most 1,450 characters of the page: it can miss a copy or match two distinct announcements." }],
        [{ fr: "Sources ouvertes", en: "Open sources" }, { fr: "Aucun accès payant ou authentifié ; le lecteur X s'arrête en cas de refus ou de limitation.", en: "No paid or authenticated access; the X reader stops on refusal or rate limiting." }],
      ],
    },
  ],
  notes: [
    {
      title: { fr: "Pourquoi un collecteur de secours", en: "Why a backup collector" },
      body: {
        fr: "Le serveur dédié collecte toutes les deux heures. Toutes les 20 minutes, un job GitHub Actions consulte signal_runs : s'il n'y a eu aucune réussite depuis trois heures, quelle que soit la machine, il collecte à son tour, après les tests Python. Le modèle et llama.cpp y sont restaurés depuis le cache d'Actions.",
        en: "The dedicated server collects every two hours. Every 20 minutes, a GitHub Actions job reads signal_runs: if nothing has succeeded for three hours, whichever machine ran it, it collects itself, after the Python tests. The model and llama.cpp are restored there from the Actions cache.",
      },
    },
  ],
  pipeline: {
    stages: [
      { branch: "feat/*", target: { fr: "Pull request", en: "Pull request" } },
      { branch: "main", target: { fr: "Vercel construit le site", en: "Vercel builds the site" } },
      { branch: "Veille Signal", target: { fr: "Collecte si le collecteur change sur main", en: "Collects when the collector changes on main" } },
    ],
    checks: {
      fr: "Vercel ne déploie que main. Les 36 tests Python tournent dans le workflow avant chaque collecte ; les tests du site (Playwright avec Chrome) se lancent en local. Un commit préfixé [archives] republie les corrections éditoriales sans relancer le modèle.",
      en: "Vercel only deploys main. The 36 Python tests run in the workflow before every collection; the site tests (Playwright with Chrome) run locally. A commit prefixed with [archives] republishes editorial fixes without running the model.",
    },
  },
  inventory: [
    {
      group: { fr: "LLM", en: "LLM" },
      rows: [
        { tech: "Qwen3-1.7B (GGUF, Q8_0)", version: "—", role: { fr: "Rédaction, contrôles, doublons, couverture", en: "Writing, checks, duplicates, coverage" } },
        { tech: "llama.cpp · llama-server", version: "b13377", role: { fr: "Inférence sur processeur, API compatible OpenAI", en: "CPU inference, OpenAI-compatible API" } },
      ],
    },
    {
      group: { fr: "Collecteur", en: "Collector" },
      rows: [
        { tech: "Python", version: "3.12", role: { fr: "collect.py, briefing.py, watch.py", en: "collect.py, briefing.py, watch.py" } },
        { tech: "feedparser · beautifulsoup4", version: "6.0 · 4.14", role: { fr: "Flux RSS et Atom, pages HTML, X", en: "RSS and Atom feeds, HTML pages, X" } },
        { tech: "psycopg", version: "3.3", role: { fr: "Écriture PostgreSQL et migrations", en: "PostgreSQL writes and migrations" } },
      ],
    },
    {
      group: { fr: "Site", en: "Site" },
      rows: [
        { tech: "JavaScript, HTML, CSS", version: "—", role: { fr: "Interface sans framework", en: "Framework-free UI" } },
        { tech: "@supabase/supabase-js", version: "2.120", role: { fr: "Connexion, J'aime, favoris, temps réel", en: "Sign-in, likes, bookmarks, real time" } },
        { tech: "esbuild", version: "0.28", role: { fr: "Bundle de sync.js au build", en: "Bundles sync.js at build time" } },
        { tech: "playwright-core", version: "1.55", role: { fr: "Tests du parcours dans Chrome", en: "Journey tests in Chrome" } },
      ],
    },
    {
      group: { fr: "Hébergement", en: "Hosting" },
      rows: [
        { tech: "Vercel", version: "—", role: { fr: "Site statique et fonction mise en cache", en: "Static site and cached function" } },
        { tech: "Supabase", version: "—", role: { fr: "PostgreSQL, Auth (Azure), Realtime", en: "PostgreSQL, Auth (Azure), Realtime" } },
        { tech: "GitHub Actions", version: "ubuntu-24.04", role: { fr: "Collecte de secours", en: "Backup collection" } },
      ],
    },
  ],
};
