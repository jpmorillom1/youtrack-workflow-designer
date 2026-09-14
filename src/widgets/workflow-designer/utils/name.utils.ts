const COMBINING_MARKS_PATTERN = /[\u0300-\u036f]/g;

export const toComparableName = (name: string): string =>
  name.trim().toLowerCase().normalize('NFD').replace(COMBINING_MARKS_PATTERN, '');

export const isEquivalentName = (firstName: string, secondName: string): boolean =>
  toComparableName(firstName) === toComparableName(secondName);

export const findEquivalentName = (names: string[], candidateName: string): string | undefined =>
  names.find(name => isEquivalentName(name, candidateName));

export const includesEquivalentName = (names: string[], candidateName: string): boolean =>
  findEquivalentName(names, candidateName) !== undefined;

export const mergeSortedNames = (...nameLists: string[][]): string[] =>
  [...new Set(nameLists.flat())].sort((firstName, secondName) => firstName.localeCompare(secondName));
