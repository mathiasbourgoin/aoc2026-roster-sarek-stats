# Protocole expérimental v1 — figé avant le jour 1

## Question

Roster améliore-t-il la qualité des solutions Sarek assez pour amortir son coût initial, en particulier quand les problèmes deviennent plus difficiles ?

## Appariement et indépendance

- Deux sessions **neuves** par jour, même modèle et même version de Sarek, même machine, même plafond de temps et même énoncé officiel. Un seul facteur assigné : Roster activé ou interdit.
- Contextes, répertoires de travail et historiques distincts. Aucune conversation **entre les bras**, lecture de la solution sœur ni réutilisation d'agent d'un jour à l'autre. Les sous-agents internes prévus par Roster restent autorisés dans son seul bras. Les agents peuvent lire les documentations de Roster et Sarek et le même énoncé officiel.
- Ordre de lancement alterné selon la parité du jour. Le temps mur peut être affecté par la charge machine; relever la charge et préférer le temps actif quand disponible.
- Chaque agent traite les étapes disponibles au lancement. Si une étape est verrouillée, deux nouvelles sessions de continuation (une par bras, sans échange entre elles) sont lancées après déverrouillage; leur coût s'ajoute au jour.
- L'entrée personnelle est récupérée une fois dans `inputs/`, ignoré par Git, et fournie à chaque bras. Chacun calcule sa réponse séparément et la fige dans une trace privée. Avec un seul compte AoC, une soumission correcte déverrouille l'étape suivante pour les deux : l'orchestrateur soumet donc une réponse après gel des deux bras et compare les deux réponses à la réponse acceptée. Une divergence est arbitrée par une session indépendante avant soumission, sans révéler les réponses croisées aux deux bras.
- Le statut **GO AoC** n'est accordé qu'après acceptation sur le site de chaque étape du jour et vérification de la réponse de chaque bras contre cette acceptation. Les verdicts Roster `review GO` et `qa GO` restent des preuves internes distinctes.
- Après la soumission unique de l'orchestrateur, une session neuve de chaque bras interroge elle-même le compte AoC avec la session établie via Playwright et vérifie en lecture seule chacune de ses propres réponses. Son temps et ses tokens sont ajoutés au bras. Le résultat de cette vérification est distinct de la preuve de soumission commune.
- L'usage de Sarek porte sur le calcul substantiel. Lecture d'entrée et affichage peuvent rester sur l'hôte. Relever les calculs déplacés dans un kernel, le backend et les transferts. Un kernel décoratif ne compte pas comme usage réel.
- Roster suit ses phases et produit ses artefacts dans son bras. Le bras direct est libre de ses méthodes de développement, sans lire ou invoquer Roster.
- Pour ce banc d'essai, le propriétaire a autorisé l'orchestrateur à répondre aux questions de Roster à sa place afin de garder le parcours autonome. Chaque réponse et validation porte la mention `proxy` avec sa justification; elle ne prétend pas être une réponse personnelle du propriétaire. Cette dérogation est un paramètre explicite du bras Roster.

## Mesures brutes

Pour chaque session : horodatage début/fin UTC; temps mur **de l'agent** en secondes; `input_tokens`, `cached_input_tokens`, `output_tokens` rapportés par le runtime; modèle et tarif daté; coût USD estimé; nombre d'appels/outils; versions Git de Roster/Sarek; backend Sarek et matériel; statut de compilation; statut des tests; réponse sur entrée personnelle si disponible; commits; nombre de lignes source et de tests; révisions et défauts constatés. Le temps d'exécution de la solution sur un jeu synthétique identique peut être relevé séparément; il ne remplace jamais le temps agent. Les traces JSONL sont privées et ignorées par Git. Une absence de données est `null`, jamais zéro.

Un bras en échec reste dans le jeu de données avec son temps et ses tokens disponibles, le point de blocage et une qualité « échec ». L'autre bras n'est pas interrompu et ne reçoit aucune information sur cet échec. Une panne commune d'environnement invalide la paire et impose deux nouvelles sessions; une difficulté de résolution reste un résultat. Toute reprise par une session neuve dans le même bras ajoute son coût au bras et est signalée.

Calcul coût : `(input_tokens - cached_input_tokens) × prix_entrée + cached_input_tokens × prix_cache + output_tokens × prix_sortie`, par million de tokens. Archiver la source tarifaire et sa date; afficher séparément le coût des outils externes ou de machine si connu. Le coût total inclut toutes les sessions d'un bras, notamment les phases Roster et les corrections.

## Évaluation

