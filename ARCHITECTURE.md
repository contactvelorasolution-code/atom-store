# Architecture et règles métier — V1

## Accès

Une seule boutique par base dédiée. Aucun secret serveur dans le navigateur. Supabase Auth fournit la session; `atom_private.profiles` détermine les permissions en base. Chaque appel vérifie `auth.uid()` et l’état actif du profil, sans rôle issu de user_metadata.

Les tables ont RLS activé et ne sont accessibles directement ni par anon ni par authenticated. Le schéma privé n’est pas exposé. Les trois fonctions publiques sont SECURITY INVOKER; elles délèguent à des fonctions privées SECURITY DEFINER avec search_path vide, noms de tables qualifiés et autorisation explicite. EXECUTE est révoqué à PUBLIC/anon. L’élévation est limitée à l’API métier contrôlée, pas à des tables arbitraires.

Les données retournées à un non-administrateur excluent coûts d’achat, coûts des mouvements, coûts historiques des ventes, dépenses, paiements détaillés et profils d’équipe. Le total déjà payé d’une commande reste visible pour encaisser son solde.

## Stock et concurrence

Les écritures sont sérialisées par un verrou transactionnel consultatif unique à la boutique, avec des verrous de lignes lors des sorties. Cette stratégie volontairement simple convient à une petite équipe; elle limite le débit d’écriture d’une boutique très importante.

- Réception : quantité physique augmente; coût moyen pondéré si un prix est saisi par admin.
- Sortie motivée : diminue le physique, sans toucher aux réservations.
- Comptage : ajuste le physique, rejette un résultat inférieur au réservé; version produit contrôlée contre le formulaire initial.
- Vente remise : diminue physique et crée un mouvement.
- Commande à livrer : augmente réservé; physique inchangé.
- Livraison : diminue physique et réservé dans la même transaction.
- Annulation réservée : libère réservé.
- Annulation livrée : retour total, reprend le coût historique dans le coût moyen, mouvement de retour.
- Paiements : événements séparés et montants plafonnés au solde restant; remboursement négatif à l’annulation.

Quantités entières, stock non négatif, réservé ≤ physique, SKU et série uniques si renseignés. Une fiche avec numéro de série ne peut contenir plus d’une unité. Pour plusieurs ordinateurs suivis individuellement, créer une fiche par numéro de série.

Les prix applicables à une vente et ses coûts sont pris en base, jamais imposés par le client. Le changement de prix courant ne modifie pas les lignes historiques. Remises fixes ou pourcentage réservées à l’admin.

Les fonctions sont atomiques: stock, numérotation, commande, paiement et journal de requête réussissent ensemble ou sont annulés ensemble. Un identifiant UUID stable empêche le rejeu d’une même requête. Le navigateur garde une écriture en attente dans sessionStorage jusqu’à un résultat confirmé. En cas d’incertitude réseau, les écritures suivantes sont bloquées jusqu’à reprise de cette requête.

Les requêtes de reprise sont liées à l’auteur et au contenu exact. Le journal contient les payloads métier et demande une politique de rétention à prévoir; ne pas le supprimer tant que des opérations peuvent être rejouées.

## Mobile et données

HTML/CSS/JS natif avec Vite, Supabase JS exact et lockfile. Pas de bibliothèque UI ni de fontes externes. Photos JPEG redimensionnées à 480 px, stockées dans PostgreSQL comme données image; choix simple pour le petit catalogue existant. Pour un grand catalogue, déplacer les photos vers Supabase Storage avec policies adaptées.

Catalogue et contacts chargés intégralement; commandes et mouvements paginés par 100. Les recherches de commandes/mouvements portent sur la page chargée, annoncé dans l’interface. Un compteur de révision léger est interrogé toutes les 30 s pour éviter de retélécharger les photos sans changement. Rafraîchissement suspendu pendant une modale; les prix et quantités restent revalidés côté base au moment d’enregistrer.

L’admin charge les événements financiers complets pour filtrer les rapports et exports. À grand volume, remplacer ce calcul local par agrégats SQL paginés et filtrés. Il ne s’agit pas d’un abonnement Realtime instantané.

## Caisse et rapports

Encaissements nets = paiements positifs − remboursements, à leur date réelle.
Ventes nettes = ventes livrées après remise − retours à leur date d’annulation, hors frais livraison.
Marge brute = ventes nettes − coût historique net des produits correspondants.
Décaissements nets = dépenses − corrections à leur date d’annulation.
Flux net = encaissements nets − décaissements nets. Ce n’est pas un solde bancaire ni de caisse sans ouverture/relevé initial.

Les frais de livraison encaissés sont compris dans les paiements. Une somme reversée à un livreur se saisit comme dépense. Aucun sous-compte livreur dédié dans cette V1.

## Migration

L’import historique est réservé à l’admin dans une base métier vide. Il accepte le JSON du HTML, crée des stocks initiaux et ne rejoue pas les anciennes ventes. Les anciens comptes sont ignorés. Le stock antérieur aux quantités importées ne peut pas être reconstitué.

Les commandes non annulées sont supposées livrées puisque l’ancien HTML ne distinguait pas la livraison; confirmation explicite dans l’interface. La migration conserve les prix d’achat par ligne si disponibles, sinon utilise le coût produit importé. Les versements historiques de frais livreur ne sont pas reconstruits: le HTML utilisait des indicateurs ambigus.

## Périmètre livré et suites

Version exploitable comme base de gestion pour une boutique, avec configuration Supabase requise. Ne comprend pas encore: multi-boutiques, achats fournisseurs avec réceptions partielles structurées, inventaire par session multi-produits, transferts, retours partiels/avoirs, workflow SAV/garantie, clôture de caisse avec comptage et solde d’ouverture, dette fournisseur, exports XLSX, stockage hors ligne, notifications push ou driver imprimante natif.

Ces modules doivent utiliser les mêmes transactions et contrôles de rôle lors de leur ajout. Les confirmations « annuler » actuelles correspondent à un retour intégral, jamais à une reprise partielle.

## Vérification

Relecture du code et compilation de production uniquement. Aucun test fonctionnel ou navigateur, aucune exécution du SQL et aucun accès à une base Supabase réelle n’ont été réalisés. Une compilation réussie ne garantit pas le résultat des fonctions SQL ni la compatibilité imprimante.

## Statistiques dashboard 1.1

La fonction state renvoie douze mois de quantités agrégées sur tout l’historique correspondant, sans dépendre de la pagination des commandes. Les montants mensuels ne sont retournés qu’aux administrateurs. Le classement produits utilise les quantités des commandes actuellement livrées sur l’historique complet. Les données restent calculées côté PostgreSQL.

Le graphique orange/bleu/jaune présente les statuts actuels à la date de création de la commande, tandis que le rapport financier utilise les dates d’événements. « Santé du stock » est le pourcentage de références au-dessus du seuil d’alerte : ce n’est pas une prévision ni un objectif inventé.
