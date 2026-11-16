# ATOM Store — Audit fonctionnel et UX/UI, version 1.2

Audit du 15 novembre 2026. Projet : https://atom-store-pi.vercel.app. Source : dépôt privé contactvelorasolution-code/atom-store.

## Périmètre et niveau de vérification

Lecture du code frontend, du SQL métier, des contraintes et permissions, des scripts de migration, de la configuration Vercel et des avis de sécurité Supabase. Les améliorations ci-dessous sont implémentées; les migrations et le service de création de comptes sont déployés. La compilation et le statut du déploiement sont contrôlés.

À la demande précédente de l’utilisateur, **pas de suite de tests, de scénario de vente, de création de compte fictif, d’essai d’impression ou d’inspection visuelle navigateur**. « Présent » signifie implémenté dans le code; cela ne signifie pas qu’un parcours métier a été validé de bout en bout. Aucun stock ni paiement n’a été modifié pour réaliser cet audit.

## Résultat principal

Le socle couvre une boutique informatique avec stock, réservations, ventes, livraisons, paiements partiels, dépenses et marge brute. Les contrôles sensibles sont dans PostgreSQL. Le passage à une équipe est amélioré par la création de comptes dans l’application. Pour une gestion quotidienne complète, les priorités suivantes sont la clôture de caisse, les retours partiels, l’inventaire groupé et les achats structurés.

## Correctifs et améliorations de cette livraison

| Constat | Conséquence | Traitement 1.2 |
|---|---|---|
| Un rafraîchissement initial pouvait ne pas rendre l’écran si le focus restait dans le formulaire de connexion | Connexion réussie côté Auth mais écran restant sur le login | Premier rendu forcé après chargement initial, sans écraser une saisie en cours dans les pages métier |
| La création d’utilisateur exigeait un compte créé manuellement dans Supabase puis un UID | Impossible pour un administrateur non technique de créer un autre administrateur | Formulaire nom/e-mail/rôle/mot de passe, service serveur contrôlé, création Auth et profil |
| Les anciens textes étaient trop petits sur mobile, parfois 8–10 px | Lecture pénible, hiérarchie faible | Texte et légendes agrandis, contrastes revus, KPI et tableaux harmonisés |
| Certains boutons étaient très compacts | Mauvaises manipulations sur téléphone | Principales actions et champs autour de 44–48 px, navigation inférieure plus espacée |
| Les actions de stock étaient après les longues statistiques | Entrées et inventaires difficiles à retrouver | Raccourcis replacés avant les graphiques |
| Pas de filtre métier rapide sur les commandes | Recherche visuelle trop lente | Filtres Toutes / À livrer / À encaisser / Livrées / Annulées, sur la page de données chargée |
| Les mots de passe étaient difficiles à relire | Erreurs de saisie sur téléphone | Afficher/masquer avec bouton accessible, sans conservation du mot de passe dans le navigateur |
| Les profils n’affichaient que nom et rôle | Confusion possible entre membres d’équipe | E-mail affiché aux administrateurs, UID masqué pour l’édition courante |
| Pas de synthèse des limites du logiciel | Fonctions incomplètes difficiles à distinguer | Page administrateur « État & améliorations » et ce rapport détaillé |
| Un échec de rafraîchissement ne modifiait pas l’état de synchronisation | Impression trompeuse de données récentes | État « À actualiser » en cas d’échec; données masquées si l’accès est révoqué et que le serveur le signale |

## Matrice complète des fonctions

