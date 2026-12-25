// Pages légales : conditions d'utilisation, confidentialité, remboursement (en français, seule version qui fait foi).
// À compléter : remplir INFO ci-dessous. Tant qu'un champ est vide, la page affiche son intitulé entre crochets.
window.LEGAL = (() => {
  const RELU = false; // passer à true après relecture par un juriste : le bandeau « version provisoire » disparaît
  const MAJ = '25 décembre 2026';
  const INFO = {
    editeur: ['LogiPro Academie', 'nom et prénoms, ou raison sociale'],
    forme: ['', 'forme juridique et capital social, si société'],
    rccm: ['', 'numéro RCCM, si inscription'],
    fiscal: ['', 'numéro de compte contribuable'],
    adresse: ['', 'adresse complète'],
    email: ['logiproacademie@gmail.com', 'adresse e-mail de contact professionnelle'],
    region: ['', 'région du projet Supabase'],
    artci: ['', 'numéro de déclaration ou d’autorisation ARTCI'],
    inactif: ['', 'durée, par exemple 3 ans'],
    support: ['', 'durée, par exemple 2 ans'],
    preavis: ['', 'durée du préavis, par exemple 3 mois'],
    traitement: ['14 jours', 'délai, par exemple 14 jours'],
    reponse: ['3 jours ouvrables', 'délai, par exemple 3 jours ouvrables'],
    entame: ['', 'règle à fixer avec le juriste quand l’élève a déjà suivi des leçons, téléchargé des documents ou obtenu un certificat'],
    frais: ['', 'à préciser : frais de paiement remboursés ou non']
  };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const i = k => INFO[k][0] ? esc(INFO[k][0]) : `<mark>[${INFO[k][1]}]</mark>`;
  const mail = () => INFO.email[0] ? `<a href="mailto:${esc(INFO.email[0])}">${esc(INFO.email[0])}</a>` : i('email');
  const sup = '<a href="#support">Contacter le support</a>';

  const editeur = () => `<ul>
    <li>Nom : ${i('editeur')}</li>
    <li>Forme juridique : ${i('forme')}</li>
    <li>Registre du commerce : ${i('rccm')}</li>
    <li>Identification fiscale : ${i('fiscal')}</li>
    <li>Adresse : ${i('adresse')}</li>
    <li>E-mail : ${mail()}</li></ul>`;

  const PAGES = {
    conditions: ['Conditions d’utilisation', () => `
      <h2>1. Qui édite ce site</h2>
      <p>Le site Logipro Académie est édité par :</p>${editeur()}
      <p>Le site est hébergé par GitHub, Inc. (service GitHub Pages), 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis. Les comptes et les cours sont stockés chez Supabase.</p>
      <h2>2. Notre mission</h2>
      <p>Logipro Académie est un site de cours en ligne. Il aide les étudiants et les professionnels à se former et à faire avancer leur carrière. La plupart des leçons sont gratuites ; certains accès sont payants.</p>
      <p>Ces conditions s’appliquent à toute personne qui visite le site, crée un compte, suit une formation ou ouvre un accès payant. Le mot « nous » désigne l’éditeur du site.</p>
      <h2>3. Compte</h2>
      <ul>
        <li>Un compte gratuit est nécessaire pour ouvrir les cours. Indiquez un nom exact : il figure sur vos certificats.</li>
        <li>Le compte est personnel. Gardez votre mot de passe secret et ne partagez pas votre accès.</li>
        <li>Si vous avez moins de 18 ans, demandez l’accord d’un parent ou de votre représentant légal avant de créer un compte ou de payer un accès.</li>
      </ul>
      <h2>4. Les formations et les accès</h2>
      <ul>
        <li><b>Leçons gratuites</b> : les leçons des formations en logistique sont ouvertes à tout compte inscrit.</li>
        <li><b>Accès à une seule formation</b> (payant) : la formation reste ouverte sur votre compte sans limite de durée. Si le service devait fermer, nous vous préviendrions au moins ${i('preavis')} à l’avance.</li>
        <li><b>Accès premium</b> (payant) : pendant la durée choisie, il ouvre les documents à télécharger, le QCM et le certificat des formations en logistique, ainsi que toute la formation « La gestion de projet ». Il ne se renouvelle pas automatiquement et se ferme à la fin de cette durée.</li>
      </ul>
      <h2>5. Tarifs et paiement</h2>
      <ul>
        <li>Les tarifs sont en francs CFA (FCFA). Le montant total à payer est affiché avant la validation du paiement.</li>
        <li>Le paiement se fait sur la page sécurisée de Chariow. Vérifiez-y la formation ou l’accès choisi, le montant et votre adresse e-mail avant de valider. Nous ne recevons ni votre code Mobile Money ni les données de votre carte bancaire.</li>
        <li>Payez avec la même adresse e-mail que votre compte Logipro Académie : c’est elle qui permet d’ouvrir l’accès automatiquement.</li>
        <li>Si l’accès ne s’ouvre pas après le paiement, écrivez-nous par ${sup}.</li>
        <li>Les remboursements suivent notre <a href="#remboursement">politique de remboursement</a>.</li>
      </ul>
      <h2>6. Certificat</h2>
      <p>Le certificat est délivré après avoir terminé toutes les leçons et obtenu au moins 75/100 au QCM. Il atteste la réussite de la formation sur Logipro Académie. Ce n’est ni un diplôme d’État ni une équivalence de diplôme. Les mentions « BAC+2 à BAC+5 » décrivent le niveau des cours. Nous ne garantissons ni un emploi ni un résultat professionnel.</p>
      <h2>7. Utilisation des contenus</h2>
      <p>Les cours, documents, images, QCM et la marque Logipro Académie sont protégés. Vous pouvez les utiliser pour votre apprentissage personnel. Sans notre accord écrit, il est interdit de les revendre, de les publier, de les distribuer ou de partager votre compte.</p>
      <h2>8. Comportement et blocage d’un compte</h2>
      <p>Il est interdit de frauder au QCM ou au paiement, de perturber le site ou d’envoyer des messages injurieux ou illégaux au support. En cas de manquement grave, nous pouvons bloquer le compte. Vous pouvez contester cette décision par e-mail : ${mail()}.</p>
      <h2>9. Support et assistant automatique</h2>
      <p>Les messages envoyés au support peuvent recevoir une réponse d’un assistant utilisant l’intelligence artificielle. Il peut se tromper. Vous pouvez toujours demander une réponse de l’administrateur.</p>
      <h2>10. Disponibilité et responsabilité</h2>
      <p>Nous faisons de notre mieux pour garder le site accessible et les cours à jour, mais des interruptions sont possibles. Les cours sont donnés à titre pédagogique et ne remplacent pas un conseil professionnel adapté à votre situation. Rien dans ces conditions ne limite les droits que la loi vous donne.</p>
      <h2>11. Modification des conditions</h2>
      <p>Nous pouvons modifier ces conditions. La date de mise à jour figure en haut de la page. Un accès payé reste soumis aux conditions en vigueur le jour du paiement.</p>
      <h2>12. Droit applicable et litiges</h2>
      <p>Ces conditions sont soumises au droit ivoirien. En cas de problème, écrivez-nous d’abord par ${sup} pour chercher une solution amiable. À défaut d’accord, les tribunaux ivoiriens compétents peuvent être saisis.</p>`],

    confidentialite: ['Politique de confidentialité', () => `
      <h2>1. Responsable de vos données</h2>
      <p>${i('editeur')}, ${i('adresse')}, est responsable des données collectées par Logipro Académie. Contact : ${mail()}. Formalités auprès de l’ARTCI, l’autorité ivoirienne de protection des données : ${i('artci')}.</p>
      <h2>2. Données collectées et utilisation</h2>
      <div class="tw"><table><thead><tr><th>Données</th><th>Pourquoi</th></tr></thead><tbody>
        <tr><td>Nom, adresse e-mail et mot de passe (stocké sous forme chiffrée, illisible pour nous). Avec Microsoft : nom et adresse e-mail de ce compte.</td><td>Créer et sécuriser votre compte</td></tr>
        <tr><td>Leçons terminées, notes au QCM, certificats</td><td>Suivre votre progression et délivrer le certificat</td></tr>
        <tr><td>Paiements : adresse e-mail, formation ou accès choisi, date, référence et informations transmises par Chariow</td><td>Ouvrir vos accès, traiter les remboursements et tenir nos comptes</td></tr>
        <tr><td>Messages au support et réponses</td><td>Répondre à vos questions</td></tr>
        <tr><td>Données techniques de connexion, comme l’adresse IP</td><td>Faire fonctionner et protéger le site (traitées par nos hébergeurs)</td></tr>
      </tbody></table></div>
      <p>Le nom, l’adresse e-mail et le mot de passe sont nécessaires pour créer un compte. Sans eux, vous pouvez visiter le site mais pas ouvrir les cours. Nous ne vendons pas vos données et n’affichons pas de publicité.</p>
      <h2>3. Assistant automatique du support</h2>
      <p>Quand vous écrivez au support, votre message, les derniers échanges et l’état de votre compte (accès, progression) peuvent être transmis à l’assistant d’intelligence artificielle Claude, de la société Anthropic (États-Unis), pour préparer une réponse. N’écrivez pas dans vos messages de mot de passe, de code de paiement ou d’information sensible.</p>
      <h2>4. Qui reçoit vos données</h2>
      <ul>
        <li><b>L’administrateur</b> de Logipro Académie.</li>
        <li><b>Supabase</b> : comptes, cours et base de données, région ${i('region')}.</li>
        <li><b>Chariow</b> et ses prestataires de paiement : paiement des accès, selon leurs propres règles.</li>
        <li><b>Anthropic</b> : assistant automatique du support.</li>
        <li><b>GitHub</b> : hébergement des pages du site.</li>
        <li><b>Google Fonts</b> : polices d’écriture ; votre navigateur lui transmet votre adresse IP.</li>
        <li><b>Microsoft</b> : seulement si vous choisissez de vous connecter avec un compte Microsoft.</li>
      </ul>
      <p>Certains de ces prestataires se trouvent hors de Côte d’Ivoire et de la CEDEAO, notamment aux États-Unis. Ces transferts sont soumis aux règles de la loi n° 2013-450 et de l’ARTCI.</p>
      <h2>5. Combien de temps</h2>
      <ul>
        <li>Compte, progression et résultats : tant que le compte existe, puis suppression après ${i('inactif')} sans connexion.</li>
        <li>Messages au support : ${i('support')}.</li>
        <li>Preuves de paiement : dix ans, durée de conservation des documents électroniques prévue par la loi n° 2013-546, même si le compte est supprimé.</li>
      </ul>
      <h2>6. Données gardées sur votre appareil</h2>
      <p>Le site n’utilise pas de cookie publicitaire ni de mesure d’audience. Il enregistre dans votre navigateur votre connexion, votre langue, vos préférences d’affichage, votre progression et une copie des pages pour la lecture hors ligne. Vous pouvez tout effacer dans les réglages du navigateur.</p>
      <h2>7. Vos droits</h2>
      <p>Selon la loi n° 2013-450 du 19 juin 2013, vous pouvez demander à consulter vos données, à les corriger, à les supprimer, à en recevoir une copie, ou vous opposer à leur utilisation pour un motif légitime. Écrivez à ${mail()} ou par ${sup}. Nous répondons sous ${i('reponse')}. Vous pouvez aussi vous adresser à l’ARTCI.</p>
      <h2>8. Mineurs</h2>
      <p>Une personne de moins de 18 ans doit avoir l’accord d’un parent ou de son représentant légal. Celui-ci peut nous demander la suppression du compte.</p>
      <h2>9. Sécurité et modifications</h2>
      <p>L’accès aux données est protégé par un compte et par des droits limités à chaque utilisateur. La date de mise à jour de cette politique figure en haut de la page.</p>`],

    remboursement: ['Politique de remboursement', () => `
      <h2>1. Accès concernés</h2>
      <p>Logipro Académie est un site de cours en ligne. Cette politique concerne ses accès payants : l’accès à une formation et l’accès premium. L’éditeur du site est ${i('editeur')}, ${i('adresse')}, e-mail ${mail()}. Chariow fournit la page de paiement ; la demande de remboursement s’adresse à nous.</p>
      <h2>2. Délai pour changer d’avis</h2>
      <p>Pour un accès payé en ligne, la loi ivoirienne n° 2016-412 du 15 juin 2016 relative à la consommation prévoit un délai de <b>dix jours ouvrables</b>. Il commence le jour où l’accès est ouvert sur votre compte. Vous n’avez pas à donner de raison.</p>
      <h2>3. Si vous avez déjà utilisé la formation</h2>
      <p>${i('entame')}</p>
      <h2>4. Autres cas de remboursement</h2>
      <p>Même après ce délai, nous corrigeons le problème ou nous remboursons si :</p>
      <ul>
        <li>vous avez été débité deux fois pour le même accès ;</li>
        <li>vous avez payé et nous ne parvenons pas à ouvrir votre accès ;</li>
        <li>la formation livrée ne correspond pas à sa description.</li>
      </ul>
      <h2>5. Comment demander</h2>
      <p>Écrivez par ${sup} ou à ${mail()} en indiquant :</p>
      <ul>
        <li>l’adresse e-mail utilisée pour le paiement ;</li>
        <li>la formation ou l’accès payé ;</li>
        <li>la date et la référence du paiement.</li>
      </ul>
      <p>N’envoyez jamais votre code Mobile Money ni les données complètes de votre carte. Nous répondons sous ${i('reponse')}.</p>
      <h2>6. Remboursement</h2>
      <ul>
        <li>Après acceptation, le remboursement est envoyé sous ${i('traitement')}, si possible par le moyen de paiement utilisé.</li>
        <li>Frais de paiement : ${i('frais')}.</li>
        <li>L’accès payé est fermé une fois la demande acceptée. Votre compte gratuit reste ouvert.</li>
      </ul>
      <h2>7. En cas de désaccord</h2>
      <p>Répondez à notre décision pour demander un nouvel examen. Vous gardez dans tous les cas les droits prévus par la loi et la possibilité de saisir les tribunaux ivoiriens compétents.</p>`]
  };

  return {
    titre: h => PAGES[h] && PAGES[h][0],
    html: (h, retour, note) => `<section class="in legal"><article class="doc" lang="fr" dir="ltr">
      <p class="crumb"><a href="#accueil">${retour}</a></p>
      <h1>${PAGES[h][0]}</h1>
      ${note ? `<p class="note" dir="auto">${note}</p>` : ''}
      ${RELU ? '' : '<p class="legal-av" role="note"><b>Version provisoire.</b> Ce texte doit être complété et relu par un juriste avant sa mise en ligne définitive. Les passages entre crochets restent à remplir.</p>'}
      <p class="note">Dernière mise à jour : ${MAJ}</p>
      ${PAGES[h][1]()}
      <p class="legal-nav">${Object.keys(PAGES).filter(k => k !== h).map(k => `<a href="#${k}">${PAGES[k][0]}</a>`).join(' · ')}</p>
    </article></section>`
  };
})();
