# Fametrahana ATOM Store amin’ny Supabase sy Vercel

## Mise à jour interface orange 1.1

- **Raha mbola tsy nametraka Supabase:** INSTALL.sql vaovao ihany no alefa, efa misy ny statistiques nécessaires.
- **Raha efa nametraka ny V1:** alefaso **supabase/UPDATE_INTERFACE.sql**. Aza averina INSTALL.sql; tsy misy donnée fafàna amin’ilay UPDATE_INTERFACE. Avy eo soloy ny source ao amin’ny dépôt, dia redéployez Vercel.
- Ny sidebar fotsy, carte orange, KPI, graphiques sy liste produits dia manaraka ny référence. Amin’ny téléphone dia milahatra mitsangana ireo cartes ary mijanona ny navigation ambany.
- Aucune suite de tests ni contrôle navigateur exécuté; compilation de production uniquement.


Ity dossier ity no source vaovao. Tsy ilay fichier HTML taloha intsony no déployé-na. Tsy misy compte na projet externe noforonina automatique.

## 1. Supabase

1. Midira ao amin’ny https://supabase.com/dashboard ary mamoròna **projet vaovao natokana ho an’ny A-TOM**. Aza ampiharina amin’ny base an’ny logiciel hafa ny script.
2. Tehirizo amin’ny toerana azo antoka ny mot de passe de base. Tsy ampidirina ao amin’ny frontend io.
3. Rehefa vonona ny projet, sokafy **SQL Editor > New query**.
4. Adikao manontolo ny contenu an’ny `supabase/INSTALL.sql`, dia **Run**.
5. Script installation indray mandeha izy io. Raha efa vita dia aza averina alefa: tsy script de reset na mise à jour.
6. Ny tables dia ao amin’ny schéma `atom_private`. Tsy mila ampidirina ao amin’ny « Exposed schemas » io schéma io. Ny fonctions `atom_state`, `atom_mutate`, `atom_revision` ao amin’ny `public` ihany no ampiasain’ny application.
7. Avelao mandeha ny Data API ary ataovy exposed ny schéma `public`. Ny fonctions no manamarina utilisateur sy rôle, ary tsy omena accès direct aux tables ny navigateur.

## 2. Compte administrateur voalohany

1. Sokafy **Authentication > Users > Add user / Create user**.
2. Mamoròna compte amin’ny e-mail-nao sy mot de passe matanjaka. Ataovy confirmé ny e-mail raha misy safidy auto-confirm.
3. Sokafy `supabase/BOOTSTRAP_ADMIN.sql`.
4. Soloina amin’ilay e-mail vao noforonina ny `VOTRE_EMAIL@example.com`. Azonao ovaina koa ny nom affiché `Mickael`.
5. Alefaso ao amin’ny SQL Editor ilay script efa novaina.
6. Ao amin’ny réglages Authentication, désactivez ny création libre de comptes raha tsy ilaina. Na misy compte Auth vaovao aza, tsy mahazo données izy raha tsy nahazo autorisation ao amin’ny profils.

**Tsy afaka mifindra ho azy ny anciens mots de passe ao amin’ny HTML.** Supabase Auth no mitantana ny nouveaux comptes.

## 3. Alaina ireo valeurs publiques roa

Ao amin’ny Connect na Project Settings / API an’ny Supabase, alao:

| Variable Vercel | Valeur |
|---|---|
| `VITE_SUPABASE_URL` | URL toy ny `https://xxxxx.supabase.co` |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Clé publique `sb_publishable_...` |

Tsy ampiasaina ny `service_role`, `sb_secret_...`, mot de passe de base, na JWT secret. Ny publishable key dia public par conception: ny autorisations ao amin’ny base no miaro ny données.

Ity configuration ity dia natao ho an’ny domaine Supabase standard `.supabase.co`. Raha custom domain no ampiasaina dia mila ovaina ny validation URL sy ny CSP ao amin’ny `vercel.json`.

## 4. Mandefa source amin’ny GitHub

1. Décompressez ny ZIP. Ny dossier misy `package.json` no racine du projet.
2. Mamoròna dépôt GitHub privé.
3. Ampidiro ireo fichiers ao anatin’ny dossier: `src`, `public`, `supabase`, `index.html`, `package.json`, `package-lock.json`, `vercel.json`, `.gitignore`, `.env.example` ary documents.
4. Aza ampidirina ny `node_modules`, `.env`, sauvegarde JSON an’ny boutique, na dossier `dist` avy amin’ny compilation locale.
5. Raha tsy hita ireo fichiers manomboka amin’ny point, ampidiro amin’ny Git na amin’ny éditeur, fa tsy amin’ny copier-coller navigateur fotsiny.