| Module | État dans le code | Capacités actuelles | Limites / suite utile |
|---|---|---|---|
| Connexion | Présent | E-mail/mot de passe Supabase, session persistante, rafraîchissement de token | Réinitialisation autonome par e-mail absente; SMTP et URLs Auth à fiabiliser |
| Mon compte | Présent | Profil, rôle, déconnexion, changement de mot de passe avec vérification du mot de passe actuel | MFA et changement obligatoire du mot de passe initial à ajouter |
| Création d’équipe | Ajouté | Création depuis l’application par administrateur actif, choix admin/gestionnaire/vendeur | Mot de passe initial communiqué séparément; pas d’invitation e-mail automatique |
| Gestion des rôles | Présent | Autorisation, désactivation, modification du rôle d’un autre utilisateur | Pas de permissions granulaires par action ou par boutique |
| Protection de l’administration | Présent | L’utilisateur connecté ne peut pas changer sa propre autorisation; écritures sérialisées | Pas de séparation super-administrateur / administrateur; chaque admin a des droits complets |
| Audit des créations | Ajouté | Auteur, date, adresse, rôle et requête dans team_audit | Pas encore d’écran dédié de journal d’administration ni d’export de ce journal |
| Catalogue produits | Présent | Nom, référence unique, catégorie, prix, seuil, emplacement, photo | Pas de marques/modèles structurés, variantes ou unités multiples |
| Séries | Présent | Série unique et une unité maximum pour une fiche avec série | Une fiche par machine; pas de lots ou grille multi-séries sur un même modèle |
| Photos | Présent | JPEG/PNG/WebP, réduction à 480 px et encodage JPEG | Stockées dans la base; migration Supabase Storage recommandée si gros catalogue |
| Archivage produit | Présent | Archivage/réactivation sans effacer l’historique; stock nul exigé | Pas de corbeille ni de suppression métier définitive proposée |
| Réception | Partiel | Entrée produit par produit, quantité, fournisseur, référence, motif | Bon de réception multi-produits, reliquats et réceptions partielles absents |
| Coût moyen | Présent | Recalcul pondéré à la réception avec prix saisi par admin; coût historique sur ventes | Gestionnaire reçoit au coût actuel sans modifier le prix d’achat; pas de ventilation des frais d’importation |
| Sorties internes | Présent | Quantité et motif, interdiction de sortir une quantité réservée | Pas de statut quarantaine, perte, casse ou SAV séparant le stock utilisable du stock détenu |
| Mouvements | Présent | Auteur, heure, type, avant/après, motif et référence | Pagination par 100; recherche limitée à la page chargée |
| Inventaire | Partiel | Comptage d’un produit, écart enregistré, contrôle de version | Sessions d’inventaire, comptage multi-produits, validation et gel partiel absents |
| Vente | Présent | Panier, contrôle du disponible en base, prix revalidé, facture numérotée | Pas de devis/proforma, commande brouillon, prix négocié par ligne ou bon de commande client |
| Réservation | Présent | Physique/réservé/disponible distincts; réservation à la commande non livrée | Pas d’expiration, de réservation partielle ni d’écran dédié de préparation |
| Livraison | Partiel | Validation de remise et sortie atomique du stock réservé | Pas de livreur affecté, suivi d’expédition, preuve de réception, livraison partielle ou caisse livreur |
| Paiements | Présent | Acomptes, compléments, solde dû, espèces/mobile money/virement | Pas de paiement combiné en une seule saisie; plusieurs paiements successifs possibles |
| Remises | Présent | Remise globale fixe ou pourcentage, réservée à l’admin, visible en facture | Pas de code promotionnel, remise par ligne ou plafond par rôle |
| Vente à crédit | Partiel | Solde dû visible sur la commande | Pas de plafond client, échéance, balance âgée ou relance |
| Annulation totale | Présent | Libération de réservation ou retour total, remboursement des sommes reçues | Suppose articles récupérés et revendables; ne remplace pas un retour partiel ou un avoir |
| Retours partiels | Absent | Aucun parcours partiel proposé | Lignes/quantités retournées, avoir et remboursement partiel à créer |
| Clients | Partiel | Contacts, coordonnées, ajout depuis ventes nommées | Pas de fiche client avec historique, encours et total de remises |
| Fournisseurs | Partiel | Contacts et noms de fournisseurs sur réceptions | Commandes fournisseur, échéanciers, dettes et retours fournisseur absents |
| Dépenses | Présent | Montant réel, catégorie, mode, correction motivée à sa date | Pas de pièces jointes, approbation ou paiement fournisseur structuré |
| Caisse | Partiel | Encaissements/remboursements/dépenses par moyen de paiement | Les chiffres sont des flux; aucun fonds d’ouverture, comptage, clôture ou rapprochement |
| Rapports | Partiel | Ventes nettes livrées, coût vendu, marge brute, flux sur période | Bénéfice net, achats engagés, taxes et prévisions non calculés |
| Tableau de bord | Présent | Stock valorisé admin, KPI, statuts mensuels, classement produits | Graphiques basés sur le mois de création et le statut actuel, pas sur une comptabilité par événements |
| Factures | Présent | Snapshot de la boutique à la vente, lignes, remises, frais, paiements, statut livraison | Mentions société détaillées, logo, garantie, conditions et avoirs à compléter |
| Impression/PDF | Partiel | A4 et ticket 80 mm via navigateur; PDF via impression système | Aucun test d’imprimante réelle; pas de driver ESC/POS ou Bluetooth natif |
| Exports | Présent | CSV produits/flux et archive JSON métier complète | Pas de XLSX natif ou PDF de rapports généré côté serveur |
| Import historique | Présent | Migration initiale du HTML dans base vide, contrôle des totaux, stocks initiaux | Historique avant migration non reconstituable; livraison historique supposée et frais livreur à rapprocher |
| Sauvegarde/restauration | Partiel | Export JSON métier sans mots de passe | Export actuel non réimportable avec l’import historique; restauration V1 et stratégie PostgreSQL à prévoir |
| Synchronisation | Partiel | Compteur léger et rafraîchissement toutes les 30 s, contrôle serveur à l’écriture | Pas de Realtime instantané; pas de vente hors ligne |
| Concurrence | Présent | Transactions, verrou boutique, verrous stock et requêtes idempotentes | Sérialisation adaptée à petite boutique; débit à revoir à grande échelle |
| Multi-boutiques | Absent | Base dédiée à une boutique | Sites, transferts et droits par emplacement à créer |
| SAV / garantie | Absent | Série disponible dans la fiche/facture | Dossier SAV, dates de garantie, panne et retour fournisseur absents |
| Scan | Partiel | Référence utilisable avec douchette clavier | Pas de scan caméra; saisie manuelle nécessaire |
| Application mobile | Partiel | Responsive, manifest, ajout à l’accueil selon navigateur | Pas de service worker métier, push ou fonctionnement offline |

