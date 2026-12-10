# Billetterie du festival (Next.js + Supabase)
1. Supabase : nouveau projet, SQL Editor, coller `supabase/schema.sql`, exécuter.
2. Compléter `events`, `ticket_types`, `payment_methods` (Table Editor). Rien n'est inventé : tout est "À définir" au départ.
3. Authentication > Users : créer le compte organisateur (désactiver les inscriptions publiques dans Auth > Providers > Email), puis `insert into administrators(auth_user_id) values('<uuid>');`
4. `cp .env.example .env.local`, remplir les 3 clés (Project Settings > API), `npm install`, `npm run dev`.
5. Vercel : importer le dépôt, ajouter les 3 variables d'environnement, déployer. HTTPS est automatique.
Sécurité : tables en RLS sans accès public, écritures et fonctions (confirm/reject/scan) uniquement via le serveur, service role jamais exposé, bucket `receipts` privé (liens signés 5 min), `/admin` protégé par middleware + vérification serveur dans chaque page et action. Dans Auth > Rate limits, réglez la limite de connexions ; dans Auth > Sessions, définissez l'expiration par inactivité.