## 5. Déploiement Vercel

1. Ao amin’ny https://vercel.com/new, manao **Import** an’ilay dépôt.
2. **Framework Preset:** Vite.
3. **Root Directory:** dossier misy `package.json`. Raha ny dossier manontolo no nampidirina tao anatin’ny dépôt, safidio `atom-tech-stock`; raha contenu ihany no napetraka amin’ny racine, avelao racine.
4. **Node.js:** 24.x.
5. **Install Command:** `npm ci`.
6. **Build Command:** `npm run build`.
7. **Output Directory:** `dist`.
8. Ampidiro ireo variables roa etsy ambony **alohan’ny Deploy**, amin’ny Production sy Preview raha samy ampiasaina.
9. Tsindrio **Deploy**.
10. Raha nampiana na novaina taorian’ny build ny variable dia manao **Redeploy**: Vite mampiditra azy ireo mandritra ny compilation.
11. Ao amin’ny Supabase Authentication > URL Configuration, apetraho ho Site URL ny URL Vercel production. Tsy mampiasa redirect ny connexion e-mail/mot de passe amin’ity V1 ity.

Tsy misy clé serveur ilaina amin’ny Vercel. Ny frontend dia miantso fonctions Supabase izay manatanteraka opération iray manontolo ao anatin’ny transaction.

## 6. Mamerina ny données taloha

**Ataovy alohan’ny hamoronana produit, vente na dépense vaovao.**

1. Sokafy ny application Vercel, dia midira amin’ilay compte administrateur Supabase.
2. **Plus > Paramètres > Importer l’ancienne sauvegarde**.
3. Safidio `atom-stock-sauvegarde-2026-11-15.json` izay efa anananao.
4. Vakio ary cochez ny confirmation de migration, dia Importer.

Ny script dia:

- Mitahiry ny quantités présentes, sans rejouer les anciennes ventes.
- Mamorona mouvement « Stock initial importé » ho an’ny produit tsirairay.
- Mitahiry numéros de facture, clients ao amin’ny commandes, montants ary dates.
- Mamindra commandes payées, en attente ary annulées.
- Mamindra dépenses.
- Manohy numérotation aorian’ny facture farany.
- Tsy mamindra anciens comptes, hashes na mots de passe.

**Hypothèse tokony ho fantatra:** tsy nanana statut livraison mahaleo tena ilay HTML. Ny commandes historiques tsy annulées dia raisina ho efa livrées. Ny payées dia raisina ho encaissées amin’ny total, frais de livraison inclus. Ny sommes mbola any amin’ny livreur dia mila rapprochement manuel; tsy azo foronina avy amin’ny sauvegarde ny événements tsy voarakitra tao. Raha tsy mety amin’ny tena zava-misy io hypothèse io dia aza alefa ilay import aloha.

Ireo produits efa supprimés nefa mbola voatonona amin’ny facture dia haverina ho fiches historiques archivées, quantité zéro. Tsy averina foronina ny historique stock taloha.

Ny import dia transaction iray: raha misy erreur dia tsy voasoratra amin’ny ampahany ny données. Tsy afaka averina indroa amin’ny base efa feno izy.

## 7. Manampy administrateur na mpiasa vaovao — version 1.2

1. Midira amin’ny compte administrateur actif ao amin’ny ATOM Store.
2. **Plus > Paramètres > Équipe & autorisations > Créer un compte**.
3. Ampidiro ny nom, e-mail, rôle ary mot de passe initial.
4. Raha administrateur hafa no ilaina dia fidio **Administrateur**. Samy manana droits complets izy rehetra.
5. Hamarino ny adresse sy droits, dia validez.
6. Tonga dia afaka mifandray amin’ny e-mail sy mot de passe ilay olona; tsy misy invitation e-mail miandry.
7. Ao amin’ny **Mon compte** no hanovany ny mot de passe.

Ny mot de passe dia 12 caractères minimum, misy majuscule, minuscule ary chiffre. Tsy tehirizina anaty journal na navigateur ilay mot de passe initial. Ny administrateur no mampita azy amin’ilay olona amin’ny fomba mahazatra azy.

**Compte existant** dia mbola azo ampiasaina raha efa misy compte Auth ka mila omena profil/rôle amin’ny UID. Ny **Créer un compte** kosa tsy mila UID ary izy no fomba mahazatra ho an’ny nouveaux utilisateurs.

