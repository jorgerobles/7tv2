interface LocaleEntry {
  [key: string]: unknown;
}

export default class SimpleLocale {
  private currentLocale: string = '';
  private localeString: Record<string, LocaleEntry> = {};
  private locales: Record<string, string>;

  constructor(locales: Record<string, string>) {
    if (typeof locales !== 'object') throw new Error('Locale object must be specified.');
    this.locales = locales;
  }

  hasLocale(loc: string): boolean {
    return loc in this.locales;
  }

  load(countryCode: string, lObj: LocaleEntry): void {
    if (!this.hasLocale(countryCode)) {
      throw new Error('Unknown locale ' + countryCode);
    }
    this.localeString[countryCode] = lObj;
  }

  set(newLocale: string): void {
    if (!this.hasLocale(newLocale)) {
      throw new Error('Unknown locale ' + newLocale);
    }
    this.currentLocale = newLocale;
  }

  get(key: string, bindStr?: Record<string, string>): string {
    let pos: unknown = this.localeString[this.currentLocale];
    const splittedKey = key.split('.');

    if (!pos) {
      throw new Error('Locale is not selected.');
    }

    for (let i = 0; i < splittedKey.length; i++) {
      pos = (pos as Record<string, unknown>)[splittedKey[i]];
      if (!pos) return key;
    }

    if (bindStr && typeof pos === 'string') {
      for (const word in bindStr) {
        pos = (pos as string).replace(new RegExp('<%=s{0,}' + word + 's{0,}%>', 'g'), bindStr[word]);
      }
    }

    return pos as string;
  }
}
