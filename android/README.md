# Application Android « Logipro Académie »

Cette application ouvre https://logipro-academie.com en plein écran (Trusted Web Activity). Son contenu est celui du site : quand le site change, l'application change aussi, sans nouvel envoi sur Google Play.

- Identifiant : `com.logiproacademie.app`. **Il devient définitif au premier envoi sur Google Play.**
- Android 7 au minimum, version cible Android 16 (niveau 36), [exigée par Google Play](https://support.google.com/googleplay/android-developer/answer/11926878?hl=fr).
- Aucune clé de signature n'est dans ce dossier. Le dépôt est public : n'y mettez jamais de clé ni de mot de passe.

## À régler avant d'envoyer l'application

Ces deux points concernent le site. Ils peuvent faire refuser l'application.

1. **Les paiements.** Dans l'application, les boutons d'achat ouvrent Chariow. Google [interdit](https://support.google.com/googleplay/android-developer/answer/9858738?hl=fr) de conduire vers un autre paiement que le sien pour du contenu numérique, sauf programmes propres à certains pays. Le plus simple est une application « de consultation » : l'élève y lit ce qu'il a déjà payé, et les boutons d'achat et les prix n'y apparaissent pas. L'application ouvre déjà le site avec `?source=android`, ce qui permettra au site de les masquer.
2. **La suppression du compte.** Comme on peut créer un compte dans l'application, Google [exige](https://support.google.com/googleplay/android-developer/answer/13327111?hl=fr) un moyen visible de demander sa suppression, dans l'application et sur une page web. Aujourd'hui, seule la politique de confidentialité en parle. Il faut l'ajouter dans « Paramètres » et sur une page publique.

## Étapes

### 1. Créer le compte Google Play Console

1. Ouvrez https://play.google.com/console/signup avec le compte Google qui gérera l'application, et activez la validation en deux étapes.
2. Choisissez le type de compte :
   - **Personnel** : il faut avoir 18 ans et réussir un test avec 12 personnes (étape 6). Google affiche votre nom légal, votre pays et votre e-mail de développeur.
   - **Organisation** : pour une entreprise enregistrée. Il faut un numéro D-U-N-S, gratuit, qui peut prendre 30 jours. Le test avec 12 personnes n'est pas exigé. Google affiche aussi l'adresse et le téléphone de l'entreprise.
3. Payez les **25 $** (une seule fois), par carte bancaire. Les cartes prépayées sont refusées.
4. Faites la **vérification d'identité** avec une pièce officielle. Le nom doit être exactement le même partout : si les informations sont invalides, les 25 $ ne sont pas remboursés.
5. Pour un compte personnel, confirmez aussi que vous avez un téléphone Android, avec l'application mobile Play Console.

Sources : [inscription](https://support.google.com/googleplay/android-developer/answer/6112435?hl=fr), [informations demandées et affichées](https://support.google.com/googleplay/android-developer/answer/13628312?hl=fr), [pays acceptés, dont la Côte d'Ivoire](https://support.google.com/googleplay/android-developer/answer/9306917?hl=fr).

### 2. Créer l'application dans la console

« Créer une application » : nom **Logipro Académie**, langue **français**, type **Application**, **Gratuite**.

### 3. Fabriquer et signer le fichier à envoyer

Sur votre ordinateur :

1. Installez [Android Studio](https://developer.android.com/studio).
2. Téléchargez le dépôt (sur GitHub : « Code », puis « Download ZIP »), décompressez-le et ouvrez le dossier `android` dans Android Studio. Attendez la fin du chargement.
3. Menu **Build > Generate Signed App Bundle or APK**, puis **Android App Bundle**.
4. Sous « Key store path », cliquez sur **Create new**. Enregistrez la clé **hors du dossier du projet**, choisissez deux mots de passe solides et une validité de 25 ans.
5. Choisissez **release**, puis « Create ». Le fichier obtenu est `app-release.aab`.

Gardez une copie de la clé et des mots de passe en lieu sûr, par exemple sur une clé USB et dans un gestionnaire de mots de passe. **Ne les envoyez à personne, pas même à Claude.** C'est votre clé d'envoi ; Google garde de son côté la clé qui signe l'application distribuée.

Pour chaque nouvel envoi, augmentez `versionCode` de 1 dans `app/build.gradle` et utilisez la même clé.

### 4. Envoyer le fichier en test interne

Dans la console : « Tester et publier » > « Tests » > « Test interne ». Créez une version, acceptez la signature par Google Play et déposez `app-release.aab`.

### 5. Relier le site et l'application

Sans cette étape, l'application fonctionne mais affiche une barre d'adresse.

1. Dans la console, ouvrez la page **Signature d'application** et copiez l'empreinte **SHA-256** du **certificat de la clé de signature d'application** (pas celle de la clé d'importation).
2. Cette empreinte n'est pas secrète. Vous pouvez la donner à Claude, qui l'ajoutera au site. Pour le faire vous-même, copiez `assetlinks.modele.json` dans `.well-known/assetlinks.json`, à la racine du dépôt, et remplacez le texte `REMPLACER_…` par l'empreinte.
3. Vérifiez que https://logipro-academie.com/.well-known/assetlinks.json s'ouvre et affiche l'empreinte.
4. Installez l'application depuis le lien de test interne. Vérifiez l'icône, l'écran de démarrage, l'absence de barre d'adresse, la connexion, une leçon et un téléchargement.

### 6. Test fermé (compte personnel)

Réunissez **au moins 12 personnes** ayant un téléphone Android et un compte Google. Elles doivent rester inscrites au test **14 jours de suite**. Demandez ensuite l'accès à la production dans le tableau de bord ; la réponse prend en général 7 jours au plus ([règle](https://support.google.com/googleplay/android-developer/answer/14151465?hl=fr)).

### 7. Remplir la fiche et les déclarations

Tout est préparé dans [fiche-play-store/fiche.md](fiche-play-store/fiche.md) : textes, images et réponses proposées.

### 8. Envoyer en production

Relisez tout, puis envoyez la version à l'examen de Google.

## Vérifier la compilation (pour un développeur)

`./gradlew lintRelease bundleRelease` avec un JDK 17 ou 21 et le SDK Android 36. Le fichier produit ainsi n'est pas signé.
