# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
People with an Apple silicon Mac who like small, free, open-source utilities. They arrive from a shared link or GitHub, want to know within seconds what Eave does, and either copy the install line or leave. (Inferred from the owner's request to show the app to the world so people can download it.)

## Product Purpose
Eave turns the four edges and four corners of a Mac trackpad into controls. Success is a visitor who understands that by trying it, then installs it.

## Positioning
The middle of the trackpad keeps working as normal; only the rim changes. The website can demonstrate this because the visitor already has a finger on a trackpad or a touchscreen.

## Capabilities and Constraints
- Default edges: left is brightness, right is volume, top opens the launcher, bottom skips video. Each edge can be changed, resized, reversed, or turned off.
- Corners respond to a light double tap: open an app, mute, play or pause, screenshot, lock the screen and more.
- An app can have its own set of edges.
- Needs Apple silicon and macOS 15 or later. Not in the App Store.
- Installed with one line in Terminal. From 0.4.0, Eave offers new versions itself.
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
- Few words, few sections. The owner has asked for minimal several times and has also rejected timid results.
- Never state more than the app does.

## Accessibility & Inclusion
Everything the demo does is reachable by keyboard and touch. Reduced motion goes straight to the result.