## UX/UI et responsive : modifications de code

- Palette orange conservée, composants blancs et fond plus doux; amélioration des contrastes des informations secondaires.
- Texte courant plus grand, montants lisibles et labels explicites; formulaires 16 px sur téléphone pour limiter le zoom automatique.
- Header compact sur téléphone; sidebar pour desktop; navigation basse fixe avec safe-area.
- Cartes KPI en deux colonnes sur téléphone, graphiques et blocs de gestion en colonne unique; pas de largeur desktop imposée au contenu mobile.
- Catalogue en deux colonnes, désignations pouvant revenir à la ligne, prix et disponibilité distincts.
- Commandes en cartes, montants et actions pouvant revenir à la ligne; filtres horizontaux avec boutons suffisamment grands.
- Modales avec hauteur maximale liée au viewport, défilement interne et actions de validation accessibles.
- Les tableaux financiers gardent un défilement horizontal local; le document imprimé conserve son style propre.
- Les écrans paramètres et équipe passent à une colonne sur mobile; e-mails longs peuvent revenir à la ligne.
- Les raccourcis Entrée / Inventaire / Vente précèdent les graphiques.

Ce sont des modifications de code responsive; le rendu exact reste à contrôler sur les appareils réels, notamment clavier ouvert, Safari iOS, petits écrans et imprimantes.

## Sécurité et données

### Contrôles présents

