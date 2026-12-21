import { loadFont as loadLatinFont } from '@remotion/google-fonts/PlusJakartaSans';
import { loadFont as loadBengaliFont } from '@remotion/google-fonts/NotoSansBengali';

const { fontFamily: latinFont } = loadLatinFont();
const { fontFamily: bengaliFont } = loadBengaliFont();

export const FONT_FAMILY_LATIN_FIRST = `${latinFont}, ${bengaliFont}, sans-serif`;
export const FONT_FAMILY_BENGALI_FIRST = `${bengaliFont}, ${latinFont}, sans-serif`;
