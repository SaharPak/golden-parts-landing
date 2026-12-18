# Golden Parts landing page

A redesign of the Golden Parts landing page, as a plain static site for review and collaboration.

Its goal is to get a qualified visitor to watch a real example and request a sample clip of one of their own episodes.

## Where things are

| To change | Edit |
| --- | --- |
| The example clips, guests, episodes, timestamps | `js/content.js` (and the files in `assets/clips/`) |
| Where the sample request form sends | `sampleRequestEndpoint` in `js/content.js` |
| Headline, copy, founder note, FAQ, the question | `index.html` |
| The page's look | `css/landing.css` |
| Players, the two-answer switch, the form | `js/landing.js` |

`css/pictures.css` and `css/app-pieces.css` style the editor illustrations in "How a moment becomes a clip". They're copied from the Golden Parts app; you shouldn't need to edit them.

## Preview it on your computer

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Before launch

1. **Two approved clips** that answer the same question. For each one you need:
   - a 9:16 video and a poster frame of the guest
   - English captions
   - the guest's name, the episode title, and the full-episode link
   - where the clip starts in the episode, the clip's length and the episode's length

   Until then, each clip shows a labelled "Preview" frame with no play button.
2. **The question:** confirm it, or change it to the one the clips actually answer.
3. **The founder note's signature.**
4. **A form endpoint the owners approve.** Until one is set, the form says it isn't connected and sends nothing.
5. **An analytics tool**, if wanted. The page already announces `demo_play`, `source_episode_click`, `form_start` and `sample_request_confirmed` as `goldenparts:track` events, with no personal data.

The production page lives in the Golden Parts app (a Next.js project). Changes agreed here need to be carried over there.
