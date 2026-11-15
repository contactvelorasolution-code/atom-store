# ATOM Store 1.5 — audit UX/UI, accessibilité et chiffres

15 novembre 2026. Audit du code de toutes les vues, de la chaîne API et des requêtes de calcul. Inspection visuelle du login desktop; les écrans authentifiés et leur rendu mobile nécessitent encore une session autorisée. Aucune suite de tests fonctionnels, vente fictive ni création de compte de test. Compilation Vite et lectures SQL de cohérence sur les données existantes effectuées. Ce rapport ne constitue pas une certification WCAG.

## Corrections livrées

| Sujet | Constat | Correction |
|---|---|---|
| Typographie | Métadonnées de 7 à 11 px et règles mobiles contradictoires | Inter variable auto-hébergée; tailles de la version précédente restaurées à la demande de l’utilisateur après livraison de la 1.5. Les autres corrections d’accessibilité et de mise en page sont conservées. |
| Contraste | Textes vert pâle et états orange peu lisibles | Texte principal #202a22, secondaire #596456, erreurs #922424 sur fond clair, bouton principal sombre/blanc |
| Navigation clavier | Focus peu contrasté, nom du champ mot de passe pollué par son bouton | Focus bleu 3 px, lien d’évitement, labels explicites, bouton avec aria-controls et aria-pressed, focus sur erreurs |
| Modales | Retour au déclencheur et petits contrôles | Retour du focus, dialogue natif, fermeture Escape hors sauvegarde, cibles principales ≥44 px, débordement vertical contenu |
| Mobile | Montants et titres susceptibles de déborder; microtype dans les graphiques | Colonnes adaptatives, coupure des montants longs, formulaires empilés, safe areas, tableaux et graphiques défilant localement |
| Graphique financier | Échelles différentes pour entrées positives et dépenses négatives | Même échelle et même ligne zéro; remboursements/corrections signés; tableau accessible des valeurs |
| Identité | Favicon SVG seul et titres génériques | ATOM Store, titres par vue, ICO 16/32/48/64, PNG 192/512, Apple 180 et maskable 512 |
| Indicateurs | Sommes calculées dans le navigateur | Agrégats PostgreSQL décimaux, source commune dashboard/rapports, contrôle admin côté API |
| Réactivité | Vérification de révision toutes les 30 s, actualisation manuelle | SSE authentifié, événements de révision, reconnexion automatique; aucun rechargement de page ni polling métier |
| Saisies | Mise à jour distante susceptible de remplacer un formulaire | Révision mise en attente pendant saisie/modale, conservation de la recherche et récupération à la fermeture |

## Règles des chiffres

- Stock disponible = stock physique − stock réservé. Les quantités, alertes, santé et valeur du stock sont agrégées par l’API sur le catalogue actif.
- Ventes nettes = sous-totaux − remises, reconnus à la date de livraison; retour total déduit à la date d’annulation. Les frais de livraison sont exclus des ventes de marchandises et inclus dans les paiements.
- Marge brute = ventes nettes − coûts historiques des lignes livrées, avec contrepassation au retour. La marge brute ne représente pas le bénéfice net.
- Entrées nettes = paiements clients − remboursements, selon leur date réelle.
- Dépenses nettes = paiements de dépenses − corrections, selon la date de chaque événement. Une correction d’un achat ancien peut donc produire une dépense nette négative sur la période.
- Flux net = entrées nettes − dépenses nettes. Ce n’est pas un solde de caisse: aucun fonds d’ouverture n’existe dans cette version.
- Toutes les bornes de période utilisent Indian/Antananarivo, du début de la première journée au début du lendemain de la dernière journée. La date serveur fait autorité.
- Les totaux des rapports utilisent toutes les lignes concernées, indépendamment des 100 commandes affichées par page. Les soldes par moyen de paiement et séries graphiques proviennent des mêmes événements SQL.
- Les achats de marchandises diminuent la caisse mais n’ajoutent pas de stock automatiquement; une réception distincte est nécessaire.
- Les données importées de l’ancien HTML conservent leurs limites: livraison supposée et historique antérieur non reconstituable. La justesse d’une saisie initiale ou d’un coût historique ne peut pas être garantie par le calcul.

