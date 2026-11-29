/** Exact editorial equivalents only. Unrecognized provider labels survive. */
const PT_GENRES: Readonly<Record<string, string>> = {
    action: 'Ação',
    adventure: 'Aventura',
    animation: 'Animação',
    comedy: 'Comédia',
    crime: 'Crime',
    documentary: 'Documentário',
    drama: 'Drama',
    family: 'Família',
    fantasy: 'Fantasia',
    history: 'História',
    horror: 'Terror',
    music: 'Música',
    mystery: 'Mistério',
    romance: 'Romance',
    'science fiction': 'Ficção científica',
    thriller: 'Suspense',
    war: 'Guerra',
    western: 'Faroeste',
    'tv movie': 'Filme para TV',
    kids: 'Infantil',
    news: 'Notícias',
    reality: 'Reality show',
    soap: 'Novela',
    talk: 'Talk show',
    'action & adventure': 'Ação e aventura',
    'sci-fi & fantasy': 'Ficção científica e fantasia',
    'war & politics': 'Guerra e política',
};

export function localizedGenre(label: string, locale?: string): string {
    if (!/^pt(?:-|$)/i.test(locale ?? '')) return label;
    const translated = PT_GENRES[label.trim().toLowerCase()];
    return typeof translated === 'string' ? translated : label;
}

// Includes common provider names and the existing short-country outputs.
const COUNTRY_CODES: Readonly<Record<string, string>> = {
    usa: 'US',
    us: 'US',
    'united states': 'US',
    'united states of america': 'US',
    uk: 'GB',
    gb: 'GB',
    'united kingdom': 'GB',
    'great britain': 'GB',
    brazil: 'BR',
    brasil: 'BR',
    portugal: 'PT',
    france: 'FR',
    germany: 'DE',
    spain: 'ES',
    italy: 'IT',
    canada: 'CA',
    japan: 'JP',
    china: 'CN',
    india: 'IN',
    russia: 'RU',
    'south korea': 'KR',
    'north korea': 'KP',
    australia: 'AU',
    mexico: 'MX',
    argentina: 'AR',
    chile: 'CL',
    uae: 'AE',
    czechia: 'CZ',
    iran: 'IR',
    syria: 'SY',
    vietnam: 'VN',
    taiwan: 'TW',
    bolivia: 'BO',
    venezuela: 'VE',
    tanzania: 'TZ',
    laos: 'LA',
    moldova: 'MD',
    'north macedonia': 'MK',
    'dr congo': 'CD',
    congo: 'CG',
    micronesia: 'FM',
    brunei: 'BN',
    vatican: 'VA',
};

interface RegionNames {
    of(code: string): string | undefined;
}
// Same compatibility boundary as AgeRatingPresentationService: no TS lib upgrade.
const DisplayNames = (
    Intl as typeof Intl & {
        DisplayNames?: new (
            locales: string[],
            options: { type: 'region'; fallback: 'none' }
        ) => RegionNames;
    }
).DisplayNames;
const ptRegions = DisplayNames
    ? new DisplayNames(['pt-BR'], { type: 'region', fallback: 'none' })
    : null;

export function localizedCountry(
    label: string,
    locale?: string,
    code?: string | null
): string {
    if (!/^pt(?:-|$)/i.test(locale ?? '')) return label;
    const region =
        code?.trim().toUpperCase() || COUNTRY_CODES[label.trim().toLowerCase()];
    if (typeof region !== 'string' || !/^[A-Z]{2}$/.test(region)) return label;
    return ptRegions?.of(region) || label;
}
