export const joinClassNames = (...classNames: Array<string | false>): string => classNames.filter(Boolean).join(' ');