1. Les tables atom_private ont RLS et aucun droit direct pour les clients anon/authenticated. Les accès métier passent par des fonctions autorisées qui valident l’utilisateur et son rôle actif.
2. Coûts d’achat et marges ne sont pas retournés aux non-administrateurs. Un simple masquage CSS n’est pas la protection utilisée.
3. La nouvelle fonction team-admin valide le token auprès de Supabase Auth et le rôle en base avant de créer un compte. Elle vérifie aussi l’origine navigateur, les champs et la longueur du mot de passe.
4. La clé serveur est lue uniquement dans l’environnement de l’Edge Function. Elle n’est pas intégrée au JavaScript Vercel.
5. Le provisionnement vérifie à nouveau l’administrateur dans une RPC accessible seulement au service serveur, et journalise la création sans mot de passe.
6. Un plafond de 20 créations réussies par heure et par administrateur est prévu. Le rejeu du même identifiant reprend la même création.
7. Les entrées sont échappées dans les templates; les exports CSV protègent les cellules textuelles pouvant être interprétées comme formules.
8. Les en-têtes Vercel incluent CSP, anti-framing et restrictions de permissions navigateur.

### Points encore à traiter

- L’avis Supabase « Leaked Password Protection Disabled » a été observé : la protection contre les mots de passe compromis est désactivée. Son activation dépend de la configuration et de l’offre Supabase.
- Les avis « RLS Enabled No Policy » sur les tables privées correspondent au blocage complet des accès directs choisi ici; ne pas ajouter une policy globale permissive pour les faire disparaître.
- Prévoir une authentification renforcée des administrateurs et un changement obligatoire du mot de passe initial si l’équipe grandit.
- Configurer SMTP et les URLs Auth avant de développer invitation et mot de passe oublié; le projet a déjà rencontré une limite d’envoi e-mail.
- Prévoir rétention des journaux, sauvegardes PostgreSQL et contrôle de restauration. Le mot de passe administrateur ne doit jamais être conservé dans le dépôt.
- La déconnexion d’un compte désactivé n’est pas instantanée sur tous les appareils : les opérations en base sont refusées dès la révocation, le masquage client intervient au prochain rafraîchissement.

## Priorités de développement proposées

| Priorité | Fonction | Résultat concret attendu |
|---|---|---|
| P1 | Ouverture/clôture caisse | Fonds initial, comptage réel par moyen, écarts, clôture validée par utilisateur |
| P1 | Retours partiels et avoirs | Retour d’une partie d’une facture sans annuler les autres lignes ni tout rembourser |
| P1 | Sessions d’inventaire | Liste de comptage, sauvegarde des saisies, écarts et validation finale atomique |
| P1 | Restauration de sauvegarde | Import versionné, prévisualisation, contrôle et sauvegarde avant remplacement |
| P1 | Mot de passe oublié et SMTP | Récupération de compte fiable sans intervention manuelle sur la base |
| P1 | Recherche sur tout l’historique | Filtres serveur sur factures, clients, mouvements et périodes, avec pagination cohérente |
| P2 | Achats fournisseurs | Commandes, réceptions partielles, coût rendu, paiements et dette fournisseur |
| P2 | Fiche client | Historique ventes, paiements, remises, encours et échéances |
| P2 | Documents et exports | Logo, mentions société, garantie, bons de livraison, XLSX et rapports PDF |
| P2 | Valorisation/rotation | Stock dormant, rotation, suggestions de réapprovisionnement, marge nette clarifiée |
| P2 | Fichiers et performances | Photos dans Storage, agrégats SQL financiers, pagination du catalogue et consolidation CSS |
| P3 | Multi-sites et transferts | Stock par boutique, expédition/réception et traçabilité des écarts |
| P3 | SAV/garantie | Machine par série, panne, réparation, échange et retour fournisseur |
| P3 | Offline / scan caméra | Synchronisation avec conflits explicitement gérés, sans double vente |

## Mode d’emploi : créer un autre administrateur

