export interface AgendaItem {
  id: string;
  time: string;
  title: string;
  description?: string;
}

export interface SeatingTable {
  id: string;
  number: number;
  label: string;
  capacity: number;
  /** Percentage coordinates over public/assets/seating_plan.jpg (1920x1080) */
  hotspot: {
    left: number;
    top: number;
    width: number;
    height: number;
  };
  guests: string[];
}

export const PARTY_VENUE = {
  name: "Maison Rouge ",
  date: "28 December 2026",
  startTime: "17:00",
};

export const AGENDA_ITEMS: AgendaItem[] = [
  {
    id: "arrival",
    time: "17:00 – 18:00",
    title: "Улаан хивсний ёслол ба угталтын хундага",
    description:
      "Улаан хивсэн дээгүүр алхаж, угталтын хундагаа аваад үдшийг хамтдаа эхлү.",
  },
  {
    id: "opening",
    time: "18:00 – 18:30",
    title: "Нээлт",
    description:
      "2026 оны онцлох мөчүүдээ эргэн дурсаж, хундагаа өргөн үдшийн арга хэмжээг албан ёсоор эхлүүлцгээе.",
  },
  {
    id: "photoshooting",
    time: "18:30 – 19:00",
    title: "Зураг авалт",
    description:
      "Гэрлийн голд зогсож, улаан хивсний зургийн буланд өөрийн болон хамт олныхоо дурсамжит мөчийг мөнхлөөрэй.",
  },
  {
    id: "dinner",
    time: "19:00",
    title: "Баярын зоог",
    description:
      "Maison Rouge-д зориулан бэлтгэсэн олон төрлийн тансаг зоогийг өөрийн ширээнд тухлан сууж таалан зооглоорой.",
  },
  {
    id: "awards",
    time: "19:15 – 21:00",
    title: "Nuit Rouge шагнал гардуулах ёслол",
    description:
      "Хүсэн хүлээсэн мөч ирлээ! Энэ жилийн Red Carpet Awards болон MVP шагналын эзэд тодорно.",
  },
  {
    id: "live-performance",
    time: "21:00 – 22:00",
    title: "Дуу хуур",
    description:
      "Авьяаслаг дуучдын амьд тоглолтоор үдшийн уур амьсгалыг улам бүр хөглөж, мартагдашгүй мөчүүдийг хамтдаа бүтээгээрэй.",
  },
  {
    id: "afterparty",
    time: "21:15 – 00:00",
    title: "DJ Party",
    description:
      "Гэрэл бүдгэрч, DJ хөгжмөө эгшиглүүлнэ! Та бүхний хамгийн олон санал авсан дуунуудын дор шөнө дунд хүртэл бүжиглэцгээе.",
  },
];

// Replace the sample names below with your exact guest list for each table.
export const SEATING_TABLES: SeatingTable[] = [
  {
    id: "table-1",
    number: 1,
    label: "Table 1",
    capacity: 8,
    hotspot: { left: 18.7, top: 14.5, width: 9.5, height: 20.5 },
    guests: [
      "О. Төрмөнх (Table 1)",
      "М. Баасандаваа (Table 1)",
      "Ж. Лодойсамбуу (Table 1)",
      "Х. Тэмүүжин (Table 1)",
      "О. Дулмаа (Table 1)",
      "Э. Мөнгөнтуяа (Table 1)",
      "А. Гантуяа (Table 1)",
      "У. Амгаланзаяа (Table 1)",
    ],
  },
  {
    id: "table-2",
    number: 2,
    label: "Table 2",
    capacity: 10,
    hotspot: { left: 31.2, top: 16.5, width: 11.0, height: 25.0 },
    guests: [
      "Г. Дөлгөөн (Table 2)",
      "Х. Алтан-Очир (Table 2)",
      "А. Тамираа (Table 2)",
      "Б. Чингүүн (Table 2)",
      "Н. Тэмүүжин(Table 2)",
      "Ц. Оюун-Эрдэнэ(Table 2)",
      "Д. Анударь (Table 2)",
      "Э. Хулангоо (Table 2)",
      "Б. Энхсувд (Table 2)",
      "Б. Энхцэцэг (Table 2)",
    ],
  },
  {
    id: "table-3",
    number: 3,
    label: "Table 3",
    capacity: 7,
    hotspot: { left: 43.3, top: 14.5, width: 9.0, height: 20.5 },
    guests: [
      "Б. Гал-Эрдэнэ (Table 3)",
      "С. Дуламсүрэн (Table 3)",
      "Б. Шинэцэцэг (Table 3)",
      "Д. Баттуяа (Table 3)",
      "Ч. Тэмүүжин (Table 3)",
      "Б. Тэмүүлэн(Table 3)",
      "А. Гүнбилэг (Table 3)",
    ],
  },
  {
    id: "table-4",
    number: 4,
    label: "Table 4",
    capacity: 8,
    hotspot: { left: 43.6, top: 51.2, width: 9.2, height: 22.0 },
    guests: [
      "А. Ариунаа (Table 4)",
      "Г. Энхжин (Table 4)",
      "С. Болор-Эрдэнэ (Table 4)",
      "Номинжаргал (Table 4)",
      "О. Эрхэс (Table 4)",
      "Б. Хонгор (Table 4)",
      "Э. Хишигбадрах (Table 4)",
      "М. Өнөбилэг (Table 4)",
    ],
  },
  {
    id: "table-5",
    number: 5,
    label: "Table 5",
    capacity: 12,
    hotspot: { left: 29.1, top: 76.2, width: 13.0, height: 28.0 },
    guests: [
      "Б. Ганжаргал (Table 5)",
      "Т. Доржханд (Table 5)",
      "Э. Дариймаа (Table 5)",
      "Б. Баярмаа (Table 5)",
      "Г. Отгонсайхан (Table 5)",
      "А. Намуунболор (Table 5)",
      "Э. Дөлгөөн (Table 5)",
      "Г. Пүрэвбаатар (Table 5)",
      "Д. Төрбаясах (Table 5)",
      "М. Галсанцэрэн (Table 5)",
      "Ц. Мягмарчулуун (Table 5)",
      "Э. Билгүүтэй (Table 5)",
    ],
  },
  {
    id: "table-6",
    number: 6,
    label: "Table 6",
    capacity: 8,
    hotspot: { left: 44.4, top: 82.7, width: 9.4, height: 21.5 },
    guests: [
      "Д. Баянжаргал (Table 6)",
      "Т. Ганхуяг (Table 6)",
      "С. Чулуунзаяа (Table 6)",
      "А. Алтанболд (Table 6)",
      "Д. Номин-Эрдэнэ (Table 6)",
      "М. Намуун (Table 6)",
      "Б. Наранжаргал (Table 6)",
      "Б. Энххүслэн (Table 6)",
    ],
  },
];
