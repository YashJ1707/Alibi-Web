import type { ExhibitKind } from '../../../engine/types.ts';
import type { ExhibitArt } from './art.ts';
import { calendarParcel, cashBox, cutPane, forcedDoor, officeWindow, paperKnife, portDecanter, tiedBundle, wallCalendar } from './bombay-objects.tsx';
import { beatBook, exerciseBook, mantelPhoto, officeChit, pawnReceipt, postedLetter, typedList, weekList } from './bombay-papers.tsx';
import { chakliPacket, chequeBook, emptyEnvelope, foldedLetter, visitingCard } from './finds.tsx';
import { cansAndCap, muddyChappals, oilLamp, plainObject, silkShawl } from './objects.tsx';
import { doctorNote, plainDocument, plainReceipt, pocketDiary, printedWill, saleDeed } from './papers.tsx';
import { phoneUpi, plainPhone } from './phones.tsx';
import { groupHaldi, nightWindow, plainPhoto } from './photos.tsx';

/** Every drawing, by the name a case file uses. */
export const ART: Record<string, ExhibitArt> = {
  'oil-lamp': oilLamp,
  'pocket-diary': pocketDiary,
  'silk-shawl': silkShawl,
  'night-window': nightWindow,
  'printed-will': printedWill,
  'muddy-chappals': muddyChappals,
  'phone-upi': phoneUpi,
  'cans-and-cap': cansAndCap,
  'doctor-note': doctorNote,
  'group-haldi': groupHaldi,
  'sale-deed': saleDeed,
  'visiting-card': visitingCard,
  'cheque-book': chequeBook,
  'empty-envelope': emptyEnvelope,
  'chakli-packet': chakliPacket,
  'pawar-letter': foldedLetter,
  'typed-list': typedList,
  'cash-box': cashBox,
  letter: postedLetter,
  'forced-door': forcedDoor,
  'calendar-parcel': calendarParcel,
  'wall-calendar': wallCalendar,
  'paper-knife': paperKnife,
  'tied-bundle': tiedBundle,
  'beat-book': beatBook,
  'mantel-photo': mantelPhoto,
  'cut-pane': cutPane,
  'pawn-receipt': pawnReceipt,
  'exercise-book': exerciseBook,
  'office-window': officeWindow,
  'week-list': weekList,
  'office-chit': officeChit,
  'port-decanter': portDecanter,
};

/** For an exhibit with no drawing of its own. */
export const PLAIN: Record<ExhibitKind, ExhibitArt> = {
  photo: plainPhoto,
  phone: plainPhone,
  receipt: plainReceipt,
  document: plainDocument,
  diary: pocketDiary,
  object: plainObject,
};
