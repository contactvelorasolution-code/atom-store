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

HTML/CSS/JS natif avec Vite, Supabase JS exact et lockfile. Pas de bibliothèque UI ni de fontes externes. Photos nouvelles redimensionnées à 480 px, puis envoyées au bucket privé Supabase product-photos. PostgreSQL conserve le chemin, pas le contenu base64. Les anciens fichiers base64 sont migrés automatiquement au prochain chargement administrateur. Les URLs signées durent une heure et sont renouvelées lors des chargements de données.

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

Relecture du code et compilation de production uniquement. Aucun test fonctionnel ou navigateur n’a été exécuté. Les scripts SQL ont ensuite été appliqués au Supabase hébergé et les déploiements ont été suivis jusqu’à leur résultat. Une compilation réussie ne garantit pas le résultat des fonctions SQL ni la compatibilité imprimante.

## Statistiques dashboard 1.1

La fonction state renvoie douze mois de quantités agrégées sur tout l’historique correspondant, sans dépendre de la pagination des commandes. Les montants mensuels ne sont retournés qu’aux administrateurs. Le classement produits utilise les quantités des commandes actuellement livrées sur l’historique complet. Les données restent calculées côté PostgreSQL.

Le graphique orange/bleu/jaune présente les statuts actuels à la date de création de la commande, tandis que le rapport financier utilise les dates d’événements. « Santé du stock » est le pourcentage de références au-dessus du seuil d’alerte : ce n’est pas une prévision ni un objectif inventé.

## Équipe 1.2

L’Edge Function team-admin vérifie le bearer auprès de Supabase Auth, puis le rôle admin actif via RPC. La validation JWT automatique de la passerelle est désactivée pour compatibilité avec les clés asymétriques; l’authentification est effectuée explicitement dans la fonction avant toute opération privilégiée.

La clé service_role est lue uniquement dans l’environnement serveur Supabase; elle n’est ni envoyée au navigateur ni stockée dans le dépôt. Une fonction RPC service-only valide à nouveau l’administrateur et gère la création du profil. Les comptes salariés créés par un administrateur sont confirmés par ce dernier lors de leur création; ce n’est pas une inscription publique ni une invitation par e-mail. Le mot de passe initial est choisi par l’administrateur et doit être communiqué séparément.

Un identifiant de requête et des métadonnées serveur permettent de reprendre une création interrompue entre Auth et le profil, sans créer un autre compte. Le navigateur ne conserve que nom, adresse, rôle et identifiant, jamais le mot de passe. Le journal team_audit conserve l’auteur, la date, le compte et le rôle.

Le rôle vendeur ne peut pas invoquer le provisionnement. Les fonctions service-only sont révoquées à PUBLIC/anon/authenticated. Le compte connecté ne peut pas modifier sa propre autorisation avec la fonction métier; les écritures de profils et de créations sont sérialisées pour éviter une perte concurrente d’administration.

## Photos et dashboard 1.4

Le bucket product-photos est privé, limité aux JPEG/PNG/WebP de 3 Mo. Les utilisateurs actifs peuvent obtenir des URLs signées, tandis que les opérations d’écriture exigent le rôle administrateur. Un lien déjà signé reste utilisable jusqu’à son expiration d’une heure, même si le compte est désactivé entre-temps.

La migration automatique ne modifie le chemin en base qu’après réussite de l’upload et si la photo source est toujours celle attendue. Elle ne touche ni au stock ni au prix. Les photos base64 restent affichables tant qu’elles ne sont pas transférées. Des objets non référencés peuvent rester après une saisie annulée ou une modification concurrente; un nettoyage contrôlé pourra être ajouté.

Le dashboard administratif calcule les flux de caisse sur 7 jours, le mois ou l’année à partir des événements réels de paiements, dépenses et corrections. Il ne présente pas ces flux comme un solde comptable avec fonds d’ouverture. Les comptes non administrateurs voient les agrégats de stock et de commandes autorisés, sans les données de caisse ni coûts.
