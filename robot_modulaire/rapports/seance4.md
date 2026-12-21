# Rapport de la séance 4

**Projet :** Robot modulaire à modules interchangeables
**Auteur :** Youssef JEMAI
**Date :** 24 novembre 2026

## 1. Objectif de la séance

- **Câbler** les premiers composants sur les cartes : 4 ultrasons, 4 photorésistances, caméra et ses 2 servomoteurs, 4 moteurs des roues omnidirectionnelles et microphone I2S, avec la liaison entre la Raspberry Pi 5 et les deux Arduino.
- Établir la **première fiche technique** du **support de la caméra**, un mécanisme orientable à deux servomoteurs.
- Relever les **dimensions des composants** pour modifier ensuite le module principal.
- Ajouter dans la **télécommande** un **stick analogique** pour orienter la caméra.

---

## 2. Composants

| Composant | Rôle | Remarque |
|---|---|---|
| Raspberry Pi 5 | IA, serveur web, caméra, micro | Reliée aux deux Arduino par USB |
| Arduino Mega | Lecture des capteurs | 4 ultrasons + 4 LDR pour l'instant |
| Arduino Uno | Pilotage des actionneurs | 2 servos de la caméra + 4 moteurs des roues |
| 4 ultrasons HC-SR04 | Distance aux obstacles | Déjà testés en séance 3 |
| 4 photorésistances (LDR) + 4 résistances 10 kΩ | Mesure de la lumière | Entrées analogiques |
| Camera Module 3 | Image pour YOLO et la télécommande | Nappe CSI vers la Raspberry Pi |
| 2 servomoteurs 9 g (SG90) | Orientation de la caméra (gauche / droite, haut / bas) | Alimentation 5 V séparée |
| 4 moteurs | Rotation des 4 roues omnidirectionnelles | Branchés directement sur l'Arduino Uno pour l'instant |
| Microphone I2S | Commande vocale (Vosk) | Branché sur les broches GPIO de la Raspberry Pi |

---

## 3. Câblage

![Schéma de câblage : Raspberry Pi 5, Arduino Mega, Arduino Uno, capteurs, caméra, servos, moteurs et micro I2S](../assets/photos/seance4_cablage.png)

### Répartition entre les cartes

- **Raspberry Pi 5 :** caméra, micro, YOLO et serveur web. Elle est reliée aux deux Arduino par **câble USB**, qui sert à la fois d'alimentation et de liaison série.
- **Arduino Mega :** les capteurs, car elle a beaucoup de broches.
- **Arduino Uno :** les actionneurs (servos de la caméra et moteurs des roues).
- Les deux Arduino ne se parlent pas directement : tout passe par la Raspberry Pi.

### Arduino Mega : ultrasons et photorésistances

| Composant | Broche du composant | Type de broche sur la carte |
|---|---|---|
| Ultrasons (×4) | VCC | 5 V |
| | GND | GND |
| | Trig | digital (sortie) |
| | Echo | digital (entrée) |
| Photorésistances (×4) | une patte | 5 V |
| | autre patte, avec une résistance 10 kΩ vers GND | analogique |

Plus il y a de lumière, plus la résistance de la LDR baisse et plus la valeur lue sur l'entrée analogique monte (de 0 à 1023).

### Arduino Uno : servos de la caméra et moteurs des roues

| Composant | Broche du composant | Type de broche |
|---|---|---|
| Servos (×2) | signal | digital PWM de la Uno |
| | + (rouge) | 5 V d'une **alimentation externe** |
| | − (marron / noir) | GND de l'alimentation externe, **relié au GND de la Uno** |
| Moteurs des roues (×4) | commande | digital PWM de la Uno (une par moteur) |
| | retour | GND de la Uno |

- Les servos consomment trop de courant au démarrage pour être alimentés par l'Arduino : ils ont leur propre alimentation 5 V (régulateur depuis la batterie).
- La masse doit être **commune** à cette alimentation et à l'Arduino, sinon le signal des servos n'est pas compris.
- Les 4 moteurs des roues sont pour l'instant **branchés directement** sur l'Arduino Uno.

### Raspberry Pi 5 : caméra et microphone I2S

| Composant | Broche du composant | Type de broche sur la Raspberry Pi |
|---|---|---|
| Camera Module 3 | nappe 15 broches | port caméra 22 broches, par une **nappe adaptatrice 22 → 15** |
| Microphone I2S | VDD | 3,3 V (pas 5 V) |
| | GND | GND |
| | L/R | GND (le micro envoie sur le canal gauche) |
| | SCK (horloge) | GPIO, fonction I2S |
| | WS (choix du canal) | GPIO, fonction I2S |
| | SD (données) | GPIO, fonction I2S (entrée de données) |

La nappe adaptatrice doit être assez longue pour suivre les rotations du support caméra.

---

## 4. Conception du mécanisme

Cette partie présente la **première fiche technique** du support caméra. La **modélisation dans Fusion 360 n'est pas encore prête** : elle sera faite à partir de ces planches.

Le support utilise **2 servos 9 g (SG90)** et la **Camera Module 3**. Une première version avec une pièce en U et un pivot a été écartée au profit d'une **version compacte**, qui consomme environ 4 fois moins de PLA (≈ 2,8 cm³ au lieu de ≈ 12,6 cm³) et qui est 20 mm moins haute.

### Principe