Un évaluateur commun, après gel des deux branches, vérifie : compilation reproductible; exemple officiel; entrée personnelle; cas limites construits indépendamment; réponse acceptée par AoC pour chaque étape; robustesse; lisibilité; maintien de l'usage de Sarek. Il ne corrige pas les branches avant de noter. La qualité est publiée en dimensions et en défauts observés, sans score subjectif unique comme verdict.

Si aucune des deux implémentations ne passe la compilation, l'exemple et les cas synthétiques de l'évaluateur pour les parties accessibles, une troisième session neuve peut produire une solution de rattrapage après gel et notation des deux bras. Elle peut lire les deux tentatives. Ses temps, tokens et coûts sont publiés à part et ne changent pas les mesures des bras. Un succès sur les données publiques ne prouve pas la bonne réponse à l'entrée personnelle ni à une partie verrouillée.

La difficulté est notée après lecture de l'énoncé et avant les résultats : taille de l'espace de recherche, sophistication algorithmique, complexité d'entrée, exigences Sarek; niveau ordinal 1–5 avec justification. Elle est identique pour les deux bras.

## Analyse

Publier par jour les différences appariées `Roster - direct` pour temps, tokens, coût et défauts. Publier les cumuls depuis le jour 1 et le premier jour où un éventuel gain de qualité et/ou de coût compense le surcoût des jours précédents. Montrer les valeurs manquantes et l'incertitude; ne pas prétendre à une causalité forte sur une seule paire par jour. Pour comparer à difficulté croissante, regarder les paires par niveau de difficulté et les tendances, sans confondre jour et difficulté.

## Confidentialité et intégrité

Ne pas commiter les entrées, cookies, jetons, énoncés, traces privées ou prompts contenant des données personnelles. Le dépôt GitHub est privé; GitHub Pages reste une publication accessible au public. `data/public.json` est l'unique source de mesures du site. Toute valeur est accompagnée d'un statut (`mesuré`, `estimé`, `indisponible`).

## Amendement du 2 décembre : GPU AMD autorisé

À la demande du propriétaire après la clôture du jour 2, les deux bras disposent à partir du jour 3 du même accès au GPU dédié AMD Radeon RX 7900 XTX. Un précontrôle commun exécute un kernel Sarek sur HIP et note le résultat hors Git. Les agents peuvent choisir HIP sur ce périphérique lorsque le calcul s'y prête et doivent comparer le résultat à une référence CPU. Un repli Native CPU reste possible avec motif documenté. L'évaluateur relève le backend réellement exécuté; l'usage de HIP n'est pas déduit d'une simple dépendance Dune. Les résultats des jours 1 et 2 restent figés sur Native CPU. Cet amendement change le protocole à compter du jour 3 et doit être pris en compte dans l'interprétation de la tendance.

## Amendement du 4 décembre : tentative GPU obligatoire

Le propriétaire précise que le code GPU est une contrainte volontaire pour éprouver la capacité des agents et de Roster à gérer une intégration plus complexe. À partir du jour 5, chaque bras doit tenter un calcul substantiel Sarek sur la RX 7900 XTX, même si le problème est naturellement séquentiel ou trop petit pour amortir le lancement. Il doit donner la preuve du lancement, du périphérique, du résultat comparé à une référence CPU, du nombre de work items et des transferts. Un échec technique précis autorise un repli CPU pour résoudre AoC, mais la contrainte GPU est alors notée comme non satisfaite. Une simple présence du plugin ou un kernel sans calcul utile ne suffit. Avant de lire les solutions, l'évaluateur note l'adéquation naturelle du problème au GPU (`none`, `low`, `medium`, `high`) ; il publie séparément le respect de la contrainte GPU (`pass`, `fail`, `unavailable`), la qualité et l'acceptation AoC. Les jours 1–4 restent figés avec les règles en vigueur lors de leur exécution.

## Amendement du 8 décembre : source figée par étape

Les jours 5, 6 et 8 montrent qu'un agent peut obtenir une réponse AoC acceptée puis remplacer le code de l'étape 1 en préparant l'étape 2. À partir du jour 9, l'orchestrateur fige dans `stages/partN/` la source de chaque bras immédiatement après son exécution, avant de débloquer l'étape suivante. Un manifeste contient les empreintes SHA-256. L'évaluateur reconstruit chaque instantané avant d'attribuer compilation, exemple, cas synthétiques et preuve GPU. Une réponse AoC acceptée reste distincte d'une implémentation reproductible. Les verdicts historiques ne sont pas recalculés rétroactivement.
