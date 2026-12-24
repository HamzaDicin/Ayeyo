import { app } from '../app';
import type { Lang } from '../save/model';
import type { AnyVoice } from '../voice/voices';
import type { Why } from '../voice/dsp';

/** Words for parents. Somali menus are added once the owner has approved them. */
const en = {
  title: 'Family', voices: 'Voices', progress: 'Progress', settings: 'Settings', close: 'Close', back: 'Back', cancel: 'Cancel',
  gate: 'For parents', gateHint: 'Please answer to go on.',
  whose: 'Whose voice does your child hear?', ready: (n: number, of: number) => `${n} of ${of} starter phrases recorded`,
  personal: 'All starter phrases are recorded. The game is now in your family’s own voice!', missing: 'Phrases without a family recording use the default voice.', missingNone: 'Phrases without a recording play a soft hum and show the words, until the default voice is ready.',
  share: 'Send the list', shareHow: 'Send the list by WhatsApp. Ask for one voice note per phrase. Then hold a voice note in WhatsApp, tap Share, and choose Codka Ayeeyo.',
  shareTitle: 'Send the list', shareText: 'Salaam! We are putting your voice in the children’s Somali game. Please record one voice note for each phrase, in this order. Say it the way you would say it to a child:',
  starters: 'Starter phrases', more: 'More phrases', recorded: 'Recorded', none: 'Not recorded',
  record: 'Record', stop: 'Stop', play: 'Listen', again: 'Record again', keep: 'Keep', remove: 'Delete', removeSure: 'Delete this recording? It cannot be brought back.', recording: 'Recording. Speak now.', working: 'One moment…', check: 'Listen, then keep it or try again.', saved: 'Saved',
  shared: 'New voice note', which: 'Which phrase is this?', suggested: 'Next missing', replaces: 'This replaces the recording you already have.', left: (n: number) => `${n} more waiting`, skip: 'Do not use', done: (n: number, of: number) => `Saved: ${n} of ${of} starter phrases. Go back to WhatsApp to share the next one.`,
  backup: 'Backup', backupHow: 'Keep all family voices in one file, for a new phone or for safety.', backupMake: 'Save a backup', backupLoad: 'Restore a backup', backupNone: 'There are no family recordings yet.', backupAsk: (n: number) => `Restore ${n} recordings? Where you already have the same phrase in the same voice, the backup replaces it.`, restore: 'Restore', backupDone: (n: number) => `${n} recordings restored.`, backupSkipped: (n: number) => ` ${n} files could not be used.`, backupPart: (n: number) => `The phone is full. ${n} recordings were restored; everything else is as it was.`,
  understands: (n: number) => (n === 1 ? 'Understands 1 phrase.' : `Understands ${n} phrases.`), learning: (n: number) => (n === 1 ? 'Is learning 1 phrase.' : `Is learning ${n} phrases.`), needs: 'Needs practice with', nothing: 'Nothing yet. Progress appears here after the first level.', learnedNote: 'A phrase counts as understood after a correct first try on 3 different days.',
  language: 'Language', music: 'Music', on: 'On', off: 'Off', contrast: 'High contrast', contrastHow: 'The land turns pale behind the characters, and everything that can be tapped gets a ring.',
  messages: 'Messages for the end of a land', messageHow: 'Record a personal message of up to one minute for each land. Your child can hear it after the story in the last level of that land. It is stored in the chosen voice.', message: (land: string) => `Message at the end of ${land}`, messageNote: 'For example: how proud you are, or a memory of your own.', onlyMessage: 'This is longer than 12 seconds, so it can only be a message for the end of a land.',
  week: 'This week at home', letters: 'Voice letters', letterHow: (who: string, land: string) => `${who} recorded a letter after the story of ${land}. Listen to it and send it to the family.`, letterSend: 'Send the letter', letterNone: 'After the story at the end of a land, your child can record a letter for the family. You will find it here.', letterTitle: 'A letter from a young storyteller',
  children: 'Children', childrenHow: 'Up to 3 children can play, each with their own camp and progress. A name is optional and stays on this phone.', child: (n: number) => `Child ${n}`, name: 'Name', add: 'Add a child', playing: 'Playing now', choose: 'Choose', removeChild: 'Remove', removeChildSure: (who: string) => `Remove ${who}? The progress, the camp and the letter of this child are deleted. Voice recordings stay.`,
  limit: 'Play time a day', limitHow: 'A level is never interrupted. When the time is over, the camp goes to sleep until tomorrow.', minutes: (n: number) => `${n} min`, played: (n: number) => `Played today: ${n} min`, moreTime: '15 more minutes today',
  erase: 'Delete all data', eraseHow: 'Deletes all children, progress, letters and every voice recording from this phone.', eraseSure: 'This deletes everything, also the recordings of your family. It cannot be undone. Save a backup first if you want to keep the voices.', eraseReally: 'Are you sure? Everything will be gone.', eraseYes: 'Yes, delete everything',
  names: { ayeeyo: 'Ayeeyo (grandmother)', awoowe: 'Awoowe (grandfather)', hooyo: 'Hooyo (mother)', aabo: 'Aabo (father)', studio: 'Default voice' } as Record<AnyVoice, string>,
  why: {
    silent: 'We could not hear anything in this recording. Please try again, a little closer to the phone.', long: 'This is too long for one phrase. Please use one short voice note per phrase (up to 12 seconds).',
    damaged: 'This sound file is damaged or incomplete. Please share or record it again.', format: 'This file type cannot be used. A WhatsApp voice note or a normal sound file will work.',
    full: 'The phone is full, so this was not saved. Your other recordings are safe. Free some space and try again.', save: 'This could not be saved. Your other recordings are safe. Please try again.',
    mic: 'The microphone is not available. To record here, allow the microphone for Codka Ayeeyo in your phone’s settings. The game works without it, and you can still share voice notes from WhatsApp.',
    backup: 'This is not a Codka Ayeeyo backup, or it is damaged. Nothing was changed.',
  } as Record<Why, string>,
};
const fr: typeof en = {
  title: 'Famille', voices: 'Voix', progress: 'Progrès', settings: 'Réglages', close: 'Fermer', back: 'Retour', cancel: 'Annuler',
  gate: 'Pour les parents', gateHint: 'Répondez pour continuer.',
  whose: 'Quelle voix votre enfant entend-il ?', ready: (n, of) => `${n} phrases de départ enregistrées sur ${of}`,
  personal: 'Toutes les phrases de départ sont enregistrées. Le jeu parle avec la voix de votre famille !', missing: 'Les phrases sans enregistrement familial utilisent la voix par défaut.', missingNone: 'Les phrases sans enregistrement jouent un léger fredonnement et affichent les mots, en attendant la voix par défaut.',
  share: 'Envoyer la liste', shareHow: 'Envoyez la liste par WhatsApp. Demandez un message vocal par phrase. Ensuite, appuyez longuement sur un message vocal dans WhatsApp, touchez Partager, puis choisissez Codka Ayeeyo.',
  shareTitle: 'Envoyer la liste', shareText: 'Salaam ! Nous mettons ta voix dans le jeu de somali des enfants. Peux-tu enregistrer un message vocal pour chaque phrase, dans cet ordre ? Dis-la comme tu la dirais à un enfant :',
  starters: 'Phrases de départ', more: 'Autres phrases', recorded: 'Enregistrée', none: 'Pas encore enregistrée',
  record: 'Enregistrer', stop: 'Arrêter', play: 'Écouter', again: 'Recommencer', keep: 'Garder', remove: 'Supprimer', removeSure: 'Supprimer cet enregistrement ? Il ne pourra pas être récupéré.', recording: 'Enregistrement en cours. Parlez.', working: 'Un instant…', check: 'Écoutez, puis gardez ou recommencez.', saved: 'Enregistré',
  shared: 'Nouveau message vocal', which: 'Quelle est cette phrase ?', suggested: 'Prochaine manquante', replaces: 'Cela remplace l’enregistrement existant.', left: (n) => `Encore ${n} en attente`, skip: 'Ne pas utiliser', done: (n, of) => `Enregistré : ${n} phrases de départ sur ${of}. Retournez dans WhatsApp pour partager la suivante.`,
  backup: 'Sauvegarde', backupHow: 'Gardez toutes les voix de la famille dans un seul fichier, pour un nouveau téléphone ou par sécurité.', backupMake: 'Créer une sauvegarde', backupLoad: 'Restaurer une sauvegarde', backupNone: 'Il n’y a pas encore d’enregistrement familial.', backupAsk: (n) => `Restaurer ${n} enregistrements ? Si vous avez déjà la même phrase avec la même voix, la sauvegarde la remplace.`, restore: 'Restaurer', backupDone: (n) => `${n} enregistrements restaurés.`, backupSkipped: (n) => ` ${n} fichiers n’ont pas pu être utilisés.`, backupPart: (n) => `Le téléphone est plein. ${n} enregistrements ont été restaurés ; le reste n’a pas changé.`,
  understands: (n) => (n <= 1 ? `Comprend ${n} phrase.` : `Comprend ${n} phrases.`), learning: (n) => (n <= 1 ? `Apprend ${n} phrase.` : `Apprend ${n} phrases.`), needs: 'A besoin de s’entraîner avec', nothing: 'Rien pour l’instant. Les progrès apparaissent ici après le premier niveau.', learnedNote: 'Une phrase est comprise après une bonne réponse du premier coup, 3 jours différents.',
  language: 'Langue', music: 'Musique', on: 'Oui', off: 'Non', contrast: 'Contraste élevé', contrastHow: 'Le paysage pâlit derrière les personnages, et tout ce qu’on peut toucher est entouré.',
  messages: 'Des messages pour la fin d’un pays', messageHow: 'Enregistrez un message personnel d’une minute au maximum pour chaque pays. Votre enfant peut l’écouter après l’histoire du dernier niveau de ce pays. Il est gardé avec la voix choisie.', message: (land) => `Message à la fin de ${land}`, messageNote: 'Par exemple : votre fierté, ou un souvenir à vous.', onlyMessage: 'C’est plus long que 12 secondes, ce ne peut donc être qu’un message pour la fin d’un pays.',
  week: 'Cette semaine à la maison', letters: 'Lettres vocales', letterHow: (who, land) => `${who} a enregistré une lettre après l’histoire de ${land}. Écoutez-la et envoyez-la à la famille.`, letterSend: 'Envoyer la lettre', letterNone: 'Après l’histoire à la fin d’un pays, votre enfant peut enregistrer une lettre pour la famille. Vous la trouverez ici.', letterTitle: 'Une lettre d’un jeune conteur',
  children: 'Enfants', childrenHow: 'Jusqu’à 3 enfants peuvent jouer, chacun avec son campement et ses progrès. Le nom est facultatif et reste sur ce téléphone.', child: (n) => `Enfant ${n}`, name: 'Nom', add: 'Ajouter un enfant', playing: 'Joue maintenant', choose: 'Choisir', removeChild: 'Retirer', removeChildSure: (who) => `Retirer ${who} ? Les progrès, le campement et la lettre de cet enfant seront supprimés. Les voix enregistrées restent.`,
  limit: 'Temps de jeu par jour', limitHow: 'Un niveau n’est jamais interrompu. Quand le temps est écoulé, le campement s’endort jusqu’à demain.', minutes: (n) => `${n} min`, played: (n) => `Joué aujourd’hui : ${n} min`, moreTime: '15 minutes de plus aujourd’hui',
  erase: 'Supprimer toutes les données', eraseHow: 'Supprime tous les enfants, les progrès, les lettres et toutes les voix enregistrées sur ce téléphone.', eraseSure: 'Cela supprime tout, aussi les enregistrements de votre famille. C’est définitif. Faites d’abord une sauvegarde si vous voulez garder les voix.', eraseReally: 'En êtes-vous sûr ? Tout sera perdu.', eraseYes: 'Oui, tout supprimer',
  names: { ayeeyo: 'Ayeeyo (grand-mère)', awoowe: 'Awoowe (grand-père)', hooyo: 'Hooyo (mère)', aabo: 'Aabo (père)', studio: 'Voix par défaut' },
  why: {
    silent: 'On n’entend rien dans cet enregistrement. Réessayez, un peu plus près du téléphone.', long: 'C’est trop long pour une seule phrase. Utilisez un court message vocal par phrase (12 secondes au maximum).',
    damaged: 'Ce fichier audio est abîmé ou incomplet. Partagez-le ou enregistrez-le à nouveau.', format: 'Ce type de fichier ne peut pas être utilisé. Un message vocal WhatsApp ou un fichier audio courant fonctionnera.',
    full: 'Le téléphone est plein, rien n’a été enregistré. Vos autres enregistrements sont intacts. Libérez de l’espace et réessayez.', save: 'L’enregistrement a échoué. Vos autres enregistrements sont intacts. Réessayez.',
    mic: 'Le microphone n’est pas disponible. Pour enregistrer ici, autorisez le microphone pour Codka Ayeeyo dans les réglages du téléphone. Le jeu fonctionne sans, et vous pouvez toujours partager des messages vocaux depuis WhatsApp.',
    backup: 'Ce n’est pas une sauvegarde de Codka Ayeeyo, ou elle est abîmée. Rien n’a été modifié.',
  },
};
export const TEXT: Record<Lang, typeof en> = { en, fr };
export type Text = typeof en;
/** The parents' language: chosen by them, or else that of the phone. */
export const language = (): Lang => app.store.data.settings.lang ?? (navigator.language.toLowerCase().startsWith('fr') ? 'fr' : 'en');
