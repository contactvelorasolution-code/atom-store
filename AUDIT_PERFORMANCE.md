# Audit performance et accessibilité — 16 novembre 2026

Revue page par page du code, de la cascade CSS, des flux RPC et des formulaires. Compilation de production exécutée ; aucune transaction fictive ni test fonctionnel ajouté. Aucune mesure Lighthouse, LCP/CLS/INP ou vérification visuelle des pages protégées n’est revendiquée.

| Page | Constat et correction |
| --- | --- |
| Login | Identité chargée séparément, sans bloquer la session ; pas de remplacement d’un formulaire déjà rempli. Nom configurable, logo transparent, variante sombre facultative, dimensions réservées et bouton thème accessible. |
| Tableau de bord | Premier rendu dès réception de l’état, avant les profits ; chargement secondaire ciblé. Solde actuel séparé des flux historiques. Images avec dimensions et décodage asynchrone. |
| Produits | 60 cartes au premier rendu puis « Afficher plus », recherche sur tout le catalogue. Images lazy et dimensions réservées. Réduction du travail de rendu hors écran. |
| Ventes | Recherche serveur temporisée, pagination 100 conservée, pas de rechargement de l’état global à chaque visite. Impression A5 directe conservée. |
| Mouvements / réception | Pagination 100 conservée. Correction critique : un champ nommé `id` masque la propriété `form.id` ; le routeur submit utilise désormais `getAttribute('id')`, évitant le submit natif/reload sur les formulaires concernés. |
| Contacts | 100 lignes au premier rendu, affichage progressif ; recherche sur tous les contacts. |
| Caisse & rapports | Espacement de 24 px entre récapitulatif et flux par moyen de paiement. Rapport demandé à l’ouverture de la page ; données historiques conservées. Solde courant par moyen de paiement calculé depuis l’ouverture à zéro autorisée. |
| Profits | RPC détaillé réservé à cette page ; données résumées sur dashboard, filtres et tableaux accessibles conservés. Pas de fetch global superflu lors de la navigation. |
| Paramètres | Module de détourage chargé uniquement lors d’un upload. Images PNG de 800 px maximum après traitement, UUID immuables et cache long. Nom appli, logos clair/sombre et identité facture indépendants. |
| Compte | Routage de formulaire sûr, labels explicites et autocomplete conservés. |

## Accessibilité et stabilité
- Focus visible, navigation clavier, cibles mobiles de 44 px et zoom utilisateur conservés.
- Respect de `prefers-reduced-motion` ; dimensions explicites des images ; montants tabulaires et cartes contenant leurs débordements.
- Le nom est du texte échappé et le logo n’introduit pas de HTML personnalisé.
- Branding public limité à nom et chemins des logos ; table publique en lecture seule avec RLS, aucune écriture anonyme. Les produits restent dans leur bucket privé.
- Le fond est retiré seulement s’il est uni et cohérent aux quatre coins ; pas de détourage universel d’une photo. Option désactivable et logo sombre distinct possible. Les pixels du dessin reliés au fond peuvent être concernés : utiliser un PNG transparent pour un résultat précis.

## Limites restant à mesurer
L’état initial transporte encore le catalogue, contacts et métriques des trois périodes ; les grandes bases nécessiteront une API paginée par module. L’affichage progressif réduit le DOM mais ne réduit pas ce payload. Les CSS historiques se superposent et ne sont pas encore divisées par route. Les graphiques sont des SVG légers intégrés au bundle principal. Une mesure sur mobile réel et réseau lent est encore nécessaire pour quantifier les gains et ajuster les réservations de hauteur ; aucune performance « parfaite » n’est affirmée.

## Caisse
Ouverture à 0 Ar pour chaque mode le 16 novembre 2026, à l’heure exacte enregistrée en base. Les ventes/dépenses antérieures restent dans les rapports. Les nouveaux paiements, dépenses et corrections alimentent le solde après cette date. Cette ouverture n’est ni une vente ni une dépense et n’affecte pas les profits.
