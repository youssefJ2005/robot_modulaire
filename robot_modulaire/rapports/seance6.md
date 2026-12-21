# Rapport de la séance 6

**Projet :** Robot modulaire à modules interchangeables
**Auteur :** Youssef JEMAI
**Date :** 4 décembre 2026

## 1. Objectif de la séance

- **Imprimer** les pièces du module caméra et corriger les défauts.
- Faire fonctionner les **deux servomoteurs**.
- **Commencer à utiliser la Raspberry Pi 5**, reçue pendant cette séance.

---

## 2. Impression 3D du module caméra

<img src="../assets/photos/seance5_impression_camera.jpg" alt="Les pièces imprimées du module caméra avec les deux servomoteurs" width="450">

*Pièces imprimées : support de l'arbre (en bas), fourche avec les deux servomoteurs et le palonnier, berçeau (à droite)*

| Pièce | Résultat de l'impression | Correction dans Fusion 360 |
|---|---|---|
| Fourche | bonne | aucune |
| Support de l'arbre | trou cannelé trop grand : les cannelures ont dû être enlevées | trou **lisse de Ø 4,7 mm**, sans cannelures |
| Palonnier | trous de vis trop petits, mal imprimés | vis **M3** : les 4 trous passent de Ø 1,8 à **Ø 2,5 mm** (la vis taraude le plastique) |
| Berçeau | trous de vis trop petits, mal imprimés | les 2 trous du palonnier passent de Ø 2,2 à **Ø 3,4 mm** ; logement des têtes de vis agrandi (6,5 mm de large, 3 mm de profondeur) |

<img src="../assets/photos/seance5_support_corrige.png" alt="Support corrigé" width="260"> <img src="../assets/photos/seance5_palonnier_corrige.png" alt="Palonnier corrigé" width="260"> <img src="../assets/photos/seance5_berceau_corrige.png" alt="Berçeau corrigé" width="260">

*Support, palonnier et berçeau corrigés*

Les trois pièces corrigées sont exportées dans `modèle 3D/` (fichiers « corrigé » `.3mf`). Les résultats de la réimpression sont donnés ci-dessous.

### Résultats de la réimpression

| Élément | Résultat |
|---|---|
| Palonnier et berçeau corrigés (vis M3) | impression **réussie** |
| Support de l'arbre (trou lisse Ø 4,7 mm) | trou **encore trop petit** : élargi à la main (vis et marteau), il fonctionne maintenant |

**Reste à corriger :** agrandir le trou du support dans Fusion 360, pour qu'une prochaine impression s'emboîte sans retouche.

---

## 3. Les servomoteurs

### Fonctionnement d'un servomoteur

Un servomoteur (ici un **SG90**) est un petit moteur qui **se place à un angle demandé** et le maintient. Il contient un moteur, des engrenages de réduction, un potentiomètre qui mesure la position de l'arbre et une petite électronique de commande.

Il a trois fils : **alimentation** (rouge, 5 V), **masse** (marron) et **signal** (orange). L'Arduino envoie sur le signal une impulsion toutes les 20 ms, et **sa durée fixe l'angle** : environ 0,5 ms pour 0°, 1,5 ms pour 90° et 2,4 ms pour 180°. L'électronique du servo fait tourner le moteur jusqu'à ce que la position mesurée corresponde à la consigne.

La bibliothèque **Servo** d'Arduino génère ces impulsions : il suffit d'indiquer l'angle.

### Code pour un servomoteur

```cpp
#include <Servo.h>

Servo servo;

void setup() {
  servo.attach(9);          // fil de signal sur la broche 9
}

void loop() {
  servo.write(0);
  delay(1000);
  servo.write(90);
  delay(1000);
  servo.write(180);
  delay(1000);
}
```

Le servo passe à 0°, 90° puis 180°, une seconde à chaque position, en boucle.

### Programme des deux servomoteurs du module caméra

Le programme de l'Arduino Uno (`code/support_camera/`) pilote le servo 1 (gauche / droite, broche 9, de 0 à 180°) et le servo 2 (haut / bas, broche 10, de 45 à 135°). Les servos avancent degré par degré pour éviter les à-coups.

| Commande (liaison série) | Effet |
|---|---|
| `CAMERA 120 80` | oriente la caméra (envoyée par la télécommande) |
| `CENTRE` | remet les deux servos à 90° |
| `TEST` | gauche, droite, bas, haut puis centre |

### Branchement

<img src="../assets/photos/seance5_branchement_servos.jpg" alt="Branchement des deux servomoteurs sur l'Arduino Uno" width="560">

*Les deux servomoteurs reliés à l'Arduino Uno*

| Fil du servo | Relié à |
|---|---|
| signal (orange) | une sortie digitale de la Uno, une par servo |
| alimentation et masse | le 5 V et le GND de la Uno, par la plaque d'essai |

