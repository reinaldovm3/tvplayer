import {
    displayTitle,
    positiveMetadataNumber,
    splitDisplayTitle,
} from './display-title';
import { localizedCountry, localizedGenre } from './metadata-locale';

describe('display metadata', () => {
    it('separates only recognizable trailing technical markers', () => {
        expect(
            splitDisplayTitle('Viagem Sintética (2024) 4K [HDR] [DV]')
        ).toEqual({
            title: 'Viagem Sintética (2024)',
            markers: ['4K', '[HDR]', '[DV]'],
        });
        expect(displayTitle('Viagem Sintética (2024) 4K [HDR]', '2024')).toBe(
            'Viagem Sintética'
        );
    });
    it.each([
        '4K',
        'O HDR',
        'DV',
        'Projeto [L]',
        'Projeto [XYZ]',
        '4K de distância',
        'Projeto HDR',
        'Projeto4K',
    ])('preserves ambiguous or legitimate title %s', (title) => {
        expect(displayTitle(title)).toBe(title);
    });
    it('keeps an unmatched or unconfirmed year and never removes a title made of a year', () => {
        expect(displayTitle('Projeto (2023)', '2024')).toBe('Projeto (2023)');
        expect(displayTitle('Projeto (2024)')).toBe('Projeto (2024)');
        expect(displayTitle('Projeto 2024', '2024')).toBe('Projeto 2024');
        expect(displayTitle('(2024)', '2024')).toBe('(2024)');
        expect(displayTitle(null)).toBe('');
    });
    it.each([
        undefined,
        null,
        '',
        0,
        -5,
        NaN,
        Infinity,
        'unknown',
        '0',
        '12 min',
        false,
    ])('hides invalid numeric metadata %p', (value) => {
        expect(positiveMetadataNumber(value)).toBeNull();
    });
    it('accepts positive numeric strings', () => {
        expect(positiveMetadataNumber('45')).toBe(45);
    });
    it('localizes exact genres with fallback', () => {
        expect(localizedGenre('Action', 'pt-BR')).toBe('Ação');
        expect(localizedGenre('Sci-Fi & Fantasy', 'pt-BR')).toBe(
            'Ficção científica e fantasia'
        );
        expect(localizedGenre('Experimental', 'pt-BR')).toBe('Experimental');
        expect(localizedGenre('constructor', 'pt-BR')).toBe('constructor');
        expect(localizedGenre('Action', 'en')).toBe('Action');
    });
    it('localizes countries by known name or code and keeps unknown labels', () => {
        expect(localizedCountry('USA', 'pt-BR')).toBe('Estados Unidos');
        expect(localizedCountry('Germany', 'pt-BR')).toBe('Alemanha');
        expect(localizedCountry('France', 'pt-BR', 'FR')).toBe('França');
        expect(localizedCountry('País sintético', 'pt-BR')).toBe(
            'País sintético'
        );
        expect(localizedCountry('USA', 'en')).toBe('USA');
    });
});
