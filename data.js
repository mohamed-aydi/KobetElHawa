/**
 * KobetElHawa — Base de données technique structurée
 * Sources : Cahier des charges CED ENIT 8.0, Rapport préliminaire (Mars 2019), Étude technique (Déc. 2026)
 */

const PROJECT_DATA = {
  timeline: [
    {
      year: "1890",
      image: "t1.jpg",
      title: "Palais estival des Beys de Tunis",
      phase: "Structure d'origine",
      description: "Édifiée sur la corniche de La Marsa par l'architecte François-Xavier Benoît, Koubet El Haoua est posée en pleine mer sur une forêt de pilotis. Réservée à l'origine au bain des femmes du bey, elle est reliée à la rive par une passerelle alors découverte."
    },
    {
      year: "1920–1962",
      image: "t2.jpg",
      title: "Transformation en rotonde",
      phase: "Stratification 2",
      description: "La charpente en bois initiale se transforme progressivement en rotonde maçonnée et béton armé sur les mêmes bases structurelles. L'édifice devient le célèbre Casino de La Marsa dès les années 1950."
    },
    {
      year: "1975",
      image: "t3.jpg",
      title: "Espace de fêtes et mariages",
      phase: "Reconversion",
      description: "L'édifice change de vocation pour accueillir des cérémonies et réceptions, entraînant les premiers aménagements intérieurs et une intensification des charges d'exploitation."
    },
    {
      year: "2000–2012",
      image: "t5.jpg",
      title: "Café-restaurant & extensions anarchiques",
      phase: "Stratification 3",
      description: "Reconversion en haut lieu de restauration avec bar aux étages. Ajout d'un plancher intermédiaire au Niveau 1 (hauteur 2,18 m), couverture complète de la passerelle et constructions anarchiques en terrasse Ouest faussant la symétrie axiale."
    },
    {
      year: "2018–2019",
      image: "t6.jpg",
      title: "Abandon & Rapport d'études préliminaires",
      phase: "Diagnostic initial",
      description: "Fermeture de l'espace. Le rapport préliminaire de mars 2019 relève une corrosion avancée des 76 pilotis au niveau de l'eau, l'éclatement du béton de la dalle basse et la dégradation rapide d'un renfort métallique inadapté au milieu marin."
    },
    {
      year: "2026",
      image: "f3.jpg",
      title: "Évacuation & Défi CED ENIT 8.0",
      phase: "Urgence patrimoniale",
      description: "En mai 2026, une évacuation complète est ordonnée suite à une expertise judiciaire. La compétition CED ENIT 8.0 mobilise les futurs ingénieurs pour concevoir une réhabilitation durable sans démolir ce joyau néo-mauresque."
    }
  ],

  specs: [
    { element: "Fondations", construction: "76 pilotis cylindriques en béton armé, semelles dans le sable", dimensions: "Implantation en pleine mer (zone de marnage)" },
    { element: "Passerelle", construction: "Béton armé, couverte ultérieurement", dimensions: "21,57 × 3,12 m (22,6 × 3,0 m relevé 2019)" },
    { element: "Niveau 0 (RDC)", construction: "Dalle BA : hall, espace principal, restaurant, cuisine", dimensions: "Principal 215 m² (h 2,58 m) · Cuisine 70 m² (h 3,45 m)" },
    { element: "El Kobba", construction: "Coupole en plein cintre, croissant & étoile à 5 branches", dimensions: "Ø 4,16 m en plan" },
    { element: "Niveau 1", construction: "Plancher rajouté dans les dernières décennies", dimensions: "165 m² · Hsp 2,18 m (non réglementaire)" },
    { element: "Niveau 2", construction: "Plancher d'origine ; toiture tuiles sur charpente bois + poteaux BA", dimensions: "170 m² espace principal" },
    { element: "Terrasses", construction: "Sud-Est carrelée (bon état) ; Ouest sans étanchéité + locaux parasites", dimensions: "93 m² (Sud-Est) · Terrasse Ouest à assainir" },
    { element: "Renfort existant", construction: "Structure métallique rajoutée sous la dalle basse", dimensions: "Fortement corrodée (acier inadapté au milieu marin)" },
    { element: "Ensemble", construction: "Style architectural néo-mauresque", dimensions: "1 305 m² utiles · Emprise 23,76 × 28,74 m (50,31 m total)" }
  ],

  pathologies: [
    {
      id: "P1",
      zone: "fondations",
      zoneLabel: "Fondations & 76 Pilotis",
      title: "Corrosion sévère des armatures en zone de marnage",
      risk: "critique",
      constat: "Fissuration longitudinale, délamination, éclatement du béton d'enrobage et aciers apparents fortement oxydés au voisinage du niveau de la mer.",
      mecanisme: "Pénétration des ions chlorure (Cl⁻) issus de l'eau de mer et cycles mouillage/séchage détruisant la couche passive. Le gonflement des oxydes fait éclater l'enrobage.",
      consequence: "Perte directe de section résistante des aciers, rupture d'adhérence acier-béton et réduction critique de la capacité portante (interaction N–M)."
    },
    {
      id: "P2",
      zone: "fondations",
      zoneLabel: "Fondations & 76 Pilotis",
      title: "Risque d'affouillement marin et déchaussement des semelles",
      risk: "eleve",
      constat: "Pilotis fondés par semelles dans le sable marin soumis à la houle et aux courants côtiers ; soupçons de mouvements et tassements locaux.",
      mecanisme: "Mobilisation des sédiments marins autour des semelles réduisant le confinement latéral et augmentant la longueur libre de flambement des pieux.",
      consequence: "Instabilité locale ou globale, rotations d'appuis et redistribution anormale des efforts dans la superstructure (à confirmer par bathymétrie)."
    },
    {
      id: "P3",
      photo: "p2.jpg",
      zone: "rdc",
      zoneLabel: "Niveau 0 — Plancher Bas & Renfort",
      title: "Corrosion avancée du renfort métallique sous dalle",
      risk: "critique",
      constat: "Structure métallique ajoutée en sous-face pour consolider la dalle fortement rouillée, feuilletée et dégradée.",
      mecanisme: "Exposition directe d'un acier non protégé aux embruns marins et à la saturation saline (ambiance XS3/C5M).",
      consequence: "Perte rapide de fonction porteuse du renfort provisoire ; solution non pérenne devant être remplacée."
    },
    {
      id: "P4",
      photo: "p1.jpg",
      zone: "rdc",
      zoneLabel: "Niveau 0 — Espace Principal & Cuisine",
      title: "Éclatement du plancher bas, irrégularités et infiltrations",
      risk: "eleve",
      constat: "Affaissements/gonflements localisés du sol, épaufrures et ferraillage apparent en sous-face, cloques de peinture au plafond, moisissures en cuisine (70 m²).",
      mecanisme: "Attaque par chlorures, porosité du béton, absence d'étanchéité supérieure et réseaux d'eaux usées/électricité vétustes.",
      consequence: "Réduction de la rigidité en flexion/cisaillement des dalles, insalubrité et risque sécuritaire électrique."
    },
    {
      id: "P5",
      zone: "passerelle",
      zoneLabel: "Passerelle d'accès (21,57 m)",
      title: "Béton éclaté et armatures apparentes sur la passerelle",
      risk: "eleve",
      constat: "Dégradation structurelle localisée malgré des ajouts récents ; espace sombre, allèges hautes masquant la vue sur mer.",
      mecanisme: "Carbonatation combinée aux embruns marins (vents dominants Nord-Ouest/Nord) sur un enrobage insuffisant.",
      consequence: "Dégradation progressive de l'unique accès reliant la corniche à l'ouvrage et altération de la qualité spatiale."
    },
    {
      id: "P6",
      zone: "r1",
      zoneLabel: "Niveau 1 — Plancher rajouté (165 m²)",
      title: "Fissurations structurelles et surcharge non d'origine",
      risk: "eleve",
      constat: "Fissures sur éléments porteurs, aciers apparents, enduit plafond décollé, hauteur sous plafond de 2,18 m non réglementaire.",
      mecanisme: "Ajout tardif d'un plancher intermédiaire alourdissant la descente de charges sur des fondations anciennes déjà affaiblies.",
      consequence: "Surcharge permanente sur les pilotis existants et inconfort fonctionnel (absence de ventilation et d'éclairage naturel adapté)."
    },
    {
      id: "P7",
      zone: "r2",
      zoneLabel: "Niveau 2 & Terrasse Ouest",
      title: "Absence d'étanchéité, charpente bois altérée & extensions parasites",
      risk: "moyen",
      constat: "Terrasse Ouest sans isolation ni étanchéité (infiltrations jusqu'à El Kobba), tuiles cassées, charpente bois endommagée, locaux anarchiques (vestiaires, WC, cage escalier service).",
      mecanisme: "Eaux pluviales infiltrées par simple forme de pente, manque d'entretien et surcharges anarchiques.",
      consequence: "Dégradation continue des plafonds inférieurs (El Kobba) et dénaturation de la symétrie architecturale."
    },
    {
      id: "P8",
      zone: "kobba",
      zoneLabel: "El Kobba (Coupole Ø 4,16 m)",
      title: "Cloques d'humidité et décollement d'enduit intérieur",
      risk: "faible",
      constat: "Décollement de peinture et traces d'humidité à l'intrados de la coupole emblématique nécessitant un rafraîchissement.",
      mecanisme: "Infiltrations d'eaux pluviales provenant de la terrasse Ouest non étanchée adjacente.",
      consequence: "Atteinte esthétique et patrimoniale réversible dès la reprise complète de l'étanchéité supérieure."
    }
  ],

  investigations: [
    { id: "inv1", category: "Sécurité & Archives", label: "Sécurisation du périmètre, collecte des plans d'origine et du rapport judiciaire 2026" },
    { id: "inv2", category: "Béton & Acier", label: "Carottages béton (fck), profondeur de carbonatation et profils de chlorures (Cl⁻)" },
    { id: "inv3", category: "Auscultation", label: "Pachomètre (enrobage), potentiel de corrosion et mesure directe du diamètre résiduel des aciers" },
    { id: "inv4", category: "Milieu Marin", label: "Inspection subaquatique (plongeurs/ROV) des 76 pilotis et relevé bathymétrique anti-affouillement" },
    { id: "inv5", category: "Géotechnique", label: "Sondages carottés, essais pressiométriques/pénétrométriques pour dimensionner les micropieux" },
    { id: "inv6", category: "Instrumentation", label: "Pose de fissuromètres et repères topographiques pour vérifier l'activité des mouvements" }
  ],

  variants: [
    {
      id: "HYB",
      code: "Solution ENIS",
      name: "Solution Hybride : Chemisage BA + Micropieux",
      recommended: true,
      objective: "Combiner la reprise en sous-œuvre profonde par micropieux (transfert des charges) et le chemisage BA marin des pilotis conservables.",
      strength: "Sécurité maximale sans démolition, durabilité marine à démontrer par le calcul, préservation de la silhouette historique sur pilotis.",
      limit: "Exige un phasage rigoureux, un bétonnage anti-délavage et des essais de chargement préalables sur micropieux.",
      scores: { securite: 96, durabilite: 94, faisabilite: 82, cout: 70, patrimoine: 92 }
    },
    {
      id: "A",
      code: "Variante A",
      name: "Conservation et réparation localisée existante",
      recommended: false,
      objective: "Purger le béton dégradé, passiver les aciers et reconstituer l'enrobage des pilotis existants.",
      strength: "Intervention moins intrusive et coût initial modéré ; conserve le système d'origine.",
      limit: "Insuffisante si les pertes de section d'acier ou la capacité géotechnique des semelles sont compromises.",
      scores: { securite: 52, durabilite: 55, faisabilite: 88, cout: 92, patrimoine: 95 }
    },
    {
      id: "B",
      code: "Variante B",
      name: "Agrandissement ou renforcement des semelles",
      recommended: false,
      objective: "Augmenter la surface d'appui dans le sable pour réduire la contrainte moyenne au sol.",
      strength: "Améliore la portance superficielle et réduit les tassements si le sol est compétent.",
      limit: "Excavation sous-marine délicate, risque de décompression du sable et maîtrise de l'eau complexe.",
      scores: { securite: 64, durabilite: 65, faisabilite: 45, cout: 68, patrimoine: 78 }
    },
    {
      id: "C",
      code: "Variante C",
      name: "Reprise en sous-œuvre par micropieux seuls",
      recommended: false,
      objective: "Forer et injecter des micropieux armés transférant les charges vers les couches profondes compétentes.",
      strength: "Très efficace en reprise en sous-œuvre sous faible gabarit ; limite fortement les tassements.",
      limit: "Nécessite des longrines de transfert et laisse les anciens pilotis se dégrader sans traitement de protection.",
      scores: { securite: 88, durabilite: 84, faisabilite: 80, cout: 74, patrimoine: 85 }
    },
    {
      id: "D",
      code: "Variante D",
      name: "Création de nouveaux pieux de gros diamètre",
      recommended: false,
      objective: "Réaliser de nouveaux pieux reliés à des chevêtres pour reprendre tout ou partie des charges.",
      strength: "Très forte capacité portante unitaire et bonne résistance aux efforts horizontaux de la houle.",
      limit: "Engins lourds difficiles à mobiliser en site maritime contraint, vibrations élevées et coût important.",
      scores: { securite: 90, durabilite: 88, faisabilite: 48, cout: 45, patrimoine: 62 }
    },
    {
      id: "E",
      code: "Variante E",
      name: "Système de fondation indépendant (porte-à-faux / cadres)",
      recommended: false,
      objective: "Créer une structure porteuse secondaire reprenant les charges tout en déchargeant l'existant.",
      strength: "Isole les éléments historiques fragiles des sollicitations principales.",
      limit: "Transfert de charge très complexe, risques de déplacements différentiels et impact visuel sous l'édifice.",
      scores: { securite: 84, durabilite: 82, faisabilite: 52, cout: 48, patrimoine: 65 }
    },
    {
      id: "F",
      code: "Variante F",
      name: "Amélioration du sol (Jet-Grouting / Injections)",
      recommended: false,
      objective: "Consolider les sables sous les semelles par injections de perméation ou colonnes jet-grouting.",
      strength: "Traitement localisé possible sans modifier la géométrie apparente des pilotis.",
      limit: "Très sensible à la granulométrie, risque de soulèvement de l'ouvrage et ne répare pas les pieux corrodés.",
      scores: { securite: 62, durabilite: 66, faisabilite: 58, cout: 60, patrimoine: 86 }
    },
    {
      id: "G",
      code: "Variante G",
      name: "Protection contre l'affouillement (Enrochements / Matelas)",
      recommended: false,
      objective: "Stabiliser le fond marin autour des semelles contre l'érosion des courants et de la houle.",
      strength: "Complément indispensable pour bloquer l'érosion locale des sables.",
      limit: "Ne renforce pas structurellement les pieux endommagés ; doit être couplée à une autre variante.",
      scores: { securite: 40, durabilite: 75, faisabilite: 85, cout: 88, patrimoine: 80 }
    },
    {
      id: "H",
      code: "Variante H",
      name: "Remplacement partiel ou complet des fondations",
      recommended: false,
      objective: "Substituer les fondations défaillantes sous étaiement lourd et vérinage de la superstructure.",
      strength: "Remise à neuf intégrale si l'état résiduel rend toute conservation impossible.",
      limit: "Très intrusif, phasage d'étaiement maritime risqué, coût très élevé et fort impact patrimonial.",
      scores: { securite: 86, durabilite: 92, faisabilite: 35, cout: 30, patrimoine: 40 }
    }
  ],

  workPhases: [
    {
      num: "01",
      title: "Sécurisation & Dépose sélective",
      duration: "Semaines 1–3",
      details: "Périmètre de sécurité maritime, étaiement provisoire des zones critiques, démolition des constructions anarchiques de la Terrasse Ouest (allègement des charges permanentes) et dépose du renfort métallique corrodé."
    },
    {
      num: "02",
      title: "Investigations & Essais de convenance",
      duration: "Semaines 4–6",
      details: "Relevés bathymétriques, sondages géotechniques complémentaires, auscultation des 76 pilotis et réalisation d'un micropieu d'essai instrumenté (essai de chargement préalable)."
    },
    {
      num: "03",
      title: "Reprise en sous-œuvre par Micropieux",
      duration: "Semaines 7–14",
      details: "Forage depuis plateforme sécurisée, mise en place d'armatures haute durabilité (protection anti-corrosion / gaine PEHD), injection de coulis sous pression (Type III/IV) et réalisation des longrines/chevêtres de transfert en béton C40/50 XS3."
    },
    {
      num: "04",
      title: "Chemisage BA marin des pilotis conservés",
      duration: "Semaines 11–18",
      details: "Hydrodémolition du béton pollué aux chlorures, sablage/passivation des aciers, pose de connecteurs scellés et armatures inox/galvanisées, coffrage étanche et bétonnage anti-délavage (enrobage ≥ 55 mm) + protection cathodique galvanique."
    },
    {
      num: "05",
      title: "Réhabilitation Superstructure & Valorisation",
      duration: "Semaines 19–26",
      details: "Réparation du plancher bas, étanchéité complète de la Terrasse Ouest, réfection de la charpente bois/toiture, ouverture panoramique de la passerelle avec menuiseries marine aluminium anodisé, restauration d'El Kobba."
    },
    {
      num: "06",
      title: "Réception, Protection Anti-Affouillement & Suivi",
      duration: "Semaines 27–30",
      details: "Pose de matelas anti-affouillement si requis par la bathymétrie, essais de réception, dossier de récolement BIM et mise en service du monitoring (capteurs de corrosion, inclinomètres et fissuromètres)."
    }
  ],

  jurySlides: [
    {
      phase: "Phase 1 · 10 points",
      timeAlloc: "1 min 30",
      title: "Présentation & État des Lieux de Kobbet El Hawa",
      subtitle: "Un patrimoine néo-mauresque unique posé en pleine mer depuis 1890",
      points: [
        "Édifice emblématique de La Marsa (1 305 m² utiles, emprise 23,76 × 28,74 m) relié à la rive par une passerelle de 21,57 × 3,12 m.",
        "Système porteur singulier : 76 pilotis cylindriques en béton armé fondés par semelles dans le sable marin.",
        "Stratification historique (1890 → 1920 → 2000–2012) ayant ajouté des surcharges anarchiques (plancher Niveau 1, locaux en Terrasse Ouest).",
        "Urgence avérée : dégradation continue documentée dès 2019 et évacuation complète ordonnée en mai 2026."
      ],
      tip: "Conseil orateur : Posez le contexte patrimonial et l'urgence structurelle avec des chiffres précis (76 pilotis, 1 305 m², 1890)."
    },
    {
      phase: "Phase 2 · 15 points",
      timeAlloc: "2 min 00",
      title: "Diagnostic & Analyse des Pathologies",
      subtitle: "Une dégradation dominée par les chlorures marins et la surcharge",
      points: [
        "Risque CRITIQUE sur les pilotis (zone de marnage) : pénétration des chlorures (Cl⁻), gonflement des oxydes, éclatement de l'enrobage et perte de section d'acier.",
        "Risque CRITIQUE sur le renfort métallique sous dalle : acier totalement inadapté au milieu marin XS3.",
        "Risques ÉLEVÉS : fissures et épaufrures du plancher bas, surcharge du Niveau 1 (Hsp 2,18 m) et altération de la passerelle.",
        "Programme d'investigations préalable indispensable : carottages, profils Cl⁻, pachomètre, bathymétrie anti-affouillement et sondages géotechniques."
      ],
      tip: "Conseil orateur : Insistez sur la chaîne rigoureuse Constat → Mécanisme → Conséquence → Risque (sans présumer des causes sans essais)."
    },
    {
      phase: "Phase 3 · 20 points",
      timeAlloc: "2 min 00",
      title: "Comparaison Multicritère & Choix de la Solution",
      subtitle: "Pourquoi retenir la solution hybride Chemisage BA + Micropieux",
      points: [
        "Analyse comparée des 8 variantes (A à H) selon 5 critères : Sécurité, Durabilité marine, Faisabilité, Coût et Patrimoine.",
        "La réparation simple (Var. A) ne garantit pas la portance profonde ; le remplacement complet (Var. H) est trop intrusif et coûteux.",
        "Solution retenue par l'équipe ENIS : Reprise en sous-œuvre par Micropieux (Var. C) + Chemisage BA marin des pilotis conservables.",
        "Synergie technique : les micropieux transfèrent les charges (N_Ed, M_Ed, V_Ed) vers les couches compétentes, tandis que le chemisage protège durablement la forêt de pilotis."
      ],
      tip: "Conseil orateur : Utilisez le simulateur interactif si le jury pose une question sur la sensibilité au coût ou à la faisabilité."
    },
    {
      phase: "Phase 4 · 35 points",
      timeAlloc: "3 min 30",
      title: "Conception Technique, Phasage & Valorisation",
      subtitle: "Ingénierie marine conforme Eurocodes (EN 1992, EN 1997, EN 1504)",
      points: [
        "Micropieux forés-injectés (armature protégée contre la corrosion marine) reliés par longrines de transfert en béton C40/50 classe d'exposition XS3 (ciment HRS).",
        "Chemisage BA des pilotis : hydrodémolition, connecteurs scellés, bétonnage anti-délavage, enrobage ≥ 55 mm et anodes sacrificielles.",
        "Valorisation architecturale : démolition des locaux parasites en Terrasse Ouest (allègement), étanchéité complète, réouverture vitrée de la passerelle sur la mer et restauration d'El Kobba.",
        "Phasage en 6 étapes sur ~30 semaines avec contrôle qualité strict (essais de chargement, contrôle d'injection) et monitoring post-travaux."
      ],
      tip: "Conseil orateur : C'est la phase la plus pondérée (35 pts). Montrez la maquette 3D (État Actuel vs Solution) et la coupe technique."
    },
    {
      phase: "Phase 5 · 20 points",
      timeAlloc: "1 min 00",
      title: "Conclusion & Perspectives de Sauvegarde",
      subtitle: "Redonner vie à Kobbet El Hawa durablement",
      points: [
        "Une réponse technique réaliste, phasée et respectueuse des principes ICOMOS de conservation patrimoniale.",
        "Zéro démolition de l'édifice historique tout en garantissant la sécurité ELU/ELS des usagers.",
        "Plan de surveillance instrumentée assurant une maintenance préventive maîtrisée en milieu marin.",
        "Merci au Jury du CED ENIT 8.0 — Nous sommes à votre disposition pour vos questions."
      ],
      tip: "Conseil orateur : Terminez avant la fin du chrono (10:00) et invitez le jury à tester la vue 3D ou le simulateur."
    }
  ]
};
