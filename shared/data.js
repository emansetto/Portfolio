/* Everything you'd want to edit lives here. Both directions read from this file. */
window.EMAN = {
  name: "Eman Setto",
  role: "Product designer",
  city: "New Cairo",
  email: "emansetto@gmail.com",
  /* your photo for the intro: put it in /shared/img/ and write its path here, e.g. "../shared/img/me.jpg" */
  photo: "../shared/img/me.jpg",
  links: {
    linkedin: "https://www.linkedin.com/in/eman-setto-8550b3183/",
    behance: "https://www.behance.net/emansettoee76",
    resume: "https://drive.google.com/file/d/1ArSbzIDQUvSsWF7YSXgKeHwdP4Ne4h-c/view?usp=sharing",
  },
  roles: ["product designer", "problem untangler", "storyteller", "flower collector"],
  intro: "I'm Eman, a product designer in New Cairo. After college I got lost for a while, jumping from one tech field to another. What brought me back was people: their feelings, their frustrations, and the small things that make a day easier. Now I start every project with one question. Who are we solving this for, and what problem are we actually trying to solve?",
  /* about: the longer description shown with each project. tags: short labels.
     image: put a screenshot in /shared/img/ and write its path here, e.g. "../shared/img/mal.png" */
  projects: [
    { id: "mal", name: "Mal", line: "Teaching a bank to talk about your spending.",
      about: "An AI banking assistant you talk to in plain words. I designed how it explains your money without making you feel judged.",
      tags: ["AI","Fintech","Conversation design","iOS"],
      meta: "AI banking assistant · iOS · UAE", tint: "#DCEBFA", ink: "#1A3776", image: null, video: "../shared/video/mal.mp4",
      link: "https://www.figma.com/make/NBU2WDhc4FKAUPhzw1faJY/Animated-Search-Bar-Prototype" },
    { id: "agri", name: "AgriUber", line: "One website and four dashboards for a fresh-produce marketplace.",
      about: "A fresh-produce marketplace. I designed the customer website and all four dashboards that run the business behind it.",
      tags: ["Web","Dashboards","Marketplace"],
      meta: "B2B and B2C marketplace · Web", tint: "#E3F2E6", ink: "#2F6B3A", image: null, video: "../shared/video/agri.mp4",
      link: "https://via-basket.com/en" },
    { id: "champz", name: "Foot Champz", line: "For the people who play football together.",
      about: "An app for finding a game, building a team and turning up on time. Designed from the first flows to the final screens.",
      tags: ["Mobile","iOS","Sports"],
      meta: "Mobile app · Live on the App Store", tint: "#EEF5DC", ink: "#3F6B1F", image: null, video: "../shared/video/champz.mp4",
      link: "https://apps.apple.com/eg/app/champz-play-football/id6738053223" },
    { id: "webops", name: "WebOps", line: "A calm way to ask for help when things break.",
      about: "The support ticket flow inside a web app builder: raise a problem, follow it, and always know what happens next.",
      tags: ["Web app","Flows","Support"],
      meta: "Support tickets · Web app", tint: "#F8E1E8", ink: "#8E1D45", image: null, video: "../shared/video/webops.mp4",
      link: "https://app.thewebops.com/confirmation" },
  ],
  experience: [
    { when: "2026 to now", role: "Freelance product designer", where: "New Cairo" },
    { when: "2024 to 2026", role: "Product designer", where: "IPXBit, UAE" },
    { when: "Before", role: "UI/UX designer", where: "WebOps, Egypt" },
    { when: "Before", role: "UI/UX designer", where: "Abudiyab, Saudi Arabia" },
  ],
};
