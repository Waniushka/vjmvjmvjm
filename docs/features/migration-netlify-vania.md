# Hébergement Netlify et e-mail du formulaire

> **Statut** : EN COURS (reste le test d'envoi réel) · **Ouvert** : 2026-11-09 · **Migration abandonnée** : 2027-01-02

## Situation
- Le site reste sur le projet Netlify `casavjm`, dans l'équipe de Jonathan. Domaine et OAuth GitHub du CMS y sont branchés.
- Le dépôt est `Waniushka/vjmvjmvjm` (GitHub de Vania). `casavjm` y est relié et déploie `main`.
- Le formulaire envoie lui-même l'e-mail à Vania : la limite de Netlify (notifications réservées aux membres de l'équipe) ne compte plus, d'où l'abandon de la migration.

## Reste
1. Envoyer un vrai message avec image et dessin, et confirmer que Vania le reçoit.
2. Tester la connexion à `/admin/` et « Publish Changes ».
3. Supprimer le projet Netlify `vjmvjmvjm` créé dans le compte de Vania : il construit aussi `main`, pour rien.

## Pièges
- Une variable Netlify ajoutée ou changée ne sert qu'au déploiement suivant.
- Si l'e-mail ne part pas, le message reste dans Netlify → Forms → `contact` et l'erreur est dans les logs de la fonction `contact-email`.

## Carte du code
> Mise a jour : 2027-01-02

| Fichier | Role |
|---------|------|
| `src/pages/contact.astro` | Formulaire Netlify `contact` (honeypot, image facultative réduite en JPEG et PNG du dessin en multipart, POST sur `/`) |
| `netlify/functions/contact-email.mjs`, `src/lib/contact-mail.mjs` | À chaque soumission vérifiée, e-mail à Vania avec image et dessin en pièces jointes, par le SMTP Infomaniak. Variables Netlify `SMTP_USER` et `SMTP_PASS` du projet `casavjm` ; les changer demande un redéploiement |
| `netlify.toml` | Build, Node/Python et branche `content` ignorée  |
| `public/admin/config.yml` | Backend GitHub du CMS : sa connexion passe par l'OAuth du projet Netlify |
| `.netlify/state.json` | Lien CLI vers `casavjm` |
