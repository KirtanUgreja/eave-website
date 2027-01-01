# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
People with an Apple silicon Mac who like small, free, open-source utilities. They arrive from a shared link or GitHub, want to know within seconds what Eave does, and either download it or leave.

## Product Purpose
Eave turns the four edges and four corners of a Mac trackpad into controls. Success is a visitor who understands that by trying it, then installs it.

## Positioning
The middle of the trackpad keeps working as normal; only the rim changes. The website can demonstrate this because the visitor already has a finger on a trackpad or a touchscreen.

## Capabilities and Constraints
- Default edges: left is brightness, right is volume, top opens the launcher, bottom skips video. Each edge can be changed, resized, reversed, or turned off.
- Corners respond to a light double tap: open an app, mute, play or pause, screenshot, lock the screen and more.
- An app can have its own set of edges.
- On a Mac, the normal download needs Apple silicon and macOS 15 or later. Not in the App Store.
- Installed from a DMG. macOS blocks the first launch until the user presses Open Anyway in System Settings, once. One line in Terminal also works. From 0.4.0, Eave offers new versions itself.
- Asks for Accessibility, so a slide can press the volume, brightness and arrow keys.
- Asks macOS to refuse it all internet access. A separate helper asks GitHub once a day for the newest version number; it can be turned off. A shortcut the user adds runs in Apple's app and can still go online.
- Apple has not checked it, because that needs a paid developer account.
- Reads touches through a private part of macOS, so a macOS update could break it.

## Brand Commitments
- Name: Eave. Mark: the "e" drawn as one line ending in a fingertip (`public/icon.png`).
- Voice: plain, short, exact. Risks are stated.
- Credit: inspired by Rimlet, and not affiliated with it.

## Evidence on Hand
- Source code and releases on GitHub, MIT licence.
- No testimonials, user numbers, press or awards. Do not invent any.
- Memory use has no agreed figure. Do not state one.

## Product Principles
- Show the edge working before explaining it.
- Few words, few sections. Minimal, but not timid.
- Never state more than the app does.

## Accessibility & Inclusion
Everything the demo does is reachable by keyboard and touch. Reduced motion goes straight to the result.
- Size: the Eave 0.6.0 DMG is 2.5 MB (2,509,533 bytes). Rimlet 1.0.5 for Mac is 14.9 MB (14,860,570 bytes), and also runs on Intel. Checked on 1 January 2027. Never say Eave is the smallest: EdgeGlide and EdgePad are about 0.4 MB.
- No speed comparison: nobody has published figures for Rimlet.
- Written in Blood, from the makers of OpenCode: about 3,100 lines, with some Objective-C.
- Intel Macs: a test version, in the 0.7.0 prerelease. Nobody has tried it on a real one.
- Windows: a test version (Eave.exe, 2.2 MB, unsigned), in the same prerelease. Tested with pretend touches on a Windows server, never on a real touchpad. Needs a precision touchpad. No updates.
- Linux: nothing is built. Never offer a download.
- Made by Kirtan Ugreja, an AI engineer in Gujarat, India, and co-founder of Swarvani AI. Portfolio: https://www.kirtanugreja.me/
- The page does not mention Kirtan's other apps.
- Sponsorship is by email only (ugrejakirtan0@gmail.com). There is no GitHub Sponsors profile.
