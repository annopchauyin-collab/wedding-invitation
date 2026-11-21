export interface ScheduleItem {
  time: string;
  title: string;
  subtitle: string;
  icon: "rings" | "water" | "toast" | "camera" | "music";
}

export interface GalleryPhoto {
  id: string;
  url: string;
  title: string;
  date: string;
  caption: string;
  aspect?: string;
}

export interface DressCodeSwatch {
  name: string;
  thaiName: string;
  hex: string;
}

export interface GuestWish {
  id: string;
  name: string;
  relation: string;
  message: string;
  createdAt: string;
}

export const WEDDING_CONFIG = {
  couple: {
    bride: {
      firstName: "Jane",
      lastName: "Doe",
      thaiName: "เจน โด",
      nickname: "เจน (Jane)",
      parents: "บุตรของ คุณพ่อ และ คุณแม่ (สมมุติ)",
    },
    groom: {
      firstName: "John",
      lastName: "Doe",
      thaiName: "จอห์น โด",
      nickname: "จอห์น (John)",
      parents: "บุตรของ คุณพ่อ และ คุณแม่ (สมมุติ)",
    },
    monogram: "J & J",
    hashtag: "#JohnJaneWedding",
  },
  date: {
    iso: "2027-11-20T09:09:00+07:00",
    displayEng: "SATURDAY, NOVEMBER 20, 2027",
    displayThai: "วันเสาร์ที่ 20 พฤศจิกายน พ.ศ. 2570",
    shortDate: "20 . 11 . 2027",
    calendarStart: "20271120T020000Z", // 09:00 ICT
    calendarEnd: "20271120T080000Z",   // 15:00 ICT
  },
  theme: {
    name: "Garden Botanical Sanctuary",
    note: "ร่วมแต่งกายในโทนสีธรรมชาติ เพื่อเติมเต็มบรรยากาศสวนสวยให้สมบูรณ์แบบ",
    swatches: [
      { name: "Sage Green", thaiName: "เขียวเสจ", hex: "#78977A" },
      { name: "Olive Leaf", thaiName: "เขียวมะกอก", hex: "#5C7A5E" },
      { name: "Warm Ivory", thaiName: "ขาวงาช้าง", hex: "#F5EFE6" },
      { name: "Champagne Beige", thaiName: "เบจแชมเปญ", hex: "#D8C6B0" },
      { name: "Earth Taupe", thaiName: "น้ำตาลเอิร์ธโทน", hex: "#8C735B" },
    ] as DressCodeSwatch[],
  },
  gallery: {
    heroFeature: {
      url: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1600&q=85",
      quote: "“In all the world, there is no heart for me like yours. In all the world, there is no love for you like mine.”",
      thaiQuote: "ท่ามกลางกาลเวลาที่หมุนผ่าน ขอบคุณที่เติบโตเคียงข้างกันดั่งต้นไม้ใหญ่ที่หยั่งรากลึกในหัวใจ",
      subcaption: "CHAPTER I — THE SANCTUARY OF US",
    },
    cards: [
      {
        id: "story-1",
        url: "https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1200&q=80",
        title: "First Cup of Coffee",
        date: "Autumn 2021",
        caption: "เริ่มต้นจากร้านกาแฟในสวนเล็กๆ ที่เราบังเอิญพบกัน ความทรงจำในวันแรกยังคงชัดเจนเสมอ",
      },
      {
        id: "story-2",
        url: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1200&q=80",
        title: "A Walk in the Mountains",
        date: "Winter 2023",
        caption: "การเดินทางไกลด้วยกันครั้งแรกท่ามกลางขุนเขาและสายหมอก ทำให้เรารู้ว่าไม่ว่าทางจะชันแค่ไหน แค่จับมือกันก็อุ่นใจ",
      },
      {
        id: "story-3",
        url: "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=1200&q=80",
        title: "Under The Golden Sky",
        date: "Spring 2025",
        caption: "ใต้แสงอาทิตย์ยามเย็นในสวน คำถามสั้นๆ พร้อมแหวนวงเดียว ได้เปลี่ยนคำว่า 'ฉันและเธอ' เป็นคำว่า 'เรา' ตลอดไป",
      },
      {
        id: "story-4",
        url: "https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&w=1200&q=80",
        title: "Forever Begins Here",
        date: "January 2027",
        caption: "และวันนี้ เราพร้อมแล้วที่จะเชิญคนที่เรารักที่สุด มาร่วมเป็นพยานในก้าวใหม่ของชีวิต",
      },
    ] as GalleryPhoto[],
  },
  venue: {
    name: "Botanical Glasshouse & Garden",
    thaiName: "เรือนกระจกและสวนพฤกษศาสตร์ (สถานที่ตัวอย่าง)",
    hall: "Botanical Conservatory & Garden Lawn",
    address: "123 ถนนตัวอย่าง แขวงตัวอย่าง เขตตัวอย่าง กรุงเทพมหานคร 10000",
    parkingNote: "มีบริการที่จอดรถภายในสถานที่ หรือเดินทางด้วยระบบขนส่งสาธารณะ",
    coordinates: {
      lat: 13.736717,
      lng: 100.523186,
    },
    googleMapsUrl: "https://maps.google.com",
    schedule: [
      {
        time: "08:29 น.",
        title: "พิธีแห่ขันหมาก และพิธีหมั้น",
        subtitle: "Engagement & Blessing Ceremony ณ เรือนไทยริมน้ำ",
        icon: "rings",
      },
      {
        time: "09:39 น.",
        title: "พิธีหลั่งน้ำพระพุทธมนต์และประสาทพร",
        subtitle: "Water Pouring Ceremony ณ ศาลาในสวนพฤกษศาสตร์",
        icon: "water",
      },
      {
        time: "11:30 น.",
        title: "ร่วมถ่ายภาพที่ระลึกในสวน",
        subtitle: "Garden Photo Session & Botanical Refreshments",
        icon: "camera",
      },
      {
        time: "12:00 น.",
        title: "งานเลี้ยงฉลองมงคลสมรส (Luncheon)",
        subtitle: "Glasshouse Wedding Reception ร่วมรับประทานอาหารกลางวัน",
        icon: "toast",
      },
    ] as ScheduleItem[],
  },
  registry: {
    bankName: "ธนาคารตัวอย่าง (Example Bank)",
    accountName: "นาย สมชาย ใจดี และ น.ส. สมหญิง ใจดี",
    accountNumber: "XXX-X-XXXXX-X",
    promptPayId: "08X-XXX-XXXX",
    blessingSubtitle: "การมาร่วมงานของทุกท่านคือของขวัญที่ล้ำค่าที่สุดสำหรับเรา สำหรับท่านที่ประสงค์จะส่งมอบความปรารถนาดีเพิ่มเติม สามารถร่วมอวยพรและส่งของขวัญผ่านช่องทางด้านล่างนี้ครับ/ค่ะ",
  },
  initialWishes: [
    {
      id: "wish-1",
      name: "คุณอาสมชาย & คุณอาวิภา",
      relation: "ญาติผู้ใหญ่ฝ่ายเจ้าบ่าว",
      message: "ขอให้หลานทั้งสองครองคู่กันด้วยความรัก ความเข้าใจ หนักนิดเบาหน่อยอภัยให้กัน เจริญรุ่งเรืองยิ่งๆ ขึ้นไปนะจ๊ะ",
      createdAt: "2 ชั่วโมงที่แล้ว",
    },
    {
      id: "wish-2",
      name: "เพื่อนๆ ร่วมรุ่น",
      relation: "เพื่อนสนิท",
      message: "ยินดีด้วยมากๆ นะทั้งคู่! ขอให้มีความสุขมากๆ ถือไม้เท้ายอดทองกระบองยอดเพชรเลยน้า ✨",
      createdAt: "5 ชั่วโมงที่แล้ว",
    },
    {
      id: "wish-3",
      name: "Pete & Friends",
      relation: "เพื่อนร่วมงาน",
      message: "Congratulations to both of you! Wishing you a lifetime of love, laughter, and happiness together.",
      createdAt: "เมื่อวานนี้",
    },
  ] as GuestWish[],
};
