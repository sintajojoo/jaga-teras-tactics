// Eight named temple-terrace maps: terrain rows, elevation bands, raider spawns, objectives.
// Terrain: . stone  F teak forest  ~ sacred pond  S stairs  # terrace wall  A Golden Arca  o torch
export const MAPS = [
  { name: 'Gerbang Bawah', objective: 'Bersihkan gelombang pertama sebelum perampok naik tangga.', maxTurns: 10, arcaHp: 12,
    elev: [3,3,2,2,1,1,0,0], rows: ['....A.....','.F......F.','....~~....','##S####S##','.F......F.','...~~..F..','.F....o...','....o.....'],
    enemies: [['perampok',1,7],['perampok',8,7],['perampok',4,6],['pemanahR',7,6]] },
  { name: 'Hutan Jati', objective: 'Hutan jati: -20% kena. Pancing perampok keluar dari pepohonan.', maxTurns: 11, arcaHp: 12,
    elev: [3,3,2,2,1,1,0,0], rows: ['....A..o..','.FF....FF.','..F.~~.F..','##S####S##','FF......FF','.F..~~..F.','..F....F..','....o.....'],
    enemies: [['perampok',0,6],['perampok',9,6],['pemanahR',2,7],['pemanahR',7,7],['perampok',5,5]] },
  { name: 'Kolam Suci', objective: 'Kolam suci memperlambat gerak x2. Tahan tangga, jangan kejar ke air.', maxTurns: 11, arcaHp: 14,
    elev: [3,3,2,2,1,1,0,0], rows: ['....A.....','.F..oo..F.','...~~~~...','##S####S##','..~~~~~~..','.F.~~~~.F.','...~~..F..','....o.....'],
    enemies: [['perampok',1,7],['kuda',8,7],['perampok',4,6],['pemanahR',6,7],['perampok',9,5]] },
  { name: 'Tangga Sempit', objective: 'Satu tangga saja. Gajah Perang menahan titik cekik.', maxTurns: 12, arcaHp: 14,
    elev: [3,3,2,2,1,1,0,0], rows: ['....A..o..','.F......F.','....FF....','#####S####','.F......F.','..F.~~.F..','.F......F.','....o.....'],
    enemies: [['perampok',3,7],['perampok',6,7],['kuda',1,6],['pemanahR',8,6],['perampok',5,5],['pemanahR',2,7]] },
  { name: 'Tangga Kabut', objective: 'Lindungi Arca Emas sampai gelombang bersih — rebut teras tertinggi, jangan biarkan perampok naik tangga.', maxTurns: 12, arcaHp: 15,
    elev: [3,3,2,2,1,1,0,0], rows: ['....A..o..','.F......F.','....~~....','##S####S##','.F......F.','...~~.FF..','.F......#.','....o.....'],
    enemies: [['perampok',1,7],['perampok',8,7],['pemanahR',3,6],['kuda',7,6],['perampok',5,5],['pemanahR',9,7]] },
  { name: 'Pelataran Obor', objective: 'Penunggang kuda cepat. Penombak: +3 damage melawan kuda.', maxTurns: 12, arcaHp: 15,
    elev: [3,3,2,2,1,1,0,0], rows: ['..o.A..o..','.F......F.','..F....F..','##S####S##','....~~....','.F......F.','..F....F..','.o......o.'],
    enemies: [['kuda',0,7],['kuda',9,7],['perampok',4,6],['pemanahR',2,5],['pemanahR',7,5],['perampok',5,7]] },
  { name: 'Teras Angin', objective: 'Rebut teras tertinggi: +2 damage dan +1 jangkauan panah per tingkat.', maxTurns: 13, arcaHp: 16,
    elev: [3,3,3,2,1,1,0,0], rows: ['....A.....','oF......Fo','....~~....','##S####S##','.FF....FF.','...~~..F..','.F......F.','....o.....'],
    enemies: [['perampok',1,7],['kuda',8,7],['pemanahR',3,6],['pemanahR',6,6],['perampok',5,5],['perampok',0,5],['kuda',9,6]] },
  { name: 'Puncak Arca', objective: 'Kepala Perampok datang sendiri. Arca Emas tidak boleh jatuh.', maxTurns: 14, arcaHp: 18,
    elev: [3,3,2,2,1,1,0,0], rows: ['....A..o..','.F..oo..F.','...~~~~...','##S####S##','.F......F.','..F.~~.F..','.F......F.','....o.....'],
    enemies: [['kepala',4,7],['perampok',1,7],['perampok',8,7],['pemanahR',2,6],['pemanahR',7,6],['kuda',5,6],['perampok',9,5]] },
];
export const PLAYER_STARTS = [[2,1],[7,1],[4,1],[3,2],[6,2]];