1. Se connecter avec un administrateur actif.
2. Ouvrir **Plus > Paramètres > Équipe & autorisations > Créer un compte**.
3. Saisir nom, e-mail, rôle **Administrateur**, mot de passe initial et confirmation.
4. Vérifier l’adresse et les droits, puis valider.
5. Communiquer les identifiants par le canal habituel. Le nouveau compte se connecte directement; aucune invitation par e-mail n’est envoyée.
6. Le nouvel administrateur peut changer son mot de passe dans **Mon compte**.

Tous les administrateurs ont les mêmes droits complets. Ne choisir ce rôle que pour une personne autorisée à voir les finances et à gérer les autres utilisateurs. Pour un vendeur ou magasinier, utiliser le rôle correspondant.

## Limites de cette livraison

Les fonctionnalités absentes indiquées dans ce rapport ne sont pas implémentées implicitement par le redesign. Les nouvelles créations n’ont pas été essayées avec un compte fictif, conformément à la demande de ne pas exécuter de tests. Les comptes existants et les données métier ne sont ni supprimés ni remplacés par cette mise à jour.

## Mise à jour 1.3 : police et sorties de caisse

La police Inter Variable est désormais chargée depuis le bundle local (pas seulement déclarée comme préférence). La licence de la police accompagne le projet. Les tailles mobiles restent lisibles et les montants utilisent des chiffres tabulaires.

La caisse dispose d’un panneau d’accès direct aux achats de marchandises et aux autres dépenses. Les sorties peuvent enregistrer bénéficiaire/fournisseur, référence et note, visibles dans le détail et le CSV. Les rapports se chargent à l’ouverture de la caisse et se recalculent après saisie d’une dépense. Aucun stock n’est ajouté automatiquement par une sortie d’argent.

La fonction de clôture de caisse et le rapprochement d’une avance à un employé restent hors périmètre : saisir ici les paiements effectifs, pas une intention d’achat ou une simple enveloppe budgétaire.

## Mise à jour 1.4 : nouvelle référence visuelle et bucket

Le thème et le login sont désormais harmonisés en gris clair, blanc et vert citron. Le dashboard inclut des widgets adaptés au stock et à la caisse, sans faux numéros de carte bancaire, objectifs ou données d’exemple. La vue administrative des flux offre les périodes 7 jours / ce mois / cette année.

Les nouvelles photos sont stockées dans le bucket privé product-photos; les anciennes photos base64 sont transférées au prochain chargement administrateur. Les quantités et prix restent inchangés par ce transfert. Les noms d’objets sont stockés en base et les utilisateurs actifs reçoivent des URLs signées. Les sauvegardes doivent comprendre aussi les fichiers Storage. Aucun transfert n’est annoncé comme terminé tant que le navigateur administrateur ne l’a pas exécuté.

Limites restantes : nettoyage des photos orphelines, sauvegarde/restauration du bucket et renouvellement d’un lien signé après une très longue session sans activité. Les nouvelles photos sont limitées par le bucket à 3 Mo et sont normalement réduites à 480 px avant envoi.

## Point de vente et livraisons — 16 novembre 2026
- Catalogue en cartes avec recherche, filtres catégories, stock disponible, images lazy et affichage progressif (48 cartes).
- Panier conservé lors de la navigation et de la synchronisation, quantités contrôlées côté client et serveur, maximum 100 références, prix recalculés/validés en base.
- Encaissement : client/téléphone, remise fixe/% admin, distribution, paiement immédiat/à la livraison, montant reçu et référence. Pas de taxe ajoutée.
- Livraison : client, téléphone, adresse et date/heure Madagascar obligatoires ; stock réservé lors de la commande. Paiement à la livraison = aucun encaissement anticipé.
- Page Livraisons : recherche serveur, filtres de statut, pagination 100, détail, facture A5, paiement et confirmation de livraison. Confirmation et encaissement réalisés dans une même mutation idempotente ; paiement complet requis pour une commande « à la livraison ».
- À récupérer = produits remis en boutique immédiatement, facture A5 lancée après enregistrement ; le navigateur garde sa boîte de dialogue d’impression/PDF.
- Les anciennes commandes réservées sont incluses dans les livraisons ; les anciennes ventes livrées ne sont pas reclassées sans preuve de leur mode de distribution.
- Compilation uniquement et vérification SQL en lecture ; aucune vente ou livraison fictive créée.

