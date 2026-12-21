# Rapport de la séance 3

**Projet :** Robot modulaire à modules interchangeables
**Auteur :** Youssef JEMAI
**Date :** 17 novembre 2026

## 1. Objectif de la séance

Commencer la partie logicielle d'intelligence embarquée :

- la **reconnaissance d'objets** par la caméra (YOLO) ;
- la **commande vocale** par le microphone (Vosk) ;
- le **contrôle depuis le téléphone** par une page web (Flask) ;
- un premier **test matériel** : 4 capteurs ultrasons HC-SR04 sur une seule carte Arduino.

Toutes les pièces n'étant pas encore reçues, les programmes d'IA sont d'abord testés sur Mac (webcam et micro intégrés). Ils sont écrits pour tourner ensuite sur la Raspberry Pi sans réécriture. Le code se trouve dans `vision/`, `voix/`, `telecommande/` et `code/`.

---

## 2. Reconnaissance d'objets : YOLO

### Principe

YOLO (*You Only Look Once*) est un réseau de neurones de détection d'objets. Il analyse l'image **en une seule passe**, ce qui le rend assez rapide pour du temps réel :

1. l'image de la caméra est redimensionnée puis envoyée au réseau ;
2. le réseau prédit directement des **cadres** (position et taille), la **classe** de l'objet (personne, bouteille, chaise…) et un **score de confiance** ;
3. les cadres dont le score est inférieur au seuil (ici 0,5) sont éliminés, ainsi que les doublons.

Le modèle utilisé est **YOLO11n** (« nano »), la version la plus légère, déjà entraînée sur 80 classes d'objets courants (jeu de données COCO).

### Programme (`vision/yolo_test.py`)

- Capture d'image : webcam sur Mac, Camera Module 3 sur la Raspberry Pi (option `--picam`).
- Pour chaque image : détection, affichage des cadres et des images par seconde, liste des objets détectés dans le terminal.
- Cette liste servira à envoyer des ordres aux Arduino (suivi de cible).

### Test sur la télécommande (téléphone)

La détection YOLO a été testée en direct depuis le téléphone, via la page de la télécommande (bouton **IA : ON**). Le flux de la webcam du Mac est analysé à environ **28 images par seconde** ; chaque objet est encadré avec sa classe et son score, et la liste des objets détectés s'affiche en bas de l'image.

![Test de YOLO affiché sur la télécommande du téléphone](../assets/photos/seance3_yolo_telecommande.jpeg)

*Figure : détection de personnes (scores de 0,79 à 0,91) et d'un ordinateur portable (0,59) sur la page de la télécommande.*

### Passage sur la Raspberry Pi

- Raspberry Pi OS **64 bits** obligatoire.
- Export du modèle au format **NCNN**, optimisé pour les processeurs ARM.
- La vitesse sera nettement plus faible que sur Mac : à mesurer sur la carte. Si elle est insuffisante, un accélérateur (Raspberry Pi AI HAT+) est envisageable.

---

## 3. Commande vocale : Vosk

### Principe

Vosk est un moteur de reconnaissance vocale **hors ligne** : le robot n'a pas besoin d'internet.

1. le micro enregistre le son à 16 kHz, par petits blocs ;
2. le modèle français (« small », environ 40 Mo) transforme le son en texte ;
3. une **grammaire limitée** n'autorise que la liste des commandes du robot : la reconnaissance est plus fiable et plus rapide qu'une dictée libre ;
4. chaque mot reconnu est associé à un ordre (`avance` → `AVANCE`).

### Programme (`voix/voix_test.py`)

La commande vocale reconnaît **les mêmes commandes que la télécommande du téléphone** (21 phrases) :

| Phrase prononcée | Effet |
|---|---|
| avance / recule / gauche / droite | déplacement simple |
| avance à gauche / avance à droite / recule à gauche / recule à droite | diagonales (mode terrestre) |
| tourne à gauche / tourne à droite | rotation sur place (mode terrestre) |
| stop / arrête / halte / urgence | STOP |
| plus vite / moins vite | vitesse ± 20 % |
| caméra à gauche / caméra à droite / caméra au centre | orientation de la caméra |
| active la détection / désactive la détection | YOLO ON / OFF |

- Tous les mots ont été vérifiés : ils sont présents dans le vocabulaire du petit modèle français.
- Avec l'option `--serveur`, chaque commande est envoyée à la télécommande, exactement comme un appui sur un bouton du site.
- **Affichage sur la télécommande :** la phrase entendue et son effet (ex. « avance à gauche → AVANT GAUCHE ») apparaissent en bleu sur la vidéo pendant 4 secondes et sont ajoutés au journal des ordres de la page (route `POST /voix`, champ `voix` de `/etat`).

### Test de la commande vocale avec la télécommande

