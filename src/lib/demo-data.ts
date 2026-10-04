export type DemoMember = {
  id: string;
  userId: string;
  name: string;
  grade: string;
  role: "representative" | "member";
  instrument: string;
};

export type DemoBand = {
  id: string;
  name: string;
  description: string;
  liveName: string | null;
  liveDates: string[];
  liveVenue: string | null;
  role: "代表者" | "一般メンバー";
  memberCount: number;
  myInstrument: string;
  confirmedSongs: { id: string; title: string; spotifyUrl: string | null }[];
  pastLives: {
    id: string;
    liveName: string | null;
    liveVenue: string | null;
    liveDates: string[];
    archivedAt: string;
    songs: { id: string; title: string; spotifyUrl: string | null }[];
  }[];
  wantedSongs: { id: string; title: string; spotifyUrl: string | null; isMine: boolean }[];
  members: DemoMember[];
};

export const demoViewer = {
  id: "demo-sakura",
  displayName: "さくら",
  grade: "2回生",
  email: "sakura@example.com",
  theme: "pink" as const,
};

export const demoBands: DemoBand[] = [
  {
    id: "midnight-echoes",
    name: "Midnight Echoes",
    description: "学園祭に向けて邦ロックを練習中！",
    liveName: "KCL 新歓ライブ",
    liveDates: ["2027-04-17", "2027-04-18"],
    liveVenue: "学生ホール",
    role: "代表者",
    memberCount: 4,
    myInstrument: "リードギター",
    confirmedSongs: [
      { id: "song-1", title: "風吹けば恋", spotifyUrl: null },
      { id: "song-2", title: "拝啓、少年よ", spotifyUrl: "https://open.spotify.com/track/0aaZG5azeJei81A2WptwC8" },
    ],
    pastLives: [
      {
        id: "past-live-1",
        liveName: "冬の定期ライブ",
        liveVenue: "学生ホール",
        liveDates: ["2025-12-20"],
        archivedAt: "2025-12-21T00:00:00.000Z",
        songs: [
          { id: "past-song-1", title: "小さな恋のうた", spotifyUrl: null },
          { id: "past-song-2", title: "若者のすべて", spotifyUrl: "https://open.spotify.com/track/5dH4asCl80Mvbsoz6zJVyZ" },
        ],
      },
    ],
    wantedSongs: [
      { id: "idea-1", title: "若者のすべて", spotifyUrl: "https://open.spotify.com/track/5dH4asCl80Mvbsoz6zJVyZ", isMine: true },
      { id: "idea-2", title: "小さな恋のうた", spotifyUrl: null, isMine: false },
      { id: "idea-3", title: "怪獣の花唄", spotifyUrl: null, isMine: false },
      { id: "idea-4", title: "群青", spotifyUrl: null, isMine: false },
    ],
    members: [
      { id: "member-1", userId: "demo-sakura", name: "さくら", grade: "2回生", role: "representative", instrument: "リードギター" },
      { id: "member-2", userId: "demo-ren", name: "れん", grade: "3回生", role: "member", instrument: "ボーカル" },
      { id: "member-3", userId: "demo-yui", name: "ゆい", grade: "1回生", role: "member", instrument: "ベース" },
      { id: "member-4", userId: "demo-haru", name: "はる", grade: "2回生", role: "member", instrument: "ドラム" },
    ],
  },
  {
    id: "blue-notes",
    name: "Blue Notes",
    description: "シティポップを中心にゆるく活動しています。",
    liveName: "夏の合同ライブ",
    liveDates: ["2026-07-12", "2026-07-13"],
    liveVenue: "学生ホール",
    role: "一般メンバー",
    memberCount: 5,
    myInstrument: "キーボード",
    confirmedSongs: [],
    pastLives: [],
    wantedSongs: [
      { id: "idea-5", title: "丸の内サディスティック", spotifyUrl: null, isMine: false },
      { id: "idea-6", title: "接吻", spotifyUrl: null, isMine: true },
      { id: "idea-7", title: "真夜中のドア", spotifyUrl: null, isMine: false },
    ],
    members: [
      { id: "member-5", userId: "demo-aoi", name: "あおい", grade: "4回生", role: "representative", instrument: "ボーカル" },
      { id: "member-6", userId: "demo-sakura", name: "さくら", grade: "2回生", role: "member", instrument: "キーボード" },
      { id: "member-7", userId: "demo-kai", name: "かい", grade: "3回生", role: "member", instrument: "バッキングギター" },
      { id: "member-8", userId: "demo-mio", name: "みお", grade: "2回生", role: "member", instrument: "ベース" },
      { id: "member-9", userId: "demo-sora", name: "そら", grade: "1回生", role: "member", instrument: "ドラム" },
    ],
  },
];

export function getDemoBand(bandId: string) {
  return demoBands.find((band) => band.id === bandId);
}
