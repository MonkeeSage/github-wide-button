# Wide GitHub Toggle Button

A userscript that adds a button to the GitHub header for turning the
[Wide GitHub](https://github.com/xthexder/wide-github) userscript's full-width
layout on and off, without reloading the page.

## Installing

You need a userscript manager, such as
[Tampermonkey](https://www.tampermonkey.net/).

1. Install [Wide GitHub](https://raw.githubusercontent.com/xthexder/wide-github/master/build/wide-github.user.js).
   This script only adds the button; Wide GitHub provides the styles.
2. Install [Wide GitHub Toggle Button](https://raw.githubusercontent.com/MonkeeSage/github-wide-button/main/github-wide-button.user.js).

## Usage

Click the ↔ button at the right end of the header. It is highlighted while the
wide layout is on.

- On pages with a tab row (Code, Issues, Pull requests, ...), the button is
  below your avatar. On pages without one, it is to the right of your avatar.
- On gists, it is at the right end of the header.

Your choice is remembered and applies to all open tabs. `github.com` and
`gist.github.com` each keep their own setting.

## How it works

Every Wide GitHub style applies only while `<body>` doesn't have the
`wgh-disabled` class. The button adds or removes that class, and the browser
updates the layout immediately.

The script finds its place in the header by GitHub's own markup, so a GitHub
redesign can make the button disappear or move. If that happens, please
[open an issue](https://github.com/MonkeeSage/github-wide-button/issues) and
say which page it happens on.

## License

[MIT](LICENSE)
