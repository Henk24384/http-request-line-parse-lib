# http-request-line-parse-lib

Parses an HTTP request line into its method, request target, and protocol version.

```js
import { parseRequestLine, ParseError } from './src/index.js';

const parsed = parseRequestLine('GET /docs/index.html HTTP/1.1');
// parsed.method  === 'GET'
// parsed.target  === '/docs/index.html'
// parsed.version === { major: 1, minor: 1, text: 'HTTP/1.1' }

try {
  parseRequestLine('GET / HTTP/1');
} catch (err) {
  if (err instanceof ParseError) {
    console.error(err.message);
  }
}
```

The only exported names are `parseRequestLine` and `ParseError`.

## Why this exists

A request line looks like three space-separated fields until you meet a target
that contains spaces, at which point naive `split(' ')` parsing silently produces
the wrong target and sometimes the wrong version. This library splits on the
first space for the method and the last space for the version, so everything in
between is the target. The trade-off is that a target containing a literal
carriage return or newline is not separately rejected; only a single trailing
`CRLF` or `LF` is stripped before parsing.

## The awkward edge

The request target is allowed to contain spaces, so `GET /a b c HTTP/1.1` parses
with a target of `/a b c`. If your upstream already percent-encodes spaces, you
will never notice; if it does not, this is the behaviour you want. The method is
validated as an RFC 7230 token and the version must match `HTTP/<digits>.<digits>`.