| Rôle | Accès |
|---|---|
| Administrateur | Stock, ventes, coûts d’achat, marges, caisse, paramètres et utilisateurs |
| Gestionnaire | Stock et mouvements, inventaires, fournisseurs/clients, ventes; sans coûts ni marges |
| Vendeur | Catalogue, clients, commandes, livraison et encaissements |

Raha tapaka ny connexion mandritra ny création, avereno amin’ireo informations sy mot de passe initial ireo ihany. Ny identifiant de requête no ahafahana mamerina ilay création nefa tsy manao compte doublon. Aza mamafa ny stockage du navigateur raha mbola tsy fantatra ny résultat.

### Fametrahana technique 1.2 amin’ny base efa misy

- Alefaso indray mandeha **supabase/UPDATE_TEAM.sql** sy **supabase/UPDATE_STATE_12.sql**.
- Déployez ny fonction **team-admin** ao amin’ny `supabase/functions/team-admin`.
- Ny clé service_role dia environnement serveur Supabase ihany; aza ampidirina amin’ny variables VITE.
- Efa napetraka amin’ny projet Supabase hébergé an’ny ATOM Store ireo tamin’ity livraison ity.

## 8. Ampiasaina amin’ny téléphone

- Ouvrir l’URL Vercel en HTTPS dans Chrome/Safari.
- Navigation ambany: Accueil, Stock, Vendre, Ventes, Plus.
- Azo atao « Ajouter à l’écran d’accueil » avy amin’ny menu navigateur. Tsy fonctionnement hors ligne izany.
- Ny entrée/sortie/inventaire dia ao amin’ny Accueil na Plus > Mouvements.
- Mitaky Internet ny opérations. Tsy misy données métier voatahiry ho cache hors ligne.
- Si connexion interrompue après validation, « Reprendre » renvoie la même opération avec le même identifiant, sans la doubler.
- Aza mamafa sessionStorage na navigateur raha mbola misy opération miandry confirmation. Aza mamorona indray io vente io amin’ny appareil hafa mandra-pahafantatra ny état.

## 9. Impression & sauvegarde

- Dans une commande, **Facture / impression**, puis A4 ou Ticket 80 mm.
- Pour PDF, choisissez « Enregistrer au format PDF » dans la fenêtre d’impression.
- Pour ticket, choisir le papier 80 mm dans le pilote; désactiver en-têtes/pieds du navigateur. Le document propose 80 × 250 mm; adaptez la longueur du rouleau dans le pilote si nécessaire.
- L’impression mobile dépend de l’imprimante et du système. Pas de driver ESC/POS direct ni Bluetooth natif incorporé.
- Export CSV disponible pour produits et flux. Excel peut ouvrir ces CSV; il n’y a pas d’export XLSX natif dans cette V1.
- Export JSON complet dans Paramètres. L’import historique n’est pas un outil de restauration de cet export V1.
- Prévoir séparément une stratégie de sauvegarde PostgreSQL Supabase adaptée au projet et conserver les exports hors de la base.

## 10. Si un blocage apparaît

| Message / symptôme | Action |
|---|---|
| Configuration requise | Vérifier les deux variables puis redéployer Vercel |
| Fonction `atom_state` introuvable | Exécuter INSTALL.sql; vérifier Data API et schéma public exposé |
| Compte non autorisé | Créer le profil via BOOTSTRAP_ADMIN ou via l’administrateur |
| Invalid login credentials | Vérifier e-mail, mot de passe et confirmation du compte Auth |
| Stock insuffisant | Actualiser; une autre vente peut avoir réservé les unités |
| Produit modifié / stock changé | Rouvrir le formulaire avec les valeurs actuelles |
| Base doit être vide | Ne pas réimporter; ce bouton est réservé à la migration initiale |
| Connexion interrompue | Reprendre l’opération en attente; ne pas la recréer |

## État de livraison

Projet hébergé sur Vercel et Supabase configuré. Migrations appliquées et service team-admin déployé. Compilation de production et statut du déploiement contrôlés; pas de scénario fonctionnel ni de contrôle navigateur ou imprimante exécuté, à la demande précédente de l’utilisateur.

## Photos dans Supabase Storage — 1.4

Dans le dashboard Supabase, ouvrir **Storage > product-photos**. Le bucket est privé. Un utilisateur actif peut voir les photos dans ATOM Store; seul un administrateur peut en envoyer ou modifier.

Après le déploiement, actualiser ATOM Store en étant connecté administrateur. Les anciennes photos base64 se transfèrent en arrière-plan. Un message indique les transferts réussis. En cas d’interruption, actualiser plus tard pour reprendre. Les anciennes photos restent visibles jusque-là.

