export type BandSummary = {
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
  accent: "pink" | "coral";
};

export type BandDetail = BandSummary & {
  viewerMembershipId: string;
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