- Le **servo 1** (gauche / droite) est encastré dans le haut du module principal, axe vers le haut.
- La **pièce A (berceau)** est vissée sur le palonnier du servo 1. Le **servo 2** (haut / bas) y est couché : il traverse la fenêtre de la paroi et ses pattes y sont vissées.
- La **pièce B (équerre)** est vissée sur le palonnier du servo 2. La caméra est vissée sur ses 4 bossages (vis M2 + écrous). Elle est tenue d'un seul côté, ce qui suffit car elle ne pèse qu'environ 4 g.
- Débattement : servo 1 de 0 à 180°, servo 2 de 45° à 135°.

### Fiche technique

![Planche 1 : assemblage du support caméra compact (3 vues, nomenclature)](../assets/photos/seance4_support_camera_planche1.png)

![Planche 2 : pièce A, berceau du servo 2 (3 vues cotées, jeux)](../assets/photos/seance4_support_camera_planche2.png)

![Planche 3 : pièce B, équerre de la caméra (3 vues cotées, jeux)](../assets/photos/seance4_support_camera_planche3.png)

![Planche 4 : composants du commerce, servo SG90 et Camera Module 3](../assets/photos/seance4_support_camera_planche4.png)

### Jeux pris en compte

| Où | Cote | Raison |
|---|---|---|
| Fenêtre du servo (pièce A) | 23,1 × 12,5 mm | Corps du servo 22,8 × 12,2 mm + 0,3 mm |
| Trous des vis du servo | Ø 1,8 mm | Vis autotaraudeuses Ø 2 : elles mordent dans le PLA |
| Trous de la caméra (pièce B) | Ø 2,4 mm | Vis M2 + 0,4 mm de jeu |
| Base de la pièce A | 0,2 mm sous la bosse du servo 2 | La bosse ne frotte pas |
| Flasque de la pièce B | 0,3 mm au-dessus du servo 1 | Même avec la caméra inclinée à 45° |

Les cotes du servo SG90 ont été confirmées par mesure (partie 5).

### Points d'attention

- La **nappe** de la caméra doit suivre les deux rotations sans se tendre ni se plier trop fort.
- Les pièces ne doivent pas **toucher** le module principal sur toute la course des servos.

---

## 5. Dimensions des composants (pour modifier le module principal)

Dimensions mesurées sur les composants, à utiliser pour corriger le modèle Fusion 360 du module principal (et du module général pour les roues).

### Capteur ultrason HC-SR04

| Dimension | Valeur (mm) |
|---|---|
| Longueur × largeur de la carte | 45 × 20 |

À ajouter dans le module principal : l'emplacement des **4 vis** qui fixent chaque capteur au module.

### Roue omnidirectionnelle

| Dimension | Valeur (mm) |
|---|---|
| Diamètre de la roue | 60 |
| Largeur de la roue | 20 |
| Diamètre du trou de l'axe | 6 |
| Épaisseur du moyeu (peut se loger dans le module général) | 6 |

- Fixation sur l'axe du moteur par **vis de pression**.
- La roue est formée de **deux disques métalliques parallèles**. Chaque disque porte **5 petits galets** qui tournent perpendiculairement au sens de rotation de la roue. Les galets d'un disque sont **décalés** par rapport à ceux de l'autre, pour que la roue touche toujours le sol par un galet.

### Connecteur 6 pins

| Dimension | Valeur (mm) |
|---|---|
| Longueur × largeur × hauteur | 25 × 5,8 × 4,12 |

Les dimensions sont les mêmes pour la partie mâle et la partie femelle. Ces connecteurs à 6 pins remplacent les connecteurs à 4 pins prévus au départ.

### Servomoteur 9 g (SG90)

| Dimension | Valeur (mm) |
|---|---|
| Corps : longueur × largeur × hauteur | 22,8 × 12,2 × 22,7 |
| Longueur totale avec les pattes | 32,2 |
| Entraxe des 2 trous des pattes | 27,5 |
| Hauteur du dessous des pattes, depuis le bas du corps | 15,5 |
| Décalage de l'axe par rapport au centre du corps | 5,4 |

Ces cotes confirment celles utilisées pour le support caméra (partie 4) : **le support n'a pas besoin d'être modifié**.

---

## 6. Lien avec le logiciel : stick analogique pour la caméra

La télécommande du téléphone avait un simple curseur pour un seul angle. Avec les deux servomoteurs, elle a maintenant un **stick analogique** qui oriente la caméra dans les deux directions.

![Carte « Caméra » de la télécommande : stick analogique, angles affichés et bouton Centrer](../assets/photos/seance4_stick_camera.jpeg)

### Fonctionnement

- On pousse le stick avec le doigt : la caméra tourne **dans ce sens**, d'autant plus vite que le stick est loin du centre (jusqu'à 90° par seconde).
- On relâche : le stick revient au centre et la caméra **garde sa position**.
- Une petite **zone morte** au centre évite les mouvements involontaires.
- Les angles restent dans le débattement du support : gauche / droite de 0 à 180°, haut / bas de 45° à 135°.
- Le bouton **Centrer** remet la caméra à 90° / 90°.
- Le stick est grisé quand le module caméra n'est pas branché.
- La page envoie au plus 10 ordres par seconde au serveur, pour ne pas le surcharger.

Le serveur reçoit les deux angles sur la route `/camera` et prépare le message `CAMERA <gauche/droite> <haut/bas>` pour l'Arduino Uno. La commande vocale (« caméra à gauche », « caméra au centre »…) fonctionne toujours, et le stick affiche les angles qu'elle a choisis.