Pour les sauvegardes : conserver également les fichiers du bucket, car l’export JSON contient leurs chemins et ne remplace pas une sauvegarde Storage.

### Paramètres de facturation
Sur une installation existante, appliquer `supabase/UPDATE_DOCUMENTS.sql` après les mises à jour précédentes. Le stockage privé `product-photos` reçoit aussi les logos ; les anciens objets sont conservés pour les factures historiques. Les nouvelles ventes figent l’identité et les conditions commerciales. Les factures anciennes ne reçoivent pas rétroactivement les nouveaux textes. Les champs sont du texte brut, jamais du HTML.

### Identité et solde courant
Appliquer dans l’ordre `UPDATE_BRANDING.sql`, `UPDATE_BRANDING_RLS.sql`, puis `UPDATE_CASH_OPENING.sql` sur une installation existante. **La dernière migration initialise une ouverture de caisse à zéro à sa date d’exécution ; ne pas la réappliquer pour rejouer une remise à zéro.** Les historiques et profits restent indépendants du solde courant. Le bucket public `brand-assets` est réservé aux logos destinés au login ; les produits restent privés. Le traitement de fond uni est optionnel, chargé à la demande, et ne remplace pas un détourage manuel pour une image complexe.

### Point de vente / Livraisons
Appliquer `supabase/UPDATE_POS_DELIVERIES.sql` après les migrations précédentes. Cette migration ajoute distribution, timing de paiement et horaire de livraison, sans réécrire les montants historiques. Les confirmations de livraison peuvent inclure un paiement atomique. Les heures saisies sont interprétées dans le fuseau Madagascar (+03:00).

### Recherche de photos
Appliquer `UPDATE_PRODUCT_IMAGES.sql` et déployer `supabase/functions/product-image` avec la vérification d’identité intégrée (config.toml). Aucune clé de moteur payant requise : Wikimedia Commons. Dans Produits, l’admin peut lancer « Compléter les photos manquantes » et suivre le pourcentage ; les images sans correspondance assez précise ou fond blanc restent inchangées. Les fichiers sont stockés dans le bucket privé product-photos. Conserver les crédits lors des exports/publications des images.

### Source Bing Images
La recherche utilise le service de vignettes Bing par requête, comme le projet `podowski261/stockflow` : `https://tse1.mm.bing.net/th?q=...`. Elle ne lit pas le HTML de Bing Images et ne nécessite aucune clé. Les mots français sont traduits, les références exactes conservées et le type de produit anglais ajouté (laptop, USB hub, keyboard, mouse…). Le rafraîchissement utilise des variantes. Les photos restent contrôlées pour un fond blanc et stockées dans Supabase Storage. L’upload manuel et « Ouvrir Bing Images » restent disponibles. Les droits restent définis par le site source ; Bing ne fournit pas une licence générale de réutilisation. Déployer `product-image` avec la dépendance `src/image-keywords.js`, puis appliquer `UPDATE_BING_IMAGES.sql` après `UPDATE_PRODUCT_IMAGES.sql`.

## Commandes en ligne, livreurs et colis régionaux

Migration `supabase/UPDATE_ONLINE_DELIVERIES.sql` (additive, rejouable) : rôle « Livreur », suivi des livraisons sur les ventes, régions de Madagascar avec délais estimés depuis Antananarivo (table `atom_private.regions`, modifiable en SQL), remises d’espèces des livreurs. Redéployer aussi `team-admin` (rôle livreur accepté).

- **Commande en ligne** (Ventes › Commande en ligne) : produits disponibles, panier, client, adresse, horaire facultatif, « Déjà payé » ou « Payé à la livraison », livraison à domicile ou colis vers une région. Le stock est réservé à la création.
- **Livraisons** : onglets À assigner, En cours, Colis & accusés, Échecs, Terminées, Livreurs & encaissements, avec rappels (à assigner, retards, colis dont l’arrivée estimée est dépassée sans accusé, livraisons annulées par le livreur, espèces non remises).
- **Livreur** : créer le compte dans Paramètres › Équipe avec le rôle « Livreur ». Il ne voit que ses livraisons : démarrer, livrée (encaissement), reporter (nouvelle date), annuler (motif obligatoire), colis remis au transporteur. Il n’a accès ni au catalogue, ni aux clients, ni aux ventes.
- **Colis régional** : expédié (transporteur, n° de suivi) puis l’administrateur valide l’accusé de réception ; le stock sort à ce moment-là.
- **Espèces des livreurs** : montant encaissé en espèces par chaque livreur moins les remises enregistrées par l’administrateur.
