# ATOM Store — Stock mobile

Application mobile-first pour une boutique, avec Vite et Supabase. Frontend statique sur Vercel ; authentification, contrôles des rôles et opérations transactionnelles dans PostgreSQL.

## Installation rapide

1. Créer un **nouveau projet Supabase dédié**.
2. Exécuter `supabase/INSTALL.sql` une fois dans SQL Editor.
3. Dans Authentication > Users, créer le compte administrateur avec e-mail et mot de passe, e-mail confirmé.
4. Remplacer l’e-mail dans `supabase/BOOTSTRAP_ADMIN.sql`, puis exécuter ce script.
5. Importer le dossier dans un dépôt GitHub privé puis dans Vercel.
6. Ajouter `VITE_SUPABASE_URL` et `VITE_SUPABASE_PUBLISHABLE_KEY` dans Vercel avant de déployer.
7. Se connecter et importer l’ancienne sauvegarde JSON dans Paramètres, **avant de créer des produits ou des ventes**.

Lire **GUIDE_DEPLOIEMENT.md** pour les étapes détaillées et **ARCHITECTURE.md** pour les règles métier et limites de cette V1.

## Commandes

Node.js 24 LTS recommandé (minimum 22.12).

```bash
npm ci
npm run dev
npm run build
```

Copier `.env.example` vers `.env` pour le développement local et renseigner les deux valeurs publiques. Ne jamais ajouter de clé `service_role` ou `sb_secret_` au frontend.

Aucune suite de tests n’est fournie ou exécutée à la demande de l’utilisateur. La compilation de production est distincte de tests fonctionnels ; le SQL doit encore être appliqué à votre Supabase.

## Inclus

- Connexion e-mail/mot de passe et rôles admin, gestionnaire, vendeur.
- Catalogue, photo redimensionnée, références et emplacement, produit par numéro de série.
- Entrées, sorties, comptage produit par produit et historique des mouvements.
- Coût moyen pondéré à la réception avec prix saisi par l’administrateur.
- Ventes, réservations, livraison, acomptes, paiements partiels, remise admin et annulation totale avec remboursement.
- Contacts clients/fournisseurs, dépenses, flux espèces/mobile money/virement, marge brute.
- Factures A4 et tickets 80 mm via impression navigateur ; PDF via « Enregistrer au format PDF ».
- Export stock et flux en CSV compatible Excel ; archive métier JSON complète ; import initial de la sauvegarde HTML historique.
- Reprise idempotente des écritures interrompues, actualisation légère toutes les 30 secondes, navigation mobile.

Aucune donnée d’exemple ni ancien mot de passe n’est incorporé au code déployé.

## Interface 1.1 — référence orange

Interface harmonisée avec la référence fournie : sidebar blanche, carte orange dégradée, quatre KPI, histogramme empilé, santé du stock, liste produits et courbe de ventes. Adaptation téléphone avec navigation inférieure et cartes réorganisées. Les autres écrans et formulaires reprennent la même palette.

Pour une base déjà installée, exécuter **supabase/UPDATE_INTERFACE.sql** au lieu de rejouer INSTALL.sql. Pour une base neuve, INSTALL.sql inclut déjà les statistiques. Aucune donnée n’est supprimée par le script UPDATE_INTERFACE.

Les indicateurs mensuels reposent sur les commandes créées au cours de chaque mois et leur statut actuel. Le rapport financier continue d’utiliser les dates des événements (livraison, paiement, remboursement). Aucun objectif ou pourcentage de croissance fictif n’a été ajouté.

## Déploiement ATOM Store

Le compte propriétaire est réservé à contact.velorasolution@gmail.com. Le script OWNER_ACTIVATION.sql active son profil administrateur seulement après confirmation de cette adresse e-mail. Garder la confirmation e-mail activée dans Supabase Auth. La première connexion permet au propriétaire de choisir son propre mot de passe.

## Version 1.2 — responsive et équipe

Interface plus lisible sur téléphone, boutons tactiles, formulaires adaptés, filtres de commandes et affichage/masquage des mots de passe.

Créer un compte : **Plus > Paramètres > Équipe & autorisations > Créer un compte**. Renseigner nom, e-mail, rôle Administrateur/Gestionnaire/Vendeur et mot de passe initial. Aucun envoi e-mail requis pour les comptes créés par un administrateur.

