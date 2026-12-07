/**
 * The app's UI language. French is the only locale for now; to add English,
 * create `en.ts` typed as `Messages` and choose between them here.
 */
import { fr } from "./fr";

export { plural } from "./fr";

export type Messages = typeof fr;

/** BCP 47 tag for `<html lang>` and `Intl` date formatting. */
export const LOCALE = "fr-FR";
export const HTML_LANG = "fr";

export const t: Messages = fr;