Lecture de cohérence sur les données présentes: zéro incohérence trouvée pour les quatre contrôles ciblés: contraintes de stock, égalité des totaux de facture, dépassement d’encaissement et concordance réservations/commandes. Cette lecture n’est pas une validation complète de tous les scénarios métier.

## SSE

Chaîne: transaction métier validée → incrément de révision → broadcast privé → Edge Function `events` → flux SSE → lecture API autorisée → affichage. Tous les événements des mutations de l’application, de création de compte et de migration de photo empruntent la révision commune. Les changements SQL directs qui n’incrémentent pas cette révision ne déclenchent pas de notification.

Le navigateur utilise `fetch` en streaming: le JWT reste dans Authorization, jamais dans l’URL. L’Edge vérifie Auth.getUser puis le compte actif via RPC. Le broadcast ne contient qu’une révision; aucun prix d’achat, contact ou secret. Politique SELECT limitée au canal privé pour comptes actifs, sans politique d’émission client.

Heartbeat 20 s sans lecture métier. Connexion renouvelée après 110 s pour respecter la limite des workers gratuits; à chaque reconnexion, comparaison de révision et de date, puis récupération si nécessaire. Backoff 1–30 s avec jitter, watchdog 45 s, arrêt lorsque la page est masquée ou à la déconnexion. Les événements sont regroupés; une révision plus ancienne n’écrase pas une plus récente. Aucune garantie de livraison individuelle de chaque notification: la lecture de révision réconcilie l’état courant après une interruption.

## Limites à vérifier visuellement

La compilation et la revue des breakpoints ne prouvent pas l’absence de défaut sur un écran réel. Restent à contrôler avec un accès autorisé: dashboard et modales à 320/390/768/1024/1440 px, zoom navigateur 200 %, lecteurs d’écran, clavier mobile et imprimantes 80 mm/A4. Le SSE authentifié n’a pas été exercé entre deux comptes connectés, conformément à la demande de ne pas exécuter de scénarios fonctionnels.

Évolutions métier conservées dans AUDIT_FONCTIONNEL.md: ouverture/clôture de caisse, retours partiels, inventaires groupés, restauration des sauvegardes, commandes fournisseur et SAV. Elles ne sont pas simulées dans les indicateurs.

## Ajustement demandé après livraison

Les tailles de police de la version précédant l’audit ont été rétablies sur desktop et mobile. Le minimum global de 12 px et les agrandissements introduits par l’audit ont été retirés. Certains petits libellés retrouvent donc leur taille antérieure; aucun nouveau seuil minimal de lisibilité n’est revendiqué. SSE, calculs serveur, contraste, focus, labels, favicon et dimensions des cibles tactiles sont conservés.

Le graphique a également retrouvé sa présentation compacte antérieure (dimensions, barres et adaptation aux écrans), en conservant les agrégats serveur et une échelle unitaire cohérente entre entrées et sorties. Les valeurs détaillées restent accessibles aux lecteurs d’écran.


## Version 1.6 — demandes suivantes

Le statut positif « En direct » est retiré. Le SSE continue à fonctionner; seuls les états hors connexion, erreur et attente de saisie sont visibles. Le mode sombre est disponible sur la connexion et toutes les vues, avec préférence locale persistante; les polices et le graphique restent à la taille et au format précédemment demandés.

Le menu Ventes remplace Commandes et interroge la totalité de l’historique côté serveur, avec filtres date/statut, recherche facture/client/téléphone/vendeur, pagination et export CSV complet des résultats. Le détail recharge la vente et tous ses événements de paiement avant de montrer une facture. Les coûts d’achat restent exclus des réponses des vendeurs/gestionnaires.

Les factures sont exclusivement en A5 portrait, blanches quel que soit le thème. Coordonnées historiques, client, articles et séries, remises, livraison, reçu net et reste à payer utilisent les données enregistrées; aucune TVA, garantie ou identité fiscale n’est inventée. Le PDF passe par la fenêtre d’impression du navigateur. Les longues factures peuvent utiliser plusieurs pages A5.

Compilation et planification SQL réussies. Aucun scénario de vente ni impression réelle exécuté. Les écrans protégés et le papier A5 restent à contrôler avec une session et une imprimante autorisées.

## Version 1.7 — Profits et correctifs du thème sombre

