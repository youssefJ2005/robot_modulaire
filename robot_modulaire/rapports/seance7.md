# Rapport de la séance 7

**Projet :** Robot modulaire à modules interchangeables
**Auteur :** Youssef JEMAI
**Date :** 11 décembre 2026

## 1. Objectif de la séance

- fabriquer un **prototype en bois** du module principal ;
- essayer la **communication entre la Raspberry Pi et les Arduino** ;
- **choisir les pièces manquantes**.

---

## 2. Choix des pièces

| Composant | Quantité | Rôle | Lien d'achat |
|---|---|---|---|
| Lecteur RFID **RDM6300** (125 kHz, sortie série) | 10 | un par alvéole (4 dessus, 6 dessous) | [AliExpress (lot de 10)](https://fr.aliexpress.com/item/1005008594256031.html) |
| Étiquette RFID **125 kHz** autocollante ronde Ø 25 mm | 16 | identifie l'attachement : le lecteur lit son numéro unique et l'Arduino Uno en déduit quel attachement est branché et à quelle alvéole | [AliExpress (lot de 20)](https://fr.aliexpress.com/item/32864319298.html) |
| Micromoteur **N20 6 V** à réducteur métal (≈ 200 tr/min, axe 3 mm en D) | 4 | un dans chaque attachement roue | [AliExpress](https://fr.aliexpress.com/item/1005004095310748.html) |
| Batterie Li-ion **2S1P 7,4 V 3500 mAh** (2 cellules Samsung 18650 35E, ≈ 26 Wh, 8 A) | 1 | alimente tout le robot : ≈ 1 h 15 en usage normal, ≈ 50 min au maximum | [AliExpress (choisir « 2s1p »)](https://fr.aliexpress.com/item/1005012849350214.html) |
| Propulseur sans balais **12–24 V, 13 A max** (hélice 4 pales) | 2 | les 2 hélices sous la coque (module nautique) | déjà acheté |
| Écran tactile **Waveshare 4,3 pouces DSI** (800 × 480, capacitif) | 1 | écran de la Raspberry Pi à l'avant du robot | reçu |

Le N20 est assez petit (12 × 10 × 25 mm) pour tenir dans un attachement roue ; il consomme moins de 0,6 A, ce qui convient aux pilotes TB6612FNG (1,2 A par moteur).

### Besoins pour la batterie

| Besoin | Valeur |
|---|---|
| Consommation estimée du robot | ≈ 21 W en usage normal, ≈ 30 W au maximum |
| Autonomie demandée | ≥ 30 min, donc **≥ 20 Wh** avec la marge |
| Tension | **7,4 V (2S)** : moteurs 6 V (PWM limité à 70 %), pilotes TB6612FNG ; le 5 V vient de convertisseurs |
| Courant | **≥ 5 A** en continu (pics de la Raspberry Pi 5 et des moteurs) |
| Protection | circuit de protection (**BMS**) intégré |
| Masse | la plus faible possible (robot < 3 kg), ≈ 100 à 150 g |
| À ajouter | convertisseur **5 V / 5 A** pour la Raspberry Pi, un second 5 V pour les servos, capteurs et lecteurs RFID, chargeur 2S |

### Alimentation de chaque partie

| Partie | Besoin | Solution |
|---|---|---|
| Raspberry Pi 5 (+ écran, caméra, micro) | 5 V, jusqu'à 5 A | convertisseur 5 V / 5 A branché sur la batterie 2S |
| Arduino Uno et Mega | 5 V, ≈ 0,2 A chacune | par le câble USB de la Raspberry Pi (déjà utilisé pour la liaison série) |
| 2 servomoteurs SG90, capteurs, 10 lecteurs RFID | 5 V, ≈ 2 A en pointe | second convertisseur 5 V / 3 A, séparé de la Pi pour éviter les chutes de tension |
| 4 moteurs N20 | 6 V (7,4 V avec PWM limité) | directement par la batterie 2S, à travers les pilotes TB6612FNG |
| 2 propulseurs sans balais | 12 V minimum, jusqu'à 13 A chacun | **batterie séparée 3S (11,1 V) LiPo ≥ 2200 mAh, ≥ 30C**, placée dans la coque ; 2 **contrôleurs (ESC) bidirectionnels ≥ 20 A** commandés par la Mega comme des servomoteurs |

Les propulseurs ne peuvent pas être alimentés par la batterie 2S : ils demandent au moins 12 V et beaucoup plus de courant (jusqu'à 26 A pour les deux). Le module nautique a donc sa propre batterie ; seule la masse est commune avec le module principal.

---

## 3. Envoi du code vers la Raspberry Pi

Le dépôt GitHub contient maintenant le dossier [`raspberry/`](../raspberry/) : des scripts qui exécutent directement les commandes dans le Terminal pour envoyer le code de mon ordinateur portable vers la Raspberry Pi, s'y connecter, installer les bibliothèques et lancer la télécommande.

---

## 4. Prototype en bois du module principal

Le plan de découpe laser (bois de 5 mm, plaque de 800 × 500 mm, 36 pièces) a été **réalisé par l'IA (Claude)** à partir du modèle 3D : [`robot principale.svg`](../robot%20principale.svg).

<img src="../assets/photos/seance7_decoupe_bois.png" alt="Plan de découpe laser" width="500">

L'assemblage a été **facile et réussi**.

<img src="../assets/photos/seance7_assemblage_bois.jpg" alt="Pièces repérées et début de l'assemblage" width="400"> <img src="../assets/photos/seance7_prototype_assemble.jpg" alt="Prototype en bois assemblé" width="400">

**Suite :** tester sur ce prototype l'emplacement des capteurs et des cartes avant la grande impression.

---

## 5. Test de communication Raspberry Pi ↔ Arduino

Une petite interface de test, **faite avec Claude**, tourne sur la Raspberry Pi ([`code/test_communication/`](../code/test_communication/)). Les deux cartes sont branchées en USB.

Chaque carte a sa **référence** dans son programme (`ROB3-UNO-01`, `ROB3-MEGA-01`) : la Pi les reconnaît quel que soit le port USB, et l'interface permet de choisir la carte. Quand on clique sur le bouton, la carte choisie répond et sa **LED clignote 3 fois**.

[Vidéo de l'expérience](../assets/photos/seance7_test_communication.mp4)

**Résultat :** le test est **réussi**, les deux cartes communiquent en même temps et dans les deux sens.

---

## 6. Télécommande et vidéos d'attachement

Le site de la télécommande a été **fait par l'IA (Claude)**. Il est maintenant relié aux Arduino : les déplacements vont à la **Mega**, la caméra à la **Uno**.

Pour rendre l'utilisation plus amusante, quand un module est attaché, une courte **animation** s'affiche en plein écran sur la Pi avec un son : les attachements glissent sur les rails et se bloquent avec un clic.

| Module roulant | Module flottant |
|---|---|
| ![Vidéo du module roulant](../assets/photos/seance7_video_module_roulant.png) | ![Vidéo du module flottant](../assets/photos/seance7_video_module_flottant.png) |

### Communication Raspberry Pi ↔ Arduino

Chaque carte est reliée par USB (liaison série, 115200 bauds) ; la Pi et la carte s'échangent des lignes de texte.

**Pi → Arduino** (`serveur.py`) : les ordres `CAMERA` vont à la Uno, les autres à la Mega (ex. `AVANCE 60`).

```python
def envoyer_arduino(message):
    nom = "UNO" if message.startswith("CAMERA") else "MEGA"
    cartes[nom].write(f"{message}\n".encode())
```

- `startswith("CAMERA")` : si le message commence par `CAMERA`, la carte choisie est la Uno, sinon la Mega.
- `cartes[nom]` : la liaison USB de cette carte, trouvée grâce à sa référence.
- `f"{message}\n"` : on ajoute un retour à la ligne pour marquer la fin du message.
- `.encode()` : le texte est transformé en octets, seule forme que la liaison série peut envoyer ; `write` l'envoie.

**Arduino → Pi** : la Pi lit chaque ligne reçue ; `MODULE ROUES` signale un attachement.

```python
ligne = liaison.readline().decode(errors="replace").strip()
if ligne.startswith("MODULE "):
    changer_module(ligne.split()[1].lower())
```

- `readline()` : attend une ligne complète envoyée par l'Arduino (jusqu'au retour à la ligne).
- `decode(...)` : transforme les octets reçus en texte ; `strip()` enlève les espaces et le retour à la ligne.
- `startswith("MODULE ")` : la ligne annonce un attachement.
- `split()[1].lower()` : garde le deuxième mot (`ROUES` → `roues`), le nom du module, puis `changer_module` l'enregistre.

Pour l'instant l'attachement est simulé ; il viendra ensuite des lecteurs RFID.

---

## 7. Support de la caméra refait

Le support de la caméra a été refait : l'arbre du servomoteur est remplacé par une **empreinte du bras double** du SG90.

<img src="../assets/photos/seance7_support_bras.png" alt="Nouveau support dans Fusion 360" width="380"> <img src="../assets/photos/seance7_support_imprime.jpg" alt="Support imprimé" width="320">

**Résultat :** l'impression est **réussie**, mais la pièce n'est pas utilisable car les cotes données pour le bras n'étaient pas bonnes. Le bras a été mesuré : la deuxième impression est prévue pour la prochaine séance.

Le support de la caméra conçu lors des séances précédentes a été **vérifié**. Il reste à mesurer les bras des servomoteurs pour refaire leur empreinte.

---

## 8. Écran tactile

L'écran **Waveshare 4,3 pouces DSI** (800 × 480, tactile) est branché sur un port DSI de la Raspberry Pi 5. Il a suffi d'ajouter une ligne dans la configuration de la Pi (`dtoverlay=vc4-kms-dsi-7inch`).

**Résultat :** l'écran **fonctionne**, l'affichage et le tactile marchent.

<img src="../assets/photos/seance7_ecran.jpg" alt="Test de l'écran sur la Raspberry Pi 5" width="320">

---

## 9. Caméra, site et servomoteurs sur la Raspberry Pi

La **Camera Module 3** est branchée sur la Raspberry Pi 5 et le site tourne maintenant sur la Pi, avec deux pages :

- **télécommande** : ouverte depuis mon téléphone, elle pilote le robot et la caméra ;
- **écran du robot** : affichée en plein écran sur l'écran tactile, elle montre la vidéo avec la détection YOLO et ce que le robot fait, voit et entend, le module attaché et les Arduino branchées.

**Vidéo :** avec YOLO, la vidéo n'affichait que ≈ 4,5 images/s, car chaque image attendait la détection. La détection tourne maintenant à part, sur la dernière image : la vidéo atteint **≈ 30 images/s** avec YOLO activé.

**Servomoteurs :** la Uno, branchée en USB sur la Pi, reçoit les ordres de la télécommande et les 2 SG90 ont bougé depuis le téléphone. Le programme de la Uno est maintenant téléversé directement depuis la Raspberry Pi.

---

## 10. Problèmes rencontrés

| Problème | Solution |
|---|---|
| Pas de plaque de bois intacte à la taille du plan (800 × 500 mm) | découpe faite en plusieurs fois, sur plusieurs plaques |
| Arduino Uno non détectée par la Raspberry Pi (autre câble et autre port essayés) | remplacée par une Uno plus ancienne |
| Vidéo à ≈ 4,5 images/s avec YOLO | détection séparée de la vidéo : ≈ 30 images/s |
| Servomoteurs immobiles : la Uno avait encore le programme de test | programme de la caméra téléversé depuis la Raspberry Pi |
| La Uno se déconnecte de la Pi quand les servomoteurs bougent (alimentation par l'USB) | alimenter les servomoteurs par un 5 V externe, masse commune avec la Uno |
