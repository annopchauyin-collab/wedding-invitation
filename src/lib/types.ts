export interface ScheduleItem {
  time: string;
  title: string;
  subtitle: string;
  icon:
    | "rings"
    | "water"
    | "toast"
    | "camera"
    | "music"
    | "procession"
    | "tea"
    | "dining"
    | "checkin"
    | "cake"
    | "bouquet"
    | "singer"
    | "party";
}

export interface GalleryPhoto {
  id: string;
  url: string;
  title: string;
  date: string;
  caption: string;
}

export interface DressCodeSwatch {
  name: string;
  thaiName: string;
  hex: string;
}

export interface WeddingSiteConfig {
  siteEnabled: boolean;
  maintenanceMessage: string;
  couple: {
    bride: {
      firstName: string;
      lastName: string;
      thaiName: string;
      nickname: string;
      parents: string;
    };
    groom: {
      firstName: string;
      lastName: string;
      thaiName: string;
      nickname: string;
      parents: string;
    };
    monogram: string;
    hashtag: string;
  };
  date: {
    iso: string;
    displayEng: string;
    displayThai: string;
    shortDate: string;
    sealDate: string;
    summaryTime: string;
    calendarStart: string;
    calendarEnd: string;
  };
  theme: {
    name: string;
    note: string;
    swatches: DressCodeSwatch[];
  };
  gallery: {
    heroFeature: {
      url: string;
      quote: string;
      thaiQuote: string;
      subcaption: string;
    };
    cards: GalleryPhoto[];
  };
  venue: {
    name: string;
    thaiName: string;
    hall: string;
    address: string;
    parkingNote: string;
    coordinates: {
      lat: number;
      lng: number;
    };
    googleMapsUrl: string;
    schedule: ScheduleItem[];
  };
  registry: {
    bankName: string;
    accountName: string;
    accountNumber: string;
    promptPayId: string;
    blessingSubtitle: string;
  };
  media: {
    ogImageUrl: string;
    bgmUrl: string;
  };
}

export interface ThemePaletteConfig {
  presetId: string;
  primaryHex: string;     // Maps to `sage` scale (envelope, buttons, main accents)
  backgroundHex: string;  // Maps to `ivory` scale (page & card backgrounds)
  secondaryHex: string;   // Maps to `earth` scale (subtitles, warm neutrals)
  accentHex: string;      // Maps to `champagne` scale (gold foil, borders, highlights)
  sansFont?: string;      // Body font key (e.g. "bai-jamjuree", "prompt", ...)
  serifFont?: string;     // Heading/display font key (e.g. "cormorant-noto", "bai-jamjuree", ...)
}

export interface FullWeddingSettings {
  site: WeddingSiteConfig;
  theme: ThemePaletteConfig;
}

export interface GuestWish {
  id: number;
  name: string;
  relation: string;
  message: string;
  status: "published" | "hidden";
  createdAt: string;
}

export interface RsvpRecord {
  id: number;
  name: string;
  side: "bride" | "groom" | "both";
  attending: boolean;
  guestCount: number;
  dietaryNotes: string;
  createdAt: string;
}
