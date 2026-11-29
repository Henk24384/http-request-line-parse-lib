import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseRequestLine, ParseError } from '../src/index.js';

test('parses a standard GET request line', () => {
  const result = parseRequestLine('GET /index.html HTTP/1.1');
  assert.deepEqual(result, {
    method: 'GET',
    target: '/index.html',
    version: { major: 1, minor: 1, text: 'HTTP/1.1' },
  });
});

test('accepts a trailing CRLF', () => {
  const result = parseRequestLine('POST /submit HTTP/1.0\r\n');
  assert.equal(result.method, 'POST');
  assert.equal(result.target, '/submit');
  assert.equal(result.version.text, 'HTTP/1.0');
});

test('accepts a trailing LF only', () => {
  const result = parseRequestLine('DELETE /item HTTP/2.0\n');
  assert.equal(result.method, 'DELETE');
  assert.equal(result.target, '/item');
  assert.equal(result.version.text, 'HTTP/2.0');
});

test('keeps spaces inside the request target', () => {
  const result = parseRequestLine('GET /a b c HTTP/1.1');
  assert.equal(result.method, 'GET');
  assert.equal(result.target, '/a b c');
  assert.equal(result.version.text, 'HTTP/1.1');
});

test('parses an absolute-form target', () => {
  const result = parseRequestLine('GET http://example.org/path?q=1 HTTP/1.1');
  assert.equal(result.target, 'http://example.org/path?q=1');
});

test('parses a CONNECT authority-form target', () => {
  const result = parseRequestLine('CONNECT example.org:443 HTTP/1.1');
  assert.equal(result.method, 'CONNECT');
  assert.equal(result.target, 'example.org:443');
});

test('parses an asterisk-form target', () => {
  const result = parseRequestLine('OPTIONS * HTTP/1.1');
  assert.equal(result.target, '*');
});

test('rejects an empty request line', () => {
  assert.throws(() => parseRequestLine(''), ParseError);
});

test('rejects a request line with only a method', () => {
  assert.throws(() => parseRequestLine('GET'), ParseError);
});

test('rejects a request line missing the version', () => {
  assert.throws(() => parseRequestLine('GET /'), ParseError);
});

test('rejects a request line with an empty target', () => {
  assert.throws(() => parseRequestLine('GET  HTTP/1.1'), ParseError);
});

test('rejects an invalid method token', () => {
  assert.throws(() => parseRequestLine('G@T / HTTP/1.1'), ParseError);
});

test('rejects a malformed HTTP version', () => {
  assert.throws(() => parseRequestLine('GET / HTTP/1'), ParseError);
});

test('rejects a non-string input', () => {
  assert.throws(() => parseRequestLine(null), ParseError);
});

test('returns numeric major and minor version parts', () => {
  const result = parseRequestLine('GET / HTTP/12.34');
  assert.equal(result.version.major, 12);
  assert.equal(result.version.minor, 34);
});