Profits remplace la page d’état. Les calculs et leur périmètre sont détaillés dans README.md. Rapprochement des données présentes: écart nul pour CA des produits, marge des produits, marge des catégories, marge des vendeurs et somme de la série de résultat. API réservée aux administrateurs et calculs décimaux côté PostgreSQL. La trésorerie et le résultat sont présentés séparément.

Les cadres desktop contiennent désormais leur propre défilement; aucune partie du contenu principal ne doit défiler sur le fond extérieur. Sidebar et header restent dans le cadre, hors modales natives et notifications. Les liens de navigation/pagination remontent le conteneur adapté et le SSE conserve la position de lecture. En mobile, les tableaux/graphiques défilent localement et la page garde son défilement naturel.

Correctifs ciblés des fonds clairs résiduels: filtres inactifs, champs readonly/autofill/options, panier, tableaux/cellules, pied de modale, badges et blocs de détail. Couleurs des gains/pertes et lignes graphiques distinctes; courbe de résultat pointillée et tableau accessible pour ne pas dépendre uniquement de la couleur. Facture A5 explicitement exclue de ces fonds sombres.

Tailles de police antérieures conservées. Contrastes calculés sur les couleurs principales, sans prétendre avoir vérifié visuellement toutes les pages connectées ni toutes les combinaisons d’états. Les anciens rapports décrivent des versions antérieures; la présente note et les demandes explicites de retrait des aides priment pour la version 1.7.


### Correctifs de lisibilité après retour utilisateur

Les libellés de profits utilisent désormais « Résultat estimé » sur le dashboard, la page Profits, le graphique accessible et les exports CSV. Les formules restent identiques.

Le SVG des profits héritait de la règle générale `svg { height: 20px }` utilisée pour les icônes. Il possède maintenant une hauteur dédiée de 320 px sur desktop et 280 px sur mobile, des axes plus lisibles et un défilement horizontal local pour préserver la lisibilité des dates et montants. Le fond du bloc profil, de son avatar et des boutons en haut à droite est explicitement défini pour le thème sombre, y compris au survol.


### Référence graphique et identité textuelle

Présentation des profits revue selon la référence fournie: deux cartes, courbes en aires bleu/rouge et barres or/cyan, avec filtres synchronisés. Les barres de pertes sont signées sous zéro; les séries restent calculées à partir des données serveur. Hauteur SVG explicite pour éviter l’héritage de la taille des icônes. Les cartes sont côte à côte sur grand écran et empilées sur les écrans plus étroits; le défilement des graphiques reste local.

Nouvelle connexion avec présentation Stock, Ventes, Caisse/Profits et Équipe, formulaire distinct et lisibilité adaptée aux deux thèmes. Wordmark ATOM STORE uniquement typographique; carré initial A retiré des écrans et de la facture, favicon remplacé par un colis. Aucun nouveau parcours d’authentification ni lien sans fonctionnalité.

## Filtres — revue du 16 novembre 2026
Revue du code et de la cascade CSS page par page (sans tests fonctionnels).

| Page | Contrôles corrigés |
| --- | --- |
| Tableau de bord | Périodes caisse et graphiques profits : 12 px |
| Produits | Recherche et filtre stock : 13 px |
| Ventes | Recherche, dates, boutons et statuts : 13 px ; labels 12 px |
| Mouvements | Recherche et actions : 13 px |
| Contacts | Recherche et actions : 13 px |
| Caisse | Dates et bouton appliquer : 13 px ; labels 12 px |
| Profits | Période, dates, recherche produit, tri, export : 13 px ; périodes graphiques 12 px |
| Paramètres / compte | Pas de filtre ; champs de saisie conservés, groupes de configuration explicites |
| Navigation | Recherche globale : 13 px |

Une feuille finale commune neutralise les héritages et anciennes règles mobiles de 16 px sur les filtres. Cibles tactiles de 44 px sur mobile, zoom utilisateur et focus visibles conservés. Aucun changement général aux titres ou chiffres KPI.

Paramètres : identité de facturation distincte du nom boutique, logo privé Supabase (PNG/JPEG/WebP), contact, référence entreprise, en-tête, pied, note, paiement/Mobile Money, livraison, garantie/retours. Ces données sont figées dans le snapshot entreprise des nouvelles ventes. Les factures antérieures conservent leur identité historique. Logo chargé via URL signée renouvelée à l’ouverture, impression après décodage des images.
