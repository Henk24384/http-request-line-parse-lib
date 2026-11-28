const TOKEN = /^[!#$%&'*+\-.^_`|~0-9A-Za-z]+$/;
const HTTP_VERSION = /^HTTP\/(\d+)\.(\d+)$/;

export class ParseError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ParseError';
  }
}

function isToken(value) {
  return TOKEN.test(value);
}

export function parseRequestLine(line) {
  if (typeof line !== 'string') {
    throw new ParseError('request line must be a string');
  }

  const trimmed = line.replace(/\r?\n$/, '');
  if (trimmed.length === 0) {
    throw new ParseError('request line is empty');
  }

  const firstSpace = trimmed.indexOf(' ');
  if (firstSpace === -1) {
    throw new ParseError('request line must contain method, target, and version');
  }

  const lastSpace = trimmed.lastIndexOf(' ');
  if (lastSpace === firstSpace) {
    throw new ParseError('request line must contain method, target, and version');
  }

  const method = trimmed.slice(0, firstSpace);
  const target = trimmed.slice(firstSpace + 1, lastSpace);
  const version = trimmed.slice(lastSpace + 1);

  if (!isToken(method)) {
    throw new ParseError(`invalid method: ${JSON.stringify(method)}`);
  }

  if (target.length === 0) {
    throw new ParseError('request target must not be empty');
  }

  const versionMatch = HTTP_VERSION.exec(version);
  if (!versionMatch) {
    throw new ParseError(`invalid HTTP version: ${JSON.stringify(version)}`);
  }

  return {
    method,
    target,
    version: {
      major: Number(versionMatch[1]),
      minor: Number(versionMatch[2]),
      text: version,
    },
  };
}
