# Rapport de la séance 2

**Projet :** Robot modulaire à modules interchangeables
**Auteur :** Youssef JEMAI
**Date :** 10 novembre 2026

## 1. Objectif de la séance

Modéliser sous Fusion 360 les deux premières pièces du système modulaire :

- le **module principal**, corps du robot (électronique, écran, capteurs) ;
- le **module général**, bloc d'interface qui se fixe sur le module principal par des rails en T.

Les modèles ont été exportés en OBJ (`séance 2 module principal.obj` et `séance 2 module général.obj`). Toutes les cotes ci-dessous (en mm) sont mesurées sur ces exports. Chaque pièce est présentée sur une planche A4 avec trois vues cotées ; un « = » signale une cote identique à celle déjà indiquée.

---

## 2. Module principal

![Module principal : vues de dessus, de face et de droite](../assets/photos/seance2_module_principal.png)

- **Corps :** 220 × 160 × 160 mm, en forme de croix ; la coupe A-A montre qu'il est creux (paroi d'environ 5 mm).
- **Découpage :** 3 segments de 60 mm séparés par 2 nervures de 20 mm ; poutre centrale de 40 mm de large.
- **Plaques de montage :** épaisseur 40 mm (z de 60 à 100), largeur 60 mm (y de 20 à 80).
- **Rainures en T femelles :** 20 au total (8 en face supérieure, 12 en face inférieure), orientées suivant y, longueur 60 mm, par paires d'entraxe 27,5 mm centrées en x = −80, 0 et +80. Profil : col 7,7 × 4,8 mm, tête 15,2 × 5 mm, profondeur 9,8 mm.
- **Capteurs :** 4 logements (un par face verticale), dont le cadre extérieur mesure 45 × 20 mm.
- **Écran :** pan incliné à 45° (60 × 60 mm) portant une fenêtre de 130 mm de large (≈ 75 mm sur la pente).

---

## 3. Module général

![Module général : vues de dessus, de face et de côté](../assets/photos/seance2_module_general.png)

- **Bloc :** 60 × 60 × 60 mm.
- **Rails en T mâles :** 2 rails parallèles de 60 mm de long (toute la profondeur du bloc), entraxe 27,5 mm. Profil : col 7,5 × 5 mm, tête 15 × 4,8 mm, hauteur 9,8 mm.
- **Hauteur totale :** 69,8 mm.

---

## 4. Assemblage des deux modules

![Coupes A-A, B-B et détail C de l'assemblage](../assets/photos/seance2_coupes_assemblage.png)

### Comment ils s'emboîtent

- Le module général se **glisse suivant y** dans une paire de rainures d'une plaque : les rails ont le même entraxe (27,5 mm) et la même longueur (60 mm) que les rainures et que la plaque.
- La forme en T retient le module **verticalement** : la tête du rail ne peut pas sortir par le col de la rainure. Seul le glissement suivant y reste libre.
- Le bloc de 60 × 60 × 60 mm remplit exactement une alvéole de même taille du module principal (entre la poutre, les nervures et la plaque ; z de 100 à 160 mm au-dessus de la plaque, ou de 0 à 60 mm au-dessous). Trois positions sont possibles en x (−80, 0 et +80) ; celle du haut n'existe qu'aux deux premières, car la troisième porte l'écran.
- Dans le sens de glissement, le bloc est arrêté côté poutre centrale, qui sert de butée. Rien ne le retient côté extérieur : un verrou ou des aimants restent à prévoir (non modélisés).

### Jeux dans les rainures

| Cote | Rail | Rainure | Jeu |
|---|---|---|---|
| Col (largeur) | 7,5 | 7,7 | 0,1 par côté (0,2 au total) |
| Tête (largeur) | 15 | 15,2 | 0,1 par côté (0,2 au total) |
| Au-dessus de la tête (col du rail / col de la rainure) | 5 | 4,8 | 0,2 |
| Au fond (hauteur du rail / profondeur de la rainure) | 9,8 | 9,8 | 0 (contact) |

- **Les pièces s'emboîtent :** le calcul sur les deux maillages donne un recouvrement nul entre rail et rainure.
- **Verticalement :** le bloc repose sur la plaque et le rail touche le fond de la rainure ; le bloc ne peut se soulever que de 0,2 mm, jusqu'à ce que la tête touche l'épaulement.
- **Latéralement :** il reste 0,1 mm de chaque côté (0,2 mm au total), nécessaire pour que le rail coulisse. Pour l'impression 3D, c'est un jeu faible : à valider par un essai.

---

## 5. Points à vérifier

- **Écran :** fenêtre déduite d'un écran d'environ 5 pouces ; à comparer à la fiche technique.
- **Emboîtement :** vérifié par calcul sur les maillages ; à confirmer par un essai d'impression.

---

## 6. Prochaine séance

La première chose à faire sera d'**imprimer un test** pour vérifier la modélisation (emboîtement du rail dans la rainure et jeux).