La Uno est reliée par USB. Pour ce test, les servos sont **alimentés par la Uno** ; une alimentation 5 V séparée sera préférable dans le robot.

### Premier test réussi

<img src="../assets/photos/seance5_test_servos.gif" alt="Premier test réussi des servomoteurs" width="360">

*Premier test réussi (extrait de vidéo) : la fourche tourne sur le support réimprimé (blanc)*

**Le support de l'arbre sera modifié par la suite** : son trou a encore dû être élargi à la main.

---

## 4. Raspberry Pi 5

La carte **Raspberry Pi 5** a été reçue et mise en route pendant la séance.

**Problèmes rencontrés :**
- difficultés de mise en route et de connexion entre la carte et l'ordinateur ;
- la **caméra** n'est pas encore arrivée et aucun micro n'était disponible : la détection d'objets et la commande vocale n'ont pas pu être testées sur la carte.

**Résultat :** la télécommande tourne maintenant **sur la Raspberry Pi** et a été testée avec le téléphone : les ordres de déplacement et d'orientation de la caméra sont bien reçus par la carte.

**Liaison avec les Arduino :** la Uno (moteurs et caméra) et la Mega (capteurs) seront reliées à la Pi par USB. Le programme de liaison est écrit, mais **pas encore essayé avec les vraies cartes**.

### Outils de programmation

**VS Code** et **Arduino IDE** (1.8.19) sont installés sur la Raspberry Pi, pour programmer les cartes directement depuis le robot et **faciliter les manipulations par la suite**.

**Problème rencontré :** les premières versions téléchargées étaient faites pour un PC et ne fonctionnent pas sur la Pi (processeur ARM). Il a fallu prendre les versions ARM 64 bits.

---

## 5. Commande de la caméra depuis le site

La Raspberry Pi héberge le site de télécommande et pilote les deux servomoteurs **à travers l'Arduino Uno** : la Pi gère le site, la Uno génère les signaux des servos.

```text
Site (téléphone ou écran de la Pi)
   |  1. HTTP, par le Wi-Fi : POST /camera {"pan": 120, "tilt": 80}
Raspberry Pi : serveur.py (Flask)
   |  2. câble USB, liaison série 115200 bauds : "CAMERA 120 80"
Arduino Uno : support_camera.ino
   |  3. impulsions sur les broches 9 et 10
Servo 1 (gauche / droite)   Servo 2 (haut / bas)
```

1. **Dans le site**, le stick donne la vitesse de rotation : le site calcule les deux angles et les envoie au serveur, jusqu'à 10 fois par seconde. Le bouton « Centrer » envoie 90° et 90°.
2. **Sur la Raspberry Pi**, le serveur limite les angles (pan de 0 à 180°, tilt de 45 à 135°), puis écrit une ligne de texte sur le port USB. Au démarrage, il a repéré la Uno en lui demandant `QUI` (réponse : `CARTE UNO`).
3. **Sur la Uno**, le programme lit la ligne, répond `OK CAMERA 120 80`, puis fait avancer chaque servo degré par degré (1° toutes les 8 ms) jusqu'à l'angle demandé.

Cet enchaînement a été vérifié sur l'ordinateur avec une Uno **simulée** ; mais **sur le vrai montage, les servomoteurs ne bougent pas encore depuis le site** : ce point reste à résoudre.

**Pour l'utiliser :** Uno branchée en USB sur la Pi avec `support_camera.ino`, Arduino IDE fermé, puis `bash ~/robot/code/raspberry/lancer.sh` : le site s'ouvre sur la Pi.

---

## 6. Bilan de la séance

### Réussites

- Impression de la **fourche**, puis du **palonnier** et du **berçeau** corrigés.
- **Test des deux servomoteurs** réussi.
- **Raspberry Pi 5** mise en route ; la télécommande tourne sur la carte et a été testée avec le téléphone.
- VS Code et Arduino IDE installés sur la Raspberry Pi.

### Problèmes rencontrés

| Problème | Solution ou état |
|---|---|
| Support de l'arbre : trou cannelé trop grand à la 1re impression | cannelures supprimées |
| Support de l'arbre : trou lisse trop petit à la réimpression | élargi à la main ; modèle à corriger |
| Trous de vis du palonnier et du berçeau trop petits | passage à des vis **M3** |
| Connexion difficile entre l'ordinateur et la Raspberry Pi | résolu |
| Les servomoteurs ne bougent pas depuis le site | à résoudre |
| Logiciels téléchargés pour PC, inutilisables sur la Pi | versions ARM installées |
| Caméra pas encore reçue, pas de micro | vision et voix non testées sur la Pi |
| Masse estimée ≈ 3,15 kg, au-dessus de la limite de 3 kg | à réduire |
