# Tester le site (c'est un site web, pas une application)
Il s'ouvre dans le navigateur, sur ordinateur et téléphone. Rien à installer pour les visiteurs.

## 1. Test en local
Prérequis : Node.js 18+, un projet Supabase configuré (voir README). `npm install` puis `npm run dev`, ouvrir http://localhost:3000.
Test sur téléphone : même Wi-Fi, ouvrir http://<IP-de-l-ordinateur>:3000. La caméra du scanner exige HTTPS : pour la tester, déployer sur Vercel (étape 2).

## 2. Test en ligne
Mettre le dossier sur GitHub, l'importer sur Vercel, ajouter les 3 variables d'environnement. Vous obtenez une adresse https://xxx.vercel.app utilisable sur téléphone.

## 3. Scénarios (cases à cocher)
- [ ] L'accueil s'affiche (ordinateur et téléphone).
- [ ] Inscription : le formulaire mène à la page de paiement ; un e-mail ou téléphone invalide est refusé.
- [ ] Envoi de preuve : une référence + un reçu JPG/PNG/PDF passent ; un fichier .exe ou > 5 Mo est refusé.
- [ ] Réutiliser la même référence de transaction avec une autre inscription : refusé.
- [ ] « Mon ticket » (avant validation) : message « en attente », aucun QR Code.
- [ ] Navigation privée, aller sur /admin : redirection vers la connexion.
- [ ] Se connecter avec un compte absent de la table administrators : accès refusé.
- [ ] Admin > Paiements : la demande apparaît (le compteur du tableau de bord se met à jour en 15 s) ; voir le reçu.
- [ ] Refuser avec un motif : « Mon ticket » affiche le refus, pas de QR Code.
- [ ] Confirmer une autre demande : « Mon ticket » affiche le QR Code ; le PDF se télécharge.
- [ ] Mauvais téléphone + bonne référence sur « Mon ticket » : refusé.
- [ ] Admin > Scanner : premier scan = ACCÈS AUTORISÉ ; second scan = TICKET DÉJÀ UTILISÉ ; texte quelconque = TICKET INVALIDE.
- [ ] Deux scans simultanés (deux onglets admin sur le même QR) : un seul est autorisé.
- [ ] Participants : recherche, filtre, export CSV.
- [ ] Paramètres : changer le nom, un prix, un numéro ; vérifier sur le site public.
- [ ] Dans Supabase, activity_logs et scan_logs contiennent les opérations.
- [ ] Sécurité : avec la clé anon, une requête sur participants ou payments depuis la console doit renvoyer 0 ligne.
Avant le jour J : supprimer les inscriptions de test (tables registrations, payments, tickets, participants).
