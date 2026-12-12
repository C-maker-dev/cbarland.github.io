/**
 * Système de traduction bilingue (Français / Anglais) pour toutes les pages du Portfolio.
 * Persiste le choix dans localStorage et met à jour le DOM sans casser les icônes ni le code.
 */
(function () {
    'use strict';

    const STORAGE_KEY = 'portfolio_lang';

    // Dictionnaire bidirectionnel [fr, en, ...aliasOptionnels]
    const DICTIONARY = [
        // --- Titres d'onglet (<title>) ---
        ['Barland Giorgi Charles | Portfolio Professionnel', 'Barland Giorgi Charles | Professional Portfolio'],
        ['Innovation & Sécurité | Portfolio', 'Innovation & Security | Portfolio'],
        ['Projets & CYBER APP ONLINE', 'Projects & CYBER APP ONLINE'],
        ['Projets & NÉOBANQUE DIGITALE', 'Projects & DIGITAL NEOBANK'],
        ['CV | Barland Giorgi Charles - Développeur & Cybersécurité', 'CV | Barland Giorgi Charles - Cybersecurity Expert'],
        ['Contacter Barland Giorgi Charles | SLAM.dev', 'Contact Barland Giorgi Charles | SLAM.dev'],

        // --- Barre de navigation ---
        ['Accueil', 'Home'],
        ['À propos', 'About'],
        ['Projets', 'Projects'],
        ['CV', 'Resume'],
        ['Contact', 'Contact'],

        // --- Portfolio.html & index.html ---
        ['Portfolio Professionnel', 'Professional Portfolio'],
        ['Passionné de Cybersécurité & Développeur', 'Cybersecurity Enthusiast & Developer'],
        ['En savoir plus', 'Learn more'],
        ['Mon Parcours', 'My Journey'],
        [
            "C'est ici que vous trouverez toutes les informations me concernant, aussi bien en rapport avec mon parcours d'étude, mes diverses compétences, mes atouts et mes qualités, mais aussi mes réalisations et mes projets pour mon avenir !",
            "Here you will find everything about me, including my academic background, my skills, strengths and qualities, as well as my projects and plans for the future!"
        ],
        [
            "Bienvenue dans mon Portfolio ! Vous trouverez ici toutes les informations nécessaires pour connaître mes compétences en matière d'informatique ou autres.",
            "Welcome to my Portfolio! Here you will find all the information you need to discover my skills in computer science and beyond."
        ],
        ['Compétences & Atouts', 'Skills & Strengths'],
        ['Cybersécurité', 'Cybersecurity'],
        [
            "Je suis très intéressé par la cybersécurité et l'étude du hacking éthique.",
            "I am deeply interested in cybersecurity and the study of ethical hacking."
        ],
        ['Codage', 'Coding'],
        [
            "Je connais une multitude de langages de programmation, qui me servent dans mes études.",
            "I know a wide range of programming languages that I use throughout my studies.",
            "Je connais une multitude de langage de programmation, qui me servent dans mes études."
        ],
        ['Formations', 'Training'],
        [
            "Je suis souvent un bon nombre de formations en rapport avec mes études et pour m'améliorer.",
            "I regularly follow training courses related to my studies to continuously improve my skills."
        ],
        ['Portefeuille', 'Portfolio'],
        ['Mes Réalisations', 'My Projects'],
        [
            "Découvrez une sélection de mes derniers travaux et collaborations professionnelles.",
            "Explore a selection of my latest work and professional collaborations."
        ],
        ['Voir Projet', 'View Project'],
        ['Cyber APP', 'Cyber APP'],
        ['Projet 1', 'Project 1'],
        ['Banque moderne', 'Modern Banking'],
        ['Projet 2', 'Project 2'],
        ['Commerce en ligne', 'E-Commerce'],
        ['Projet 3', 'Project 3'],
        ['Innovation & Sécurité', 'Innovation & Security'],
        [
            "Le développement informatique au service de la cybersécurité. Une approche moderne pour un monde numérique sûr. Cliquez pour en savoir plus.",
            "Software development at the service of cybersecurity. A modern approach for a safer digital world. Click to learn more."
        ],
        ["Parcours d'étude", 'Education Path'],
        ['Mon évolution académique au Lycée Laeticia Bonaparte', 'My academic progression at Lycée Laeticia Bonaparte'],
        ['BTS SIO - 1ère année', 'BTS SIO - 1st Year'],
        ['Lycée Laeticia Bonaparte • Validée', 'Lycée Laeticia Bonaparte • Completed'],
        ['Lycée Laeticia Bonaparte • À venir', 'Lycée Laeticia Bonaparte • Upcoming'],
        ['BTS SIO - 2ème année', 'BTS SIO - 2nd Year'],
        ['Lycée Laeticia Bonaparte • En cours', 'Lycée Laeticia Bonaparte • In Progress'],
        ["Poursuite d'études", 'Further Studies'],
        ["Projet d'études • Planifié", 'Academic Plan • Planned'],
        ['Intéressé par mon profil ?', 'Interested in my profile?'],
        [
            "N'hésitez pas à me contacter pour discuter de vos projets ou pour toute opportunité de collaboration.",
            "Feel free to reach out to discuss your projects or any collaboration opportunity."
        ],
        ["Plus d'informations", 'More Information'],
        ['Me contacter', 'Contact Me'],
        [
            "Passionné de Cybersécurité & Développeur. Toujours en quête d'excellence et d'innovation dans le domaine du numérique.",
            "Cybersecurity Enthusiast & Developer. Always striving for excellence and innovation in the digital field.",
            "Cybersecurity Enthusiast & Developer. Toujours en quête d'excellence et d'innovation dans le domaine du numérique."
        ],
        ['Entreprise', 'Company'],
        ['Histoires à succès', 'Success Stories'],
        ['Centre d’aide', 'Help Center'],
        ['Support', 'Support'],
        ['Liens rapides', 'Quick Links'],
        ['Affilié', 'Affiliate'],
        ['Vitrine', 'Showcase'],
        ['Confidentialité', 'Privacy'],
        ['Conditions', 'Terms'],
        ['Suivez-moi', 'Follow Me'],
        ['© 2024 Jadro | Propulsé par Portfolio Professionnel', '© 2024 Jadro | Powered by Professional Portfolio', '© 2024 Jadro | Powered by Portfolio Professionnel'],
        ['Fait avec', 'Made with'],
        ['passion', 'passion'],

        // --- Veille_Innovations.html ---
        ['Le développement informatique au service de la cybersécurité', 'Software development in the service of cybersecurity'],
        [
            "Une plongée approfondie sur la manière dont les pratiques de codage sécurisé et l'architecture logicielle moderne forment le socle de la résilience numérique.",
            "A deep dive into how secure coding practices and modern software architecture form the backbone of digital resilience."
        ],
        ['Présentation du Projet', 'Project Overview'],
        [
            'L\'intersection entre le code pur et la sécurité offensive n\'est pas seulement une nécessité technique, c\'est un art de la conception. "Innovation & Sécurité" explore comment la mise en œuvre de paradigmes de programmation modernes réduit drastiquement la surface d\'attaque globale. Ce projet démontre que la sécurité n\'est pas une couche finale, mais une fondation inhérente au processus de développement.',
            'The intersection of clean code and offensive security is not just a technical necessity—it is a design discipline. "Innovation & Security" explores how modern programming paradigms drastically reduce the overall attack surface. This project shows that security is not a final layer, but an inherent foundation of the development process.'
        ],
        ['Conception Système', 'System Design'],
        ['Veille en direct · Sources fiables vérifiées', 'Live Tech Watch · Verified Trusted Sources'],
        ['Actualités Informatiques & Cybersécurité', 'IT & Cybersecurity News'],
        [
            'Agrégation automatique des derniers articles publiés par des sources informatiques de référence (ANSSI / CERT-FR, Le Monde Informatique, Developpez.com, Korben, Numerama, The Hacker News).',
            'Automatic aggregation of the latest articles published by trusted IT and security sources (ANSSI / CERT-FR, Le Monde Informatique, Developpez.com, Korben, Numerama, The Hacker News).'
        ],
        ['Chargement…', 'Loading…'],
        ['Actualiser', 'Refresh'],
        ['Tout', 'All'],
        ['Développement', 'Development'],
        ['Tech & IT', 'Tech & IT'],
        ['Rechercher (IA, CVE, Linux, cloud…)', 'Search (AI, CVE, Linux, cloud…)'],
        ['Sources :', 'Sources:'],
        ['Aucun article trouvé', 'No articles found'],
        ['Essayez un autre mot-clé ou réinitialisez les filtres.', 'Try another keyword or reset the filters.'],
        ['Réinitialiser / Réessayer', 'Reset / Retry'],
        ["Voir plus d'articles", 'Load more articles'],
        ['Analyse Technique', 'Technical Breakdown'],
        ['Architecture Sécurisée', 'Secure Architecture'],
        [
            "Concevoir des systèmes résilients par défaut. Implémenter les principes Zero-Trust au niveau de la passerelle API et assurer l'isolation des microservices.",
            "Designing systems that are resilient by default. Implementing zero-trust principles at the API gateway level and ensuring microservices isolation."
        ],
        ['Hacking Éthique', 'Ethical Hacking'],
        [
            "Comprendre l'état d'esprit des attaquants pour bâtir de meilleures défenses. Modélisation proactive des menaces et intégration de tests d'intrusion automatisés.",
            "Understanding the mindset of attackers to build better defenses. Proactive threat modeling and automated penetration testing integration."
        ],
        ['Code Robuste', 'Robust Code'],
        [
            "Mise en place de tests et validations rigoureux. Utilisation d'outils d'analyse statique (SAST) pour détecter les vulnérabilités avant le déploiement.",
            "Implementation of rigorous testing and validation. Using static analysis tools (SAST) to identify vulnerabilities before deployment."
        ],
        ['Implémentation', 'Implementation'],
        [
            "Exemple de validation sécurisée des entrées et de gestion d'authentification dans un environnement Node.js.",
            "Example of secure input validation and authentication handling in a Node.js environment."
        ],
        ['Prêt à sécuriser votre prochain projet ?', 'Ready to secure your next project?'],
        ['EXPLORER PLUS DE PROJETS', 'EXPLORE MORE PROJECTS'],
        ["RETOUR À L'ACCUEIL", 'BACK TO HOME'],
        ['© 2024 Portfolio ARCHITECT. TOUS DROITS RÉSERVÉS.', '© 2024 Portfolio ARCHITECT. ALL RIGHTS RESERVED.'],
        ['Visiter la source', 'Visit source'],
        ["Lire l'article complet", 'Read full article'],

        // --- Projet_premier.html ---
        ['Détails & Description du Projet', 'Project Details & Description'],
        ['Cybersécurité & Application', 'Cybersecurity & Application'],
        ["Conception et développement d'une application de cybersécurité.", 'Design and development of a cybersecurity application.'],
        ["Vue d'ensemble", 'Overview'],
        [
            "Ce projet représente une immersion profonde dans le développement d'un logiciel en ligne moderne sur le thème de la cybersécurité. Il s'agit d'une interface dans laquelle l'utilisateur peut avoir accès à un agent chatbot IA, conseiller en cybersécurité en ligne. Cette application présente ainsi d'autres fonctionnalités dont un tableau de sécurité, et une carte de menaces interactive.",
            "This project represents a deep dive into developing a modern online cybersecurity software platform. It provides an interface where users can interact with an AI chatbot acting as an online cybersecurity advisor, alongside additional features including a security dashboard and an interactive threat map."
        ],
        ['Piliers Techniques', 'Technical Pillars'],
        ['Description des langages/logiciels utilisés pour la réalisation du projet', 'Overview of the languages and tools used to build this project'],
        ['Logiciels utilisés', 'Software Used'],
        [
            "Pour le design d'interface du projet logiciel, j'ai utilisé le concepteur graphique Google Stitch. Il s'agit d'une plateforme proposée par Google à cet effet.",
            "For the software UI design, I used the Google Stitch graphic designer, a dedicated design platform offered by Google.",
            "Pour le deisgn d'interface du projet logiciel, j'ai utilisé le concepteur graphique Google Stitch. Il s'agit d'une platfeorme proposé par Google à cet effet."
        ],
        ['Langages utilisés', 'Languages Used'],
        [
            "Pour le développement du projet logiciel, j'ai utilisé le langage HTML avec le CSS et JavaScript.",
            "To develop this software project, I used HTML along with CSS and JavaScript.",
            "Pour le developpement du projet logiciel, j'ai utilisé le langage html avec le CSS et Javascript."
        ],
        ['Mon IDE', 'My IDE'],
        [
            "J'ai utilisé comme IDE Visual Studio Code. Ce dernier étant très populaire et très polyvalent, il m'a permis de développer mon projet logiciel dans de bonnes conditions.",
            "I used Visual Studio Code as my IDE. Highly popular and versatile, it allowed me to develop this software project efficiently.",
            "J'ai utilisé comme IDE, Visual Studio Code. Ce dernier étant très populaire et très polyvalent, il m'a permis de développer mon projet logiciel dans de bonnes conditions."
        ],
        ['Exemple du projet', 'Project Code Sample'],
        ['Voici un extrait de mon code', 'Here is an excerpt of my'],
        ["réalisant la mise en page de la page d'accueil de mon projet.", 'code implementing the homepage layout of my project.'],
        ['Une structure claire et bien organisée', 'A clear and well-organized structure'],
        ["Grâce à l'utilisation de", 'By using'],
        ["j'ai pu organiser mon code de manière claire et hiérarchisée.", 'elements, I structured my code clearly and hierarchically.'],
        ["L'indentation", 'Code Indentation'],
        [
            "L'indentation permet de rendre le code plus lisible et de mieux organiser les différentes parties du code.",
            "Proper indentation makes the code easier to read and keeps its different sections cleanly organized."
        ],
        ['Intelligence au niveau de la programmation', 'Thoughtful Software Design'],
        [
            "L'intelligence au niveau de la programmation est très importante pour pouvoir écrire du code de qualité.",
            "Thoughtful software architecture and logic are essential to writing clean, maintainable, high-quality code."
        ],
        ['Voir les autres projets ?', 'Explore other projects?'],
        ["Découvrez d'autres projets sur mon profil.", 'Discover more projects on my profile.'],
        ['Voir tous les projets', 'View all projects'],
        ["Retour à l'accueil", 'Back to home'],
        ['© 2026 Portfolio Professionnel. TOUS DROITS RÉSERVÉS.', '© 2026 Professional Portfolio. ALL RIGHTS RESERVED.'],

        // --- Projet_second.html ---
        ['NéoBanque & Fintech', 'NeoBank & Fintech'],
        ["Conception et développement d'une application bancaire moderne et futuriste.", 'Design and development of a modern, futuristic banking application.'],
        ['NéoBanque • Tableau de bord', 'NeoBank • Dashboard', 'NéoBanque • Dashboard'],
        ["Lancer l'application", 'Launch Application'],
        ['128.450,00 € • Solde', '€128,450.00 • Balance'],
        [
            "Ce projet représente une immersion approfondie dans la conception d'une plateforme bancaire en ligne de nouvelle génération (NéoBanque) alliant une esthétique futuriste à une expérience utilisateur fluide. L'application propose un tableau de bord financier complet permettant à l'utilisateur de surveiller son solde en temps réel, d'analyser l'historique de ses flux monétaires et d'effectuer des transactions rapides. Elle intègre également un écosystème de services interconnectés : consultation détaillée des transactions, gestion avancée des cartes de paiement physiques et virtuelles, ainsi qu'un module de suivi d'objectifs d'épargne avec jauges de progression dynamiques.",
            "This project is an in-depth exploration of designing a next-generation online banking platform (NeoBank) combining a futuristic aesthetic with a seamless user experience. The app features a complete financial dashboard allowing users to monitor their balance in real time, analyze cash-flow history, and make quick transfers. It also includes an interconnected suite of services: detailed transaction tracking, advanced physical and virtual card management, and a savings goals module with dynamic progress gauges."
        ],
        ['Fintech & Banque', 'Fintech & Banking'],
        ['Gestion Cartes', 'Card Management'],
        ['Épargne & Flux', 'Savings & Cash Flow'],
        ['Design & Glassmorphism', 'Design & Glassmorphism'],
        [
            "Pour l'interface utilisateur, une esthétique dark mode futuriste a été élaborée, intégrant des composants en verre dépoli (glassmorphism), des reflets néon et une typographie épurée adaptée au secteur financier.",
            "For the user interface, a futuristic dark-mode aesthetic was crafted using frosted-glass components (glassmorphism), subtle neon highlights, and clean typography tailored to the financial sector."
        ],
        ['Mode Sombre', 'Dark Mode'],
        ['Langages & Frameworks', 'Languages & Frameworks'],
        [
            "Pour le développement de la plateforme, j'ai utilisé HTML5 avec le framework utilitaire Tailwind CSS pour un rendu réactif et JavaScript pour la gestion des micro-interactions et indicateurs dynamiques.",
            "To build the platform, I used HTML5 with the Tailwind CSS utility framework for responsive layouts, and JavaScript for micro-interactions and dynamic indicators."
        ],
        ['Architecture & Outils', 'Architecture & Tools'],
        [
            "Développé sous Visual Studio Code, le projet adopte une architecture multi-pages bien structurée séparant le tableau de bord principal des modules spécialisés (Transactions, Cartes, Épargne).",
            "Built in Visual Studio Code, the project follows a clean multi-page architecture separating the main dashboard from dedicated modules (Transactions, Cards, Savings)."
        ],
        ['Modularité', 'Modularity'],
        ['réalisant la carte principale du tableau de bord de la NéoBanque.', 'code rendering the main balance card of the NeoBank dashboard.'],
        ['Composants Glassmorphism modernes', 'Modern Glassmorphism Components'],
        ["L'usage de la classe personnalisée", 'Using the custom'],
        [
            "avec flou d'arrière-plan donne une identité visuelle futuriste et premium.",
            "class with backdrop blur creates a futuristic, premium visual identity."
        ],
        ['Hiérarchie visuelle et indicateurs financiers', 'Visual Hierarchy & Financial Indicators'],
        [
            "Mise en valeur claire du solde quantique avec indicateur de tendance positive (+12.4%) et call-to-action néon pour les dépôts rapides.",
            "Clear emphasis on the total balance with a positive trend indicator (+12.4%) and a neon call-to-action for quick deposits."
        ],
        ['Conception réactive et responsive', 'Responsive Design'],
        [
            "Disposition adaptée en Flexbox et CSS Grid garantissant une parfaite ergonomie aussi bien sur mobile que sur grand écran.",
            "Flexible Flexbox and CSS Grid layouts ensuring smooth usability across both mobile devices and large displays."
        ],
        ["Explorer l'application ou les autres projets ?", 'Explore the app or other projects?'],
        [
            "Testez en direct l'interface de la NéoBanque ou découvrez d'autres projets sur mon profil.",
            "Try the NeoBank interface live or discover more projects on my profile."
        ],
        ['Lancer la NéoBanque', 'Launch NeoBank'],

        // --- CV.html ---
        ['Profil Professionnel', 'Professional Profile'],
        ['Futur Développeur Logiciel | Étudiant BTS SIO SLAM', 'Future Software Developer | BTS SIO SLAM Student'],
        [
            "Passionné par le développement logiciel, actuellement en BTS SIO (Services Informatiques aux Organisations) spécialité SLAM. Engagé dans la maîtrise de l'architecture logicielle, du développement d'applications et des solutions métier afin de concevoir des produits numériques robustes et évolutifs.",
            "Dedicated software development enthusiast currently pursuing a BTS SIO (Services Informatiques aux Organisations) specializing in SLAM. Committed to mastering software architecture, application development, and business solutions to build robust and scalable digital products."
        ],
        ['Télécharger le CV', 'Download CV'],
        ['Me recruter', 'Hire Me'],
        ['Parcours Académique', 'Education Journey'],
        ['2027 - Futur', '2027 - Future'],
        ['Diplôme Spécialisé en Développement', 'Specialized Development Degree', 'Specialized Developpement Degree'],
        ["École d'Ingénieurs ou Master", "Engineering School or Master's Program"],
        ['Spécialisation en Data Science et IA', 'Focusing on Data Science and AI'],
        ['2026 - Présent', '2026 - Present'],
        ['Lycée Laeticia Bonaparte - BTS SIO 2ème année', 'Lycée Laeticia Bonaparte - BTS SIO 2nd Year'],
        ['Actuel', 'Current'],
        [
            'Spécialisation SLAM (Solutions Logicielles et Applications Métier).',
            'Specialization in SLAM (Solutions Logicielles et Applications Métier).'
        ],
        ['Programmation Orientée Objet', 'Object-Oriented Programming'],
        ['Gestion de Bases de Données (SQL/NoSQL)', 'Database Management (SQL/NoSQL)'],
        ["Développement d'Applications Mobiles", 'Mobile Application Development'],
        ['Sécurité des Applications Web', 'Web Application Security'],
        ['Lycée Laeticia Bonaparte - BTS SIO 1ère année', 'Lycée Laeticia Bonaparte - BTS SIO 1st Year'],
        ['Expertise Technique', 'Technical Expertise'],
        ['Programmation', 'Programming'],
        ['Développement Logiciel & Architecture', 'Software Dev & Architecture'],
        ['Git / Gestion de versions', 'Git / Version Control'],
        ['Patrons de conception (Design Patterns)', 'Design Patterns'],
        ['Méthodologies Agiles', 'Agile Methodologies'],
        ['API REST', 'REST APIs'],
        ['Modélisation de Bases de Données', 'Database Modeling'],
        ['Certifications & Formations', 'Certifications & Training'],
        [
            "MOOC complet sur les fondamentaux de la sécurité informatique et les bonnes pratiques en entreprise.",
            "Comprehensive MOOC on IT security basics and best practices in corporate environments."
        ],
        ['Cisco Networking Basics', 'Cisco Networking Basics'],
        [
            "Certification fondamentale portant sur le routage, la commutation et les architectures réseau.",
            "Foundational certificate for understanding routing, switching, and network architectures."
        ],
        [
            "Certification reconnue mondialement sur la valeur de l'analyse de données dans la prise de décision.",
            "Organizations all over the world recognize the value of analytics in data-driven decision making."
        ],
        ['Langues', 'Languages'],
        ['Français', 'French'],
        ['Langue maternelle', 'Native'],
        ['Anglais', 'English'],
        ['B2 - Professionnel', 'B2 - Professional'],
        ["Centres d'intérêt", 'Interests'],
        ['Lecture', 'Books Reading'],
        ['Musculation', 'Weightlifting'],
        ['Défis Algorithmiques', 'Algorithmic Challenges'],
        ['Veille Technologique', 'Tech Exploration'],
        ['Construire un avenir sécurisé, un octet à la fois.', 'Building a secure future, one byte at a time.'],
        [
            "© 2024 Barland Giorgi Charles. Tous droits réservés. Conçu pour l'excellence en développement logiciel.",
            "© 2024 Barland Giorgi Charles. All Rights Reserved. Designed for Excellence in Software Development."
        ],

        // --- Contact.html ---
        ['Disponible pour stages & collaborations', 'Available for internships & collaborations'],
        ['Démarrer une conversation.', 'Start a Conversation.'],
        [
            "Axé sur la conception de solutions logicielles de haute précision et d'applications robustes. Que vous ayez un projet précis en tête ou souhaitiez explorer une collaboration, je suis prêt à apporter mon exigence technique à votre équipe.",
            "Focused on crafting high-precision software solutions and robust applications. Whether you have a specific project in mind or just want to explore a potential collaboration, I'm ready to bring technical excellence to your team."
        ],
        ['E-mail', 'Email'],
        ['Localisation', 'Location'],
        ['Ajaccio, France', 'Ajaccio, FR'],
        ['Envoyer un message', 'Send a Message'],
        ['NOM', 'NAME'],
        ['Entrez votre nom complet', 'Enter your full name'],
        ['ADRESSE E-MAIL', 'EMAIL ADDRESS'],
        ['exemple@domaine.com', 'example@domain.com'],
        ['SUJET', 'SUBJECT'],
        ['Collaboration projet, stage...', 'Project collaboration, internship...'],
        ['MESSAGE', 'MESSAGE'],
        ['Comment puis-je vous aider ?', 'How can I help you?'],
        ['Envoyer le message', 'Send Message'],
        ['Réseaux Sociaux', 'Social Pulse'],
        ['DISPONIBILITÉ', 'WORK STATUS'],
        ['Disponible pour de nouveaux projets', 'Ready for Q3 Projects'],
        [
            "Réponse généralement sous 24 heures. Spécialisé en développement full-stack et architectures SLAM.",
            "Typically responds within 24 hours. Specialized in full-stack development and SLAM architectures."
        ],
        ['© 2024 Portfolio Développeur SLAM. Conçu avec précision.', '© 2024 SLAM Developer Portfolio. Built with precision.']
    ];

    // Construire la table de correspondance rapide (texte normalisé -> { fr, en })
    const lookup = new Map();
    function normalize(str) {
        return String(str || '').replace(/\s+/g, ' ').trim();
    }

    for (const entry of DICTIONARY) {
        const [fr, en, ...aliases] = entry;
        const record = { fr, en };
        for (const variant of [fr, en, ...aliases]) {
            const key = normalize(variant);
            if (key && !lookup.has(key)) {
                lookup.set(key, record);
            }
        }
    }

    // Stockage des correspondances détectées sur le DOM (permet des allers-retours FR <-> EN sans perte)
    const nodeBindings = new WeakMap();
    const attrBindings = new WeakMap();
    let titleRecord = null;
    let currentLang = 'fr';

    const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'PRE', 'CODE', 'SVG', 'TEXTAREA']);

    function shouldSkipElement(el) {
        if (!el || el.nodeType !== 1) return false;
        if (SKIP_TAGS.has(el.tagName)) return true;
        if (el.hasAttribute('data-no-translate')) return true;
        if (el.classList && el.classList.contains('material-symbols-outlined')) return true;
        return false;
    }

    function applyTextWithPadding(original, translated) {
        const lead = original.match(/^\s*/)[0];
        const trail = original.match(/\s*$/)[0];
        return lead + translated + trail;
    }

    function scanAndTranslate(root, lang) {
        if (!root) return;

        // 1. Parcourir les nœuds texte
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
            acceptNode(node) {
                let parent = node.parentElement;
                while (parent) {
                    if (shouldSkipElement(parent)) return NodeFilter.FILTER_REJECT;
                    parent = parent.parentElement;
                }
                return node.nodeValue && node.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
            }
        });

        const textNodes = [];
        let n;
        while ((n = walker.nextNode())) {
            textNodes.push(n);
        }

        for (const textNode of textNodes) {
            let record = nodeBindings.get(textNode);
            if (!record) {
                const key = normalize(textNode.nodeValue);
                record = lookup.get(key);
                if (record) {
                    nodeBindings.set(textNode, record);
                }
            }
            if (record) {
                const target = record[lang];
                if (target) {
                    textNode.nodeValue = applyTextWithPadding(textNode.nodeValue, target);
                }
            }
        }

        // 2. Parcourir les attributs (placeholder)
        const elementsWithPlaceholder = root.querySelectorAll ? root.querySelectorAll('[placeholder]') : [];
        elementsWithPlaceholder.forEach(el => {
            if (el.hasAttribute('data-no-translate')) return;
            let map = attrBindings.get(el);
            if (!map) {
                map = {};
                attrBindings.set(el, map);
            }
            if (!map.placeholder) {
                const rec = lookup.get(normalize(el.getAttribute('placeholder')));
                if (rec) map.placeholder = rec;
            }
            if (map.placeholder && map.placeholder[lang]) {
                el.setAttribute('placeholder', map.placeholder[lang]);
            }
        });
    }

    function updateSwitcherUI(lang) {
        document.querySelectorAll('[data-set-lang]').forEach(btn => {
            const btnLang = btn.getAttribute('data-set-lang');
            const isActive = btnLang === lang;
            btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
            if (isActive) {
                btn.className = 'px-2 py-1 rounded-lg text-xs font-bold transition-all bg-primary text-white shadow-sm';
            } else {
                btn.className = 'px-2 py-1 rounded-lg text-xs font-bold transition-all text-on-surface-variant hover:text-primary';
            }
        });
    }

    function applyLanguage(lang, persist = true) {
        const nextLang = lang === 'en' ? 'en' : 'fr';
        currentLang = nextLang;

        if (persist) {
            try {
                localStorage.setItem(STORAGE_KEY, nextLang);
            } catch {
                // Ignorer si localStorage est indisponible
            }
        }

        document.documentElement.setAttribute('lang', nextLang);

        // Titre de la page
        if (!titleRecord) {
            titleRecord = lookup.get(normalize(document.title)) || null;
        }
        if (titleRecord && titleRecord[nextLang]) {
            document.title = titleRecord[nextLang];
        }

        // Traduire le corps
        scanAndTranslate(document.body, nextLang);

        // Mettre à jour l'état visuel du sélecteur FR / EN
        updateSwitcherUI(nextLang);

        // Notifier les composants dynamiques (ex: veille-news.js)
        window.dispatchEvent(new CustomEvent('portfolio:langchange', { detail: { lang: nextLang } }));
    }

    function getSavedLang() {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (saved === 'fr' || saved === 'en') return saved;
        } catch {
            // Ignorer
        }
        return 'fr';
    }

    function init() {
        // Brancher les boutons FR / EN
        document.querySelectorAll('[data-set-lang]').forEach(btn => {
            btn.addEventListener('click', () => {
                const target = btn.getAttribute('data-set-lang');
                if (target === 'fr' || target === 'en') {
                    applyLanguage(target, true);
                }
            });
        });

        // Appliquer la langue mémorisée (Français par défaut)
        applyLanguage(getSavedLang(), false);
    }

    // API globale pour les scripts dynamiques
    window.PortfolioI18n = {
        getLang: () => currentLang,
        setLang: (lang) => applyLanguage(lang, true),
        toggleLang: () => applyLanguage(currentLang === 'fr' ? 'en' : 'fr', true),
        translateElement: (el) => scanAndTranslate(el, currentLang)
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
