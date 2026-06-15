// Locked narration script for the AIUI marketing video.
// Each scene id maps to one generated voiceover clip (public/audio/vo-<id>.mp3).
export const VOICE = "en-US-BrianNeural"; // approachable, sincere, natural — chosen for the ad
export const RATE = "-8%"; // slow, deliberate, easy to follow — friendly for non-technical viewers
export const PADDING_SECONDS = 0.6; // tail silence appended to each scene's frame length

export const SCENES = [
  {
    id: "hook",
    text: "What if anyone on your team could build real software — without writing a single line of code? No engineers. No waiting. You just tell it what you want… in plain, everyday words… and watch it happen. Let me show you how it works.",
  },
  {
    id: "setup",
    text: "This is AIUI. It's a friendly helper that lives right inside the chat app your team already uses every day — like Discord, or Slack. There's nothing new to learn, and nothing to install. Everything it can do is just one button away.",
  },
  {
    id: "cardlink",
    text: "First things first — connecting your account.",
  },
  {
    id: "link",
    text: "Getting started is easy. You tap one button — Link my account — and type in your work email. A manager gives a quick thumbs-up to let you in. And that's it. From that moment on, everything you make — every app, every reminder, every contact — belongs to you, and only you.",
  },
  {
    id: "cardapp",
    text: "Now, the exciting part — building your very own website.",
  },
  {
    id: "appbuilder",
    text: "Let's build a real app. Don't worry — there's nothing to install, and you won't see a single line of code. Go to the app builder channel, and click the green button that says Build an app. The moment you do, AIUI opens a private space — a little room that only you and the bot can see. Inside, it asks a simple question: what would you like to start from? You can pick a ready-made template from the menu… or choose Blank, to start with an empty page. Let's pick a template. Next, a small box pops up and asks you to describe your app — in plain, everyday words. Just type what you want. For example: a portfolio site for Maya, a U X designer. Then press Build it. Now you can relax. Behind the scenes, a smart A I assistant designs the pages, writes everything, and puts the whole website together for you. It usually takes just a few minutes — so go grab a coffee. When it's done, the bot says: build ready. And it shows you a preview, so you can see exactly how it looks. Happy with it? Click the green Publish button… and just like that, your website is live on the internet, with its own link you can share with anyone. And if you ever want to change something — new colors, a new section — you don't start over. You click Enhance, describe the change, and the bot updates it for you.",
  },
  {
    id: "cardsched",
    text: "Next — letting AIUI handle the boring, repetitive jobs for you.",
  },
  {
    id: "scheduler",
    text: "Have a task you do over and over? Let AIUI do it for you, automatically. Open your schedules, and choose how often it should run — like every weekday morning. Then just say what you want, in plain words: every weekday at nine, summarize my unread emails. No confusing settings. No special codes. AIUI shows you the plan first, to make sure it got it right — and from then on, it runs all by itself, and quietly drops the results into your private space. Need something done just once? Same idea — pick a day, pick a time, and you're done.",
  },
  {
    id: "cardrec",
    text: "And if you're hiring — finding the right people, made simple.",
  },
  {
    id: "recruiting",
    text: "Looking for talented engineers? AIUI does the hunting for you. Click Find Engineers, describe the kind of person you need, and it searches the web for real candidates — and writes a friendly, personal email to each one. But here's the important part: nothing is ever sent without your say-so. You look over the list, change any message you like, tick the people you actually want to reach… and only then do you press Send. Everyone gets saved to a shared spreadsheet, and no one is ever emailed twice. You're always in control.",
  },
  {
    id: "trust",
    text: "And you can trust it completely. Every single click is securely signed, and the A I works inside a locked, sealed-off space that can only touch what you've allowed. Your accounts stay safe, and your information always stays yours.",
  },
  {
    id: "close",
    text: "AIUI — your team's own A I helper, right where you already work. Build it, automate it, grow it — all from a simple chat. Come and try it today, at a i hyphen u i dot coolest domain dot win.",
  },
];
