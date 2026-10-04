export type BandSummary = {
  id: string;
  name: string;
  liveName: string | null;
  liveDates: string[];
  liveVenue: string | null;
  myInstrument: string;
  confirmedSongs: { id: string; title: string; spotifyUrl: string | null }[];
};

export type PastLive = {
  id: string;
  liveName: string | null;
  liveVenue: string | null;
  liveDates: string[];
  archivedAt: string;
  songs: { id: string; title: string; spotifyUrl: string | null }[];
};

export type BandDetail = BandSummary & {
  description: string;
  role: "代表者" | "一般メンバー";
  memberCount: number;
  pastLives: PastLive[];
  wantedSongs: { id: string; title: string; spotifyUrl: string | null; isMine: boolean }[];
  members: {
    id: string;
    userId: string;
    name: string;
    grade: string;
    role: "representative" | "member";
    instrument: string;
  }[];
};