Test réalisé avec le téléphone devant le Mac : le téléphone affiche la télécommande (vidéo de la webcam avec la détection YOLO), pendant que la commande vocale tourne sur le Mac et envoie ses ordres au serveur.

[![Vidéo du test : télécommande sur téléphone, détection d'objets et commandes vocales](../assets/photos/seance3_voix_telecommande_vignette.png)](../assets/photos/seance3_voix_telecommande.mp4)

*Vidéo du test (8 s) : cliquer sur l'image pour la lire (`media/seance3_voix_telecommande.mp4`).*

**Résultats :**

| Phrase | Reconnue ? | Effet sur le site |
|---|---|---|
| avance | Oui (testée sur la vidéo) | ordre AVANCE affiché, avec un **délai** |
| droite, gauche | Oui (observées pendant les essais) | ordres DROITE / GAUCHE reçus par le serveur |
| avance à gauche | Oui (observée pendant les essais) | ordre AVANT_GAUCHE reçu par le serveur |
| stop, urgence | Oui (observées pendant les essais) | ordre STOP |

- Les autres phrases de la grammaire (recule, avance à droite, recule à gauche / à droite, tourne à gauche / à droite, arrête, halte, plus vite, moins vite, caméra à gauche / à droite / au centre, active / désactive la détection) suivent exactement le même chemin (reconnaissance → `POST` vers la télécommande) ; elles seront testées une à une à la prochaine séance.
- **Problème observé :** la commande vocale arrive sur le site avec un **délai** perceptible après la phrase. À corriger lors des séances suivantes (taille des blocs audio, attente de la fin de phrase par Vosk, requêtes HTTP envoyées en série).

**Test sur Mac :** fonctionne. Au premier essai, seuls 5 mots sur 7 étaient reconnus ; le vocabulaire n'étant pas en cause, il faut retester avec les phrases plus longues, qui sont généralement mieux reconnues que les mots isolés.

---

## 4. Contrôle depuis le téléphone

### Principe

La Raspberry Pi héberge une **page web** grâce au serveur Python **Flask**. Le téléphone (Samsung, Android) ouvre cette page dans son navigateur : aucune application à installer.

1. le serveur lit la caméra en continu et envoie les images au téléphone sous forme de flux vidéo (MJPEG) ;
2. la page affiche la vidéo, 4 flèches de déplacement, un bouton STOP et un bouton pour activer YOLO ;
3. chaque appui envoie un **ordre** au serveur (`AVANCE`, `GAUCHE`…), qui le transmettra ensuite aux Arduino.

**Sécurité :** le robot ne bouge que tant que le bouton est maintenu ; dès qu'on relâche, l'ordre `STOP` est envoyé.

### Connexion Wi-Fi

| Option | Utilisation |
|---|---|
| La Pi se connecte au Wi-Fi existant | Pour les tests (validé : Mac + téléphone Samsung sur le même réseau) |
| La Pi crée son propre point d'accès Wi-Fi | Choix final : fonctionne partout, y compris sur l'eau |

### Programme (`telecommande/serveur.py`)

- Test sur Mac : on ouvre sur le téléphone l'adresse affichée par le serveur (`http://<adresse IP>:8000`).
- L'adresse IP est utilisée plutôt qu'un nom en `.local`, pas toujours reconnu sur Android.
- Sur la Raspberry Pi : option `--picam` pour la Camera Module 3.

---

## 5. Lien avec le reste du robot

```
Caméra ──► YOLO ──┐
Micro ───► Vosk ──┼──► Raspberry Pi ──(liaison série USB)──► Arduino ──► moteurs
Téléphone ─Wi-Fi──┘
```

La Raspberry Pi fait les calculs d'IA et reçoit les ordres du téléphone ; les Arduino reçoivent des ordres simples et pilotent les moteurs.

---

## 6. Test des 4 capteurs ultrasons

Les 4 HC-SR04 (un par face du module principal) sont branchés sur **une seule Arduino Uno**, via une breadboard.

![Les 4 capteurs ultrasons branchés sur l'Arduino Uno](../assets/photos/seance3_ultrasons_branchement.jpeg)

### Branchement

| Capteur | VCC | GND | Trig | Echo |
|---|---|---|---|---|
| US1 | 5V | GND | D2 | D3 |
| US2 | 5V | GND | D4 | D5 |
| US3 | 5V | GND | D6 | D7 |
| US4 | 5V | GND | D8 | D9 |

Les broches D0/D1 sont laissées libres (port série). Consommation ≈ 4 × 15 mA : l'USB suffit.

### Programme (`code/4capteur_ultrason/4capteur_ultrason.ino`)

- La fonction `mesure(i)` envoie une impulsion de **10 µs** sur Trig, puis `pulseIn` mesure la durée du signal Echo (aller-retour du son).
- Distance = durée × 0,0343 / 2 (vitesse du son : 0,0343 cm/µs ; on divise par 2 pour l'aller-retour).
- Un **timeout de 30 ms** évite de bloquer le programme : sans écho, la mesure vaut 0.
- Les capteurs mesurent **l'un après l'autre**, avec 30 ms d'écart, pour ne pas capter l'écho d'un autre capteur. Un cycle complet dure environ 0,2 s, ce qui suffit pour un robot lent.

### Résultat

![Moniteur série : distances mesurées par les 4 capteurs](../assets/photos/seance3_ultrasons_test.png)

Les 4 capteurs répondent. US1 et US2 donnent des valeurs stables (≈ 8,5 et 7,4 cm). US3 renvoie parfois **0** (pas d'écho reçu avant le timeout) : à vérifier (câblage, ou obstacle trop loin / mal orienté).

---

## 7. Test d'impression 3D (coupes)

### Objectif

Imprimer seulement une **tranche** des pièces pour vérifier, sans imprimer tout le robot : les dimensions, l'emplacement des capteurs et l'aspect visuel.

### Pièces imprimées

| Pièce | Coupe imprimée |
|---|---|
| Module principal | tranche de **3 cm** de la **face droite** |
| Module général | **face avant**, tranche de **1,5 cm** |

Les deux pièces sont imprimées en **PLA** (orange). Fichiers d'impression : `modèle 3D/séance 3 module principal test.3mf` et `modèle 3D/séance 3 module général test.3mf`. Le projet PrusaSlicer contenant les deux modèles imprimés est `modèle 3D/séance 3 PrusaSlicer test.3mf`.

![Tranche de 3 cm de la face droite du module principal (PLA)](../assets/photos/seance3_impression_module_principal.jpeg)

![Face avant de 1,5 cm du module général (PLA)](../assets/photos/seance3_impression_module_general.jpeg)

### À vérifier sur les tirages

- Les dimensions sont-elles bonnes (jeux, épaisseurs de paroi, rainures en T) ?
- Les capteurs rentrent-ils dans leurs logements ?
- Le rendu est-il propre à l'œil nu ?

### Résultat

- **Capteur ultrason HC-SR04** : testé dans son logement, il **rentre bien**.
- Les autres capteurs (VL53L0X, etc.), les rainures en T, les jeux et l'aspect visuel restent **à tester**.
- Mesures en mm et corrections éventuelles du modèle Fusion 360 : à compléter.

---

## 8. Accès direct aux fonctionnalités

Tout se lance depuis le dossier `projet_ROB3/` (une seule installation au départ : `bash install.sh` dans `vision/` et dans `voix/`).

### Depuis le téléphone (télécommande + détection d'objets)

```bash
cd projet_ROB3/telecommande
bash run.sh            # ou : bash run.sh --modules nautique
```

1. Brancher le téléphone sur le **même Wi-Fi** que l'ordinateur.
2. Le terminal affiche l'adresse, par exemple `http://<adresse IP>:8000` : l'ouvrir dans le navigateur du téléphone (l'IP change selon le réseau).
3. Sur la page : flux caméra, boutons de direction, vitesse, caméra 0-180°, arrêt d'urgence. Le bouton **détection** active YOLO : les objets reconnus sont encadrés sur la vidéo et listés.
4. Au premier lancement sur Mac, autoriser l'accès à la **caméra** (Réglages Système > Confidentialité et sécurité > Caméra) pour l'application qui lance le serveur (Terminal ou Claude).

### Commande vocale (micro de l'ordinateur)

```bash
cd projet_ROB3/voix
bash run.sh --serveur http://localhost:8000   # pilote la télécommande
bash run.sh                                   # test seul, sans la télécommande
```

Les 21 phrases (avance, recule, tourne à gauche, stop, plus vite, caméra au centre, active la détection…) sont dans la partie 3. Les ordres reconnus apparaissent aussi sur la page du téléphone.

### Détection d'objets seule (sans téléphone)

```bash
cd projet_ROB3/vision
bash run.sh            # webcam du Mac ; sur la Raspberry Pi : bash run.sh --picam
```

Ne pas lancer en même temps que la télécommande : les deux utilisent la même caméra.

---

## 9. Avancement

| Tâche | État |
|---|---|
| Détection d'objets YOLO sur Mac | Fait |
| Commande vocale Vosk sur Mac | Fait |
| Commande vocale alignée sur toutes les commandes du site | Fait ; testée avec la télécommande (délai à réduire, autres phrases à tester) |
| Télécommande web depuis le téléphone (test sur Mac) | Fait (testé sur téléphone Samsung) |
| Point d'accès Wi-Fi sur la Raspberry Pi | À faire |
| Communication Raspberry Pi → Arduino | À faire |
| Tests sur la Raspberry Pi | À faire (pièces non reçues) |
| Test des 4 capteurs ultrasons sur une Arduino | Fait (US3 renvoie parfois 0, à vérifier) |
| Impression test de coupes (module principal, module général) | Imprimé, résultats à compléter |

--
