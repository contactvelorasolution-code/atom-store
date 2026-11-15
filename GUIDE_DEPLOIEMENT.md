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

## 7. Manampy mpiasa

1. Créez leur compte e-mail dans Supabase Authentication > Users, avec e-mail confirmé.
2. Copiez leur **User UID**.
3. Ao amin’ny application: **Paramètres > Autoriser un compte**.
4. Apetraho ilay UID, nom affiché ary rôle.

| Rôle | Accès |
|---|---|
| Administrateur | Catalogue, mouvements, ventes, remises, remboursements, prix d’achat, marge, caisse, configuration, utilisateurs, import/export complet |
| Gestionnaire | Catalogue sans prix d’achat, entrées/sorties/inventaires, fournisseurs/clients, ventes et encaissements |
| Vendeur | Catalogue, clients, commandes, livraison et encaissements; sans coûts, marges, dépenses, configuration ni mouvements internes |

Ny gestionnaire dia afaka mandray stock nefa tsy mahita coût d’achat; amin’izay dia coût moyen actuel no ampiasaina. Raha misy nouveau prix fournisseur dia administrateur no manao réception miaraka amin’ilay prix.

Le rôle gestionnaire conserve l’accès aux ventes dans cette V1. Tous les comptes autorisés voient les commandes de la boutique. Les rôles et leur périmètre peuvent être affinés lors d’une version suivante.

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

Sources prêtes à configurer et compiler. Compilation Vite effectuée; aucun test fonctionnel, navigateur ou SQL exécuté à la demande de l’utilisateur. Le projet Supabase et le déploiement Vercel restent à créer/configurer par l’utilisateur. Le fonctionnement réel n’a donc pas encore été validé sur ces services.
