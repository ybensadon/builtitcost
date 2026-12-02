/** Unsplash License photos. Credits checked Dec 1 2026. Hotlinked with attribution. */

export interface ProjectPhotoCredit {
  id: string
  unsplashId: string
  name: string
  handle: string
  page: string
  title: string
}

export const unsplashPhotos: Record<string, ProjectPhotoCredit> = {
  kitchen: {
    id: "kitchen",
    unsplashId: "1507089947368-19c1da9775ae",
    name: "Aaron Huber",
    handle: "aahubs",
    page: "https://unsplash.com/photos/white-kitchen-room-set-G7sE2S4Lab4",
    title: "White kitchen room set",
  },
  bath: {
    id: "bath",
    unsplashId: "1584622650111-993a426fbf0a",
    name: "Lotus Design N Print",
    handle: "lotusdnp",
    page: "https://unsplash.com/photos/modern-bathroom-with-shower-and-vanity-g51F6-WYzyU",
    title: "Modern bathroom with shower and vanity",
  },
  deck: {
    id: "deck",
    unsplashId: "1656646549633-80ad4bd2ab40",
    name: "Point3D Commercial Imaging Ltd.",
    handle: "3dottawa",
    page: "https://unsplash.com/photos/a-deck-with-chairs-and-tables-on-it-next-to-a-house-adTeb8MrQZs",
    title: "A deck with chairs and tables on it next to a house",
  },
  fence: {
    id: "fence",
    unsplashId: "1769831190663-95fe8454d8c9",
    name: "QY Liu",
    handle: "qy_liu",
    page: "https://unsplash.com/photos/wooden-fence-with-a-gate-on-a-sunny-day-EE2R5Mh9Dro",
    title: "Wooden fence with a gate on a sunny day",
  },
  fencefield: {
    id: "fencefield",
    unsplashId: "1645791498650-2509fad63992",
    name: "Crispin Jones",
    handle: "cavespider",
    page: "https://unsplash.com/photos/a-long-wooden-fence-in-a-grassy-field-Fn0SU9QsLs0",
    title: "A long wooden fence in a grassy field",
  },
  // Also the site-wide share image (app/opengraph-image.png). Credit is listed in the site footer.
  shed2: {
    id: "shed2",
    unsplashId: "1668638406942-5f2790c306ba",
    name: "kimber",
    handle: "kimmberr",
    page: "https://unsplash.com/photos/a-blue-house-with-a-few-people-outside-n_nnw5Nzbic",
    title: "A blue house with a few people outside",
  },
  paint: {
    id: "paint",
    unsplashId: "1693985120993-e9b203ce7631",
    name: "Andrew Itaga",
    handle: "and73w",
    page: "https://unsplash.com/photos/a-person-using-a-paint-roller-to-paint-a-wall-rMVjOX8nm2U",
    title: "A person using a paint roller to paint a wall",
  },
  patio: {
    id: "patio",
    unsplashId: "1780838446281-9394772d07a8",
    name: "Sergej",
    handle: "skstrannik",
    page: "https://unsplash.com/photos/circular-paved-patio-with-low-stone-wall-and-green-bushes-NvApISBMvXY",
    title: "Circular paved patio with low stone wall and green bushes",
  },
  floor: {
    id: "floor",
    unsplashId: "1731185752376-a4cf3e8556fa",
    name: "Ernys",
    handle: "ernys",
    page: "https://unsplash.com/photos/a-man-laying-on-the-floor-in-a-room-VYn_OPplC34",
    title: "A man laying on the floor in a room",
  },
}

const photoForType: Partial<Record<string, string>> = {
  deck: "deck",
  decking: "deck",
  fence: "fence",
  shed: "shed2",
  kitchen: "kitchen",
  bathroom: "bath",
  vanity: "bath",
  painting: "paint",
  patio: "patio",
  flooring: "floor",
}

export function photoForProject(type: string): ProjectPhotoCredit | null {
  const key = photoForType[type]
  return key ? unsplashPhotos[key] : null
}

export function unsplashSrc(photo: ProjectPhotoCredit, width = 1200, height?: number): string {
  const heightQuery = height ? `&h=${height}` : ""
  return `https://images.unsplash.com/photo-${photo.unsplashId}?auto=format&fit=crop&q=75&w=${width}${heightQuery}`
}

export function creditName(photo: ProjectPhotoCredit): string {
  return photo.handle === "skstrannik" ? "@skstrannik" : photo.name
}

const genericTail = /^(commercial|imaging|photography|photo|photos|studio|design|designs|print|media|images|productions|creative|visuals|n|&|and)$/i

/** Visible pill text. Drops a legal suffix and a trailing run of generic business words so a long credit can fit. */
export function creditPillName(photo: ProjectPhotoCredit): string {
  const words = creditName(photo)
    .replace(/\s*,?\s*\b(ltd|limited|inc|incorporated|llc|co|corp|company)\b\.?$/i, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  while (words.length > 1 && genericTail.test(words[words.length - 1].replace(/[.,]$/, ""))) words.pop()
  const shortened = words.join(" ")
  return shortened || creditName(photo)
}

export function creditLabel(photo: ProjectPhotoCredit): string {
  return `Photo by ${photo.name} on Unsplash`
}

const unsplashUtm = "utm_source=builditcost&utm_medium=referral"

export function creditHref(photo: ProjectPhotoCredit): string {
  return `https://unsplash.com/@${photo.handle}?${unsplashUtm}`
}

export function unsplashHref(): string {
  return `https://unsplash.com/?${unsplashUtm}`
}
