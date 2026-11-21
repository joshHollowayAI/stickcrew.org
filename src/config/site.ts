export const siteConfig = {
  name: "Stick Crew",
  company: "Stick Crew Entertainment",
  established: 2026,
  mission:
    "Stick Crew is an entertainment company that creates stories, empowers imagination, and lets you create them.",
  // The channel handle really is spelled "Entertanment".
  youtube: {
    handle: "@StickCrewEntertanment",
    url: "https://www.youtube.com/@StickCrewEntertanment",
  },
  // The site name in the header already links home, so no "Home" entry here.
  // compact: hidden in the header on narrow screens to make room.
  navLinks: [
    { label: "Crew", href: "#crew" },
    { label: "Play", href: "#play" },
    { label: "Dance", href: "#dance", compact: true },
    { label: "Scenes", href: "#scenes", compact: true },
    { label: "About", href: "#about" },
  ],
}