## Recherche de photos produits
- Fonction Edge `product-image` : authentification Auth.getUser, autorisation admin active, CORS limité, recherche Wikimedia Commons, téléchargement limité à upload.wikimedia.org, raster JPEG/PNG/WebP, limites de taille et délais. Aucun prix, stock ni donnée client envoyé au moteur ; nom/catégorie/référence uniquement.
- Correspondance lexicale stricte et modèle alphanumérique requis lorsqu’il est présent ; exclusion par mots clés des logos, schémas, captures et illustrations. C’est une heuristique, pas une reconnaissance visuelle garantissant le modèle exact. Les catégories/références servent au contexte et au classement.
- Photos avec bord blanc ou transparence uniquement ; normalisation sur canevas blanc 800×600. Les photos inadéquates sont refusées ; aucun fond artificiel généré.
- Icône admin par produit, recherche dans la fiche, recherche automatique optionnelle à la création si aucun upload manuel, upload manuel conservé.
- Traitement groupé des produits actifs sans photo, séquentiel, pourcentage calculé sur les produits traités, compteurs succès/échec, détails des erreurs, arrêt après la requête en cours. Les photos déjà présentes sont préservées. Les produits archivés sont exclus.
- Source, auteur et licence conservés en base ; bouton « Crédits photos » accessible aux comptes connectés.
- Aucun traitement de remplissage lancé avec des données fictives. La disponibilité réseau et la couverture Commons limitent les résultats.

### Mise à jour Bing
Bing remplace Commons comme moteur ; traduction locale du vocabulaire informatique, références conservées, miniature provenant uniquement de th.bing.com ou tseN.mm.bing.net, téléchargements raster bornés et sans redirections. Aucun téléchargement d’URL arbitraire fourni par le client. Source/auteur/licence renseignée comme définie par le site source. Recherche groupée et pourcentage inchangés. Observation réelle : les deux requêtes publiques de contrôle ont renvoyé HTTP 200 avec « aucun résultat » et sans métadonnées image ; la disponibilité automatique n’est donc pas confirmée. Le bouton Ouvrir Bing et l’upload manuel restent utilisables. Aucun résultat ou succès fictif n’est affiché.

### Correction issue de StockFlow
Inspection via GitHub de `podowski261/stockflow/server.js`, section photos automatiques : le projet interroge directement `/th?q=...` sur `tse1.mm.bing.net`, sans extraction HTML. ATOM STORE utilise désormais cette méthode et adapte le contexte marque/modèle à ses champs nom/catégorie/référence, avec traduction anglaise, typage des accessoires et variantes. Contrôle réseau de lecture : HTTP 200, image/jpeg, 39 626 octets, aperçu correspondant à un hub USB-C HDMI RJ45 sur fond blanc. Aucune photo enregistrée sur un produit lors de ce contrôle. La méthode choisit un résultat Bing par requête et ne garantit pas visuellement chaque modèle exact ; l’admin conserve la possibilité de changer ou importer la photo.

### Photo différente au rafraîchissement
La recherche compare chaque candidat à la photo actuelle et aux quarante signatures visuelles récentes de ce produit dans l’onglet (historique séparé par utilisateur). Doublons visuels refusés, variantes suivantes essayées, état conservé au rechargement. Huit candidats maximum par clic. Si Bing ne propose pas de photo distincte exploitable, l’ancienne photo reste en place et une erreur explicite remplace le faux succès. La comparaison est perceptuelle et ne constitue pas une garantie absolue contre des recadrages fortement différents.