La mise à jour existante comprend UPDATE_TEAM.sql, UPDATE_STATE_12.sql et le déploiement de l’Edge Function team-admin. Ces composants sont déjà appliqués sur le Supabase du projet hébergé. Les nouvelles installations doivent exécuter INSTALL.sql puis UPDATE_TEAM.sql et déployer la fonction.

Rapport complet : **AUDIT_FONCTIONNEL.md**. Synthèse dans **Plus > État & améliorations**, réservée aux administrateurs.

## Version 1.3 — typographie et dépenses

Police Inter Variable réellement chargée et auto-hébergée, via @fontsource-variable/inter 5.3.0 (licence OFL dans public/INTER-OFL.txt). Typographie plus proche de Linear, avec poids et espacement harmonisés.

Dans Caisse & rapports : accès immédiat à Achat de marchandises et Autre dépense, montant, mode de paiement, bénéficiaire, référence et note. Historique détaillé et export CSV enrichi. Le paiement d’un achat est une sortie de caisse; la réception physique se saisit séparément dans le stock.

Base existante : appliquer UPDATE_EXPENSES.sql avant de déployer le frontend 1.3. Les anciens enregistrements sont conservés et leurs nouveaux champs restent vides.

## Version 1.4 — dashboard clair et photos Storage

Nouveau thème gris clair / blanc / vert citron, interface et login harmonisés avec la dernière référence visuelle. Dashboard fondé sur les vraies données : flux de caisse, graphique entrées/sorties, carte de stock, disponibilité, dépenses, santé du stock et dernières opérations.

Les photos vont dans le bucket privé Supabase **product-photos**. Les lectures passent par des URLs signées; les écritures sont réservées aux administrateurs. La base ne conserve ensuite que le chemin de l’objet. Les anciennes photos base64 sont transférées automatiquement lors de l’ouverture de l’application par un administrateur, sans modifier les quantités ni les prix. Garder la page ouverte le temps du transfert; il reprend à une actualisation ultérieure en cas d’interruption.

Sur une base existante, appliquer **UPDATE_EXPENSES.sql** puis **UPDATE_STORAGE.sql** avant le déploiement frontend. Sur le projet hébergé, ces migrations sont déjà appliquées. Pour une nouvelle installation à partir de INSTALL.sql version 1.4, ne pas rejouer UPDATE_EXPENSES.sql car les nouvelles colonnes y sont déjà incluses; installer uniquement UPDATE_TEAM.sql et UPDATE_STORAGE.sql après INSTALL.sql, puis la fonction team-admin.

Le JSON de sauvegarde contient désormais les chemins des photos Storage. La sauvegarde des fichiers du bucket est donc à prévoir séparément de celle de PostgreSQL.

## Version 1.5: interface accessible, chiffres serveur et SSE

Voir `AUDIT_UX_UI.md` pour les corrections, règles de calcul et limites de validation. Pour une installation neuve, appliquer après les scripts existants `supabase/UPDATE_METRICS_SSE.sql`, puis déployer `supabase/functions/events` avec son `deno.json`. Le script nécessite le helper Storage installé par `UPDATE_STORAGE.sql`. Ne pas réexécuter une migration déjà appliquée.

Le frontend Vercel reçoit un flux SSE de l’Edge Supabase; les tokens restent dans les en-têtes. Il n’effectue plus de polling métier et ne présente plus de bouton Actualiser. Toute nouvelle mutation doit incrémenter la révision commune une fois sa transaction validée. Une écriture SQL administrative directe doit également incrémenter cette révision pour avertir les clients.


## Version 1.6: mode sombre, ventes et facture A5

- Apparence claire/sombre disponible dès la connexion et dans la barre supérieure; choix mémorisé dans le navigateur. Le libellé « En direct » est supprimé; les erreurs de connexion restent signalées.
- Ventes remplace Commandes dans le menu: recherche serveur sur tout l’historique (facture, client, téléphone, vendeur), filtres par dates de création et statut, pagination 100 lignes, historique des paiements et facture par vente.
- Export CSV de tous les résultats filtrés. L’export s’interrompt si la révision métier change pendant la collecte, pour éviter un fichier incohérent.
- Impression exclusivement A5 portrait (marges 8 mm), document blanc en mode sombre comme en mode clair. La fenêtre d’impression permet l’enregistrement PDF. Une facture longue peut occuper plusieurs pages A5; les lignes ne sont pas coupées et l’en-tête de tableau est répété.
- Appliquer `supabase/UPDATE_SALES.sql` après les migrations existantes avant de déployer cette interface. Les nouvelles fonctions conservent le modèle d’accès existant: comptes actifs, coûts d’achat réservés aux administrateurs.
- Aucune nouvelle mention fiscale ou condition de garantie n’est inventée. Les coordonnées et montants utilisent l’instantané de la vente et ses paiements réels.

