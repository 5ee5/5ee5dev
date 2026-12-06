---
title: "Strava, link previews and a CRT"
date: "2026-12-06 13:25"
summary: "One Sunday of additions: a running page fed by Strava, link previews for every page, and a few new terminal effects."
---

The home page says "Runner", but until now nothing on the site was about running. And every link I shared on Discord showed the same preview: my profile picture and "5ee5.dev". So I spent a Sunday fixing both, and added a few small things along the way.

## A running page

There's a new [running page](/running), linked as `[running]` in the header. It shows:

- this week's distance, the last 12 weeks, and the total for the year
- a weekly mileage chart
- my longest run this year, and every run I tagged as a race on Strava
- my ten most recent runs, with distance, time and pace

The data comes from the Strava API. The server fetches it and caches it for an hour, so visitors never talk to Strava themselves, and the API keys never leave the server. Runs I've hidden on Strava are never shown.

I first built it as a card on the home page, but the home page was already getting crowded. A page of its own turned out better: there's room for the race table, which is the part I like most.

## Treadmill runs counted twice

The first version said I'd run 8 km that week. I'd run 4.

When I run on the treadmill, the machine (Technogym) uploads the run to Strava, and so does my Garmin. Strava keeps both, so every treadmill run was counted twice.

Now, when a Garmin run starts within 10 minutes of a run from another device, the site drops the Garmin copy. A Garmin run without a twin stays, so outdoor runs aren't affected. This only changes what the site shows: both activities are still on Strava.

## Link previews

Every page now has its own preview image in the same style as the site: the shell command that "opens" the page, a big title, and a footer line. A blog post shows `$ cat ~/blog/<post>.md` with the date and reading time. The running page shows `$ tail ~/runs.log` with the year's total.

They're made with Next's `opengraph-image` files, which render a small piece of JSX to a PNG, using the same VT323 and JetBrains Mono fonts as the site. The easter-egg pages keep the home page's picture, so a preview doesn't give the joke away.

## Small things

- **CRT mode:** `[crt:on]` in the footer adds scanlines, a vignette and a phosphor glow, next to the existing `[rain:on]`.
- **Boot log:** the first visit of a session shows a short fake boot sequence before the home page. Any key or click skips it.
- **USE flags on phones:** hovering a tool in the toolkit shows its Gentoo USE flags. Phones can't hover, so now a tap does it too.
- **Commit counts:** the `git log -1` dropdown shows how many commits I've made today and this year, and each project card shows its own count.
- **Blog posts:** reading time, and a table of contents on longer posts.
- **Forgejo:** I don't run Forgejo any more, so [that post](/blog/my-own-git-server-with-forgejo) now starts with a note saying so.
