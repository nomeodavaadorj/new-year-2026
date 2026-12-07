export interface AwardNomination {
  id: string;
  number: string;
  title: string;
  tagline: string;
  description: string;
  criteria: string;
}

export const OUTLOOK_VOTE_FORM_URL =
  process.env.NEXT_PUBLIC_VOTE_FORM_URL?.trim() || "";

export const AWARD_NOMINATIONS: AwardNomination[] = [
  {
    id: "human-meme",
    number: "01",
    title: "The Human Meme Award",
    tagline: "Явдаг Мeme",
    description:
      "Хүний нүүрний хувирал болон үйлдэл ийм олон төрлийн meme format агуулж болдог юмуу гэдгийг баталсан хүн.",
    criteria: "Хамгийн meme-лэг reaction",
  },
  {
    id: "best-duo",
    number: "02",
    title: "The Best Duo Performance",
    tagline: "Хоёулаа нийлбэл дийлдкүү",
    description:
      "Нэг нь хэлэх гэснийг нөгөө нь хэлж орхидог, нүд ирмэхэд л бие биенээ ойлгодог оффисын хамгийн хүчтэй duo. Тусдаа ч гоё, гэхдээ хамтдаа бүр галгал🔥.",
    criteria: "Chemistry, нэг давлагаанд байх чадвар, хамтдаа гаргасан үр дүн.",
  },
  {
    id: "peoples-choice",
    number: "03",
    title: "The People's Choice Award",
    tagline: "Хүн болгоны favorite",
    description:
      "Хүн болгоны дуртай хүн. Хаашаа ч орсон 'Өө чи ирсэн юм уу' гээд угтуулдаг, хэнтэй ч хурдан зуз болчихдог. Та бидний сэтгэлд хамгийн ойр байдаг дулаахан тэр нэгэн.",
    criteria: "Бүгдэд таалагддаг, дотно, хэнтэй ч хурдан нийцдэг.",
  },
  {
    id: "after-party-mvp",
    number: "04",
    title: "After Party MVP",
    tagline: "Парти аврагч",
    description:
      "Ямар ч гаралт дээр үүрийн 4 цагт ганцаараа гозойгоод үлдчихдэг, партиг түүнгүйгээр төсөөлөшгүй тэр нэгэн.",
    criteria: "Хөөрсөн энерги, party-г залгуулах чадвар, чилл vibe.",
  },
  {
    id: "undercover-superstar",
    number: "05",
    title: "The Undercover Superstar Award",
    tagline: "Нууцлаг авьяасын эзэн",
    description:
      "Юм юмдаа авьяастай. Хэний ч мэдээгүй нууц авьяас нь нэг нэгээрээ ил гарах тусам хамт олноо 'Чи хаана нуугдаж явсан юм бэ' гэж шоконд оруулмаар, хамгийн их flex хийх эрхтэй атлаа хамгийн даруу нэгэн.",
    criteria: "Нууц авьяас, даруу зан, бүгдийг гайхшруулах чадвар.",
  },
  {
    id: "office-therapist",
    number: "06",
    title: "The Office Therapist",
    tagline: "Үргэлж сонсоход бэлэн",
    description:
      "Чиний хувьд сэтгэл дундуур байх үедээ хамгийн түрүүнд очдог сайн сонсогч, сайн зөвлөгч, хувийн сэтгэлзүйч чинь хэн бэ? Төлбөргүй therapy session.",
    criteria: "Сайн сонсогч, чин сэтгэлийн зөвлөгөө, найдвартай байдал.",
  },
  {
    id: "husband-material",
    number: "07",
    title: "The 10/10 Husband Material Award",
    tagline: "Тулцан green flag",
    description:
      "Найдвартай, халамжтай, нөмөр түшигтэй, оффист ч гадуур ч green flag. 'Ийм хүнтэй амьдарвал ёстой жаргах байхдаа' гэж бодогддог 10/10 хүн.",
    criteria: "Green flag, халамж, найдвартай байдал, дэмжлэг.",
  },
  {
    id: "wife-material",
    number: "08",
    title: "The 10/10 Wife Material Award",
    tagline: "Тулцан green flag",
    description:
      "Эелдэг, тусч, халамжтай, найрсаг, ямар ч үед арыг бат даах ГЭР ГИЙ болох материалтай хүн. ",
    criteria: "Green flag, халамж, найдвартай байдал, дэмжлэг.",
  },
];