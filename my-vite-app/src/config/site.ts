export type SiteConfig = typeof siteConfig;

export const siteConfig = {
  name: "Vite + HeroUI",
  description: "Make beautiful websites regardless of your design experience.",
  navItems: [
    {
      label: "Header",
      href: "/header",
    },
    {
      label: "About",
      href: "/about",
    },
    {
      label: "Dashboard",
      href: "/dashboard",
    },
    {
      label: "Live-Monitoring",
      href: "/live-monitoring",
    },
    {
      label: "Reports",
      href: "/reports-insights",
    },
  ],
  navMenuItems: [
    {
      label: "Coaching",
      href: "/coaching",
    },
    {
      label: "Settings",
      href: "/settings",
    },
    {
      label: "Account",
      href: "/account",
    },
    {
      label: "Portfolio",
      href: "/portfolio",
    },
    {
      label: "Contact",
      href: "/contact",
    },
    {
      label: "Logout",
      href: "/logout",
    },
  ],
  links: {
    github: "https://github.com/frontio-ai/heroui",
    twitter: "https://twitter.com/hero_ui",
    docs: "https://heroui.com",
    discord: "https://discord.gg/9b6yyZKmH4",
    sponsor: "https://patreon.com/jrgarciadev",
  },
};