Compilation uniquement, sans scénarios de vente ni impressions réelles. Le rendu de toutes les pages authentifiées en mode sombre et l’impression sur papier A5 restent à vérifier avec une session et une imprimante autorisées.

## Version 1.7: Profits et audit du mode sombre

- Page Profits réservée aux administrateurs: marge brute, charges enregistrées, résultat d’exploitation estimé, taux de marque/marge, panier moyen, retours/remises, contributions par produit/catégorie/vendeur, créances et stock actuel, écarts de stock et indicateurs de qualité. Export CSV du rapport complet.
- Graphique des profits du dashboard: 7 jours, mois ou année. La page Profits ajoute une période personnalisée et compare les résultats à la fenêtre immédiatement précédente de même durée, dont les dates sont affichées.
- Appliquer `supabase/UPDATE_PROFITS.sql` après les scripts précédents avant de déployer le frontend. Fonctions privées gardées par le profil actif administrateur; wrapper public invoker avec EXECUTE seulement pour authenticated.
- Retrait des pages État & améliorations/Aide & raccourcis, des textes d’aide éditoriaux et du pied de page de l’application. Les notes métier saisies, erreurs et confirmations sont conservées.
- Défilement desktop à l’intérieur du cadre; sidebar absolue dans ce cadre et header sticky à son bord supérieur, avec position de lecture préservée pendant le SSE. Mobile conserve son défilement naturel.
- Audit de code du thème sombre: fonds de filtres, readonly, autofill, tableaux, badges, formulaires et modales; la facture A5 reste blanche.

### Méthode des profits

Les marchandises sont reconnues à la livraison, les retours à l’annulation. Coûts issus des instantanés des articles. Les remises sont ventilées au centime selon la méthode des plus grands restes pour que les détails produit et catégorie retombent sur les totaux. Les frais de livraison facturés sont distincts de la marge sur marchandises. Les achats de marchandises payés sont exclus des charges du résultat afin de ne pas déduire deux fois le stock; les autres catégories de dépenses sont des charges de la période, diminuées des corrections à leur date.

Résultat estimé = CA marchandises net − coût vendu + livraison facturée − charges enregistrées. Le résultat dépend des coûts et charges enregistrés. Aucun seuil de rentabilité exact ni ROI du capital n’est inventé: la répartition charges fixes/variables et le capital moyen ne sont pas disponibles.

Les sorties et corrections d’inventaire sont présentées séparément avec leur valorisation historique. Le résultat après écarts de stock reste une estimation, à distinguer du résultat de base; s’il manque une valorisation de mouvement, cet indicateur est indisponible. Des coûts d’achat manquants/nuls et les factures importées sont signalés comme faits de qualité des données.

Rapprochement SQL sur les données présentes: zéro écart entre CA/marge des produits, catégories, vendeurs et résultat cumulé du graphique. Calculs des contrastes des couleurs opaques principales: texte sombre 13,82:1; secondaire 8,41:1; champs 15,60:1; bouton principal 10,17:1. Cela ne constitue pas une certification de tous les états visuels. Aucune suite de tests métier ni transaction fictive exécutée; pages authentifiées et défilement réel restent à vérifier dans une session autorisée.


## Présentation des graphiques et de la connexion

Les profits sont présentés en deux cartes: courbes lissées de marge brute/résultat avec dégradés bleu et rouge, puis barres de bénéfices/pertes or et cyan. Les filtres existants s’appliquent aux deux vues. Les pertes sont dessinées sous zéro, avec la même unité que les bénéfices; elles ne sont pas empilées comme un revenu positif. En regroupement mensuel, les segments représentent les sommes des résultats journaliers positifs et négatifs et leur différence retrouve le résultat mensuel. La courbe utilise une interpolation sans dépassement des valeurs voisines. Les tableaux accessibles et les montants exacts sont conservés; aucun changement de formule côté base.

La connexion présente les quatre fonctions principales et donne la priorité au formulaire en mobile. Identité textuelle ATOM STORE en majuscules, sans monogramme dans le login, le menu ou la facture. Le favicon représente un colis sans lettre. Le thème clair/sombre et les comptes existants sont conservés.
