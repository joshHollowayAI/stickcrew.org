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
  // Section links start with "/" so they still work from the other pages.
  // compact: hidden in the header on narrow screens to make room.
  navLinks: [
    { label: "Films", href: "/films/" },
    { label: "Crew", href: "/#crew" },
    { label: "Play", href: "/#play", compact: true },
    { label: "Dance", href: "/#dance", compact: true },
    { label: "Scenes", href: "/#scenes", compact: true },
    { label: "About", href: "/#about" },
  ],
}
