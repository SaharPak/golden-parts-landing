// The page's editable content: the two real example clips and where the sample request form sends its fields.
// This is the ONE file to fill in. Everything here is shown to visitors as written.
//
// Rules for what goes in:
// - Only real, approved clips from the Tech Immigrants archive. Never an invented guest, quote or result.
// - A clip only gets a play button once `approved` is true AND it has a `video` and a `poster`. Until then the page shows a
//   labelled "Preview" frame in its place.
// - English only: write names and titles in English, and give a Persian clip an English captions file.
//
// Put the files in assets/clips/ and write their paths here, e.g. "assets/clips/answer-a.mp4".
//   video     MP4 (H.264 + AAC), 9:16, the clip exactly as it should play. Keep it under ~15 MB.
//   poster    JPG or WebP frame of the GUEST from that clip, 9:16, about 720 x 1280.
//   captions  WebVTT (.vtt) English captions, timed to the clip (0:00 = the clip's first frame).

window.LANDING = {
  clips: [
    {
      id: "a",
      approved: false, // true only once the guest and the team have approved it for this page
      guest: { name: null, role: null }, // role is optional, e.g. "Software engineer in Berlin"
      episode: {
        title: null,
        url: null, // the full episode's public address; "Watch in the full episode" opens it at startsAt
        lengthSeconds: null, // the full episode's length, to draw where the moment sits in it
      },
      startsAt: null, // where the clip starts in the full episode, in seconds (23 min 14 s = 1394)
      durationSeconds: null,
      video: null,
      poster: null,
      captions: null,
    },
    {
      id: "b",
      approved: false,
      guest: { name: null, role: null },
      episode: { title: null, url: null, lengthSeconds: null },
      startsAt: null,
      durationSeconds: null,
      video: null,
      poster: null,
      captions: null,
    },
  ],

  // Where the sample request form sends its two fields. NOT CONNECTED YET.
  // The form POSTs JSON { "episodeUrl": string, "email": string } and shows success ONLY on a 2xx answer, so the endpoint must
  // answer 2xx only after the request is stored. While this is null the form says it is not connected and sends nothing.
  // Don't point it at a new third-party service without both owners agreeing.
  sampleRequestEndpoint: null,
};
