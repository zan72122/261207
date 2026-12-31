// Board coordinates run from the top left. All distances are in cell widths.
const Duel = (() => {
  const boards = [
    { beat: 3.2, rows: [
      '..X.O.',
      '.O..X.',
      '..OX..',
      'X...O.',
      '.O.X..'
    ] },
    { beat: 1.85, rows: [
      '.X..O..',
      '...X..O',
      '.OO..X.',
      '..X.O..',
      '.X...O.'
    ] },
    { beat: 1.65, dust: [2, 10, 16, 25, 32, 38], rows: [
      '..O..X.',
      '.X..O..',
      '...X..O',
      '.OX.X..',
      '..X.O..',
      '...O.X.'
    ] }
  ];
  const directions = [[1,0],[0,1],[1,1],[-1,1]];
  const goal = 4;
  function start(level) {
    const {beat, rows, dust = []} = boards[level];
    const b = {level, beat, width:rows[0].length, height:rows.length, cells:[], lines:[],
      version:0, moves:0, misses:0, phase:'READY', last:null, aim:null, strokes:0};
    b.cells = [...rows.join('')].map((mark, i) => ({
      i, x:i % b.width, y:Math.floor(i / b.width), mark, dust:0, nick:false
    }));
    for (const c of b.cells) for (const [dx,dy] of directions) {
      const line = Array.from({length:goal}, (_,k) => at(b,c.x+dx*k,c.y+dy*k));
      if (line.every(Boolean)) b.lines.push(line);
    }
    for (const i of dust) scatter(b, b.cells[i]);
    score(b);
    return b;
  }
  function at(b,x,y) {
    if (x>=0 && x<b.width && y>=0 && y<b.height) return b.cells[x+y*b.width];
  }
  function scatter(b, center) {
    for (const c of b.cells) {
      const d = Math.abs(c.x-center.x)+Math.abs(c.y-center.y);
      if (d <= 1) c.dust = Math.min(5, c.dust + (d ? 1 : 2));
    }
  }
  const obscured = c => c.dust >= 2;
  // A nick is still a live X. Ink can be rubbed out. Holes cannot be repaired.
  function classify(cell, tool, distance) {
    const m = cell.mark;
    if (m === '#') return 'HOLE';
    if (tool === 'eraser') return m === '.' ? 'WHIFF' : 'CLEAR';
    if (m === '.' || m === '?') return 'CIRCLE';
    if (m === 'O') return 'OWN';
    if (distance >= 1.45) return 'PIERCE';
    if (m === '*') return 'BLOCKED';
    if (distance >= 0.30) return 'BLOT';
    return 'NICK';
  }
  function act(b, i, tool, distance) {
    const c = b.cells[i];
    if (!c || finished(b)) return;
    const id = classify(c, tool, distance);
    if (id === 'CLEAR') {
      c.mark = '.';
      scatter(b,c);
    } else if (id === 'CIRCLE') c.mark = 'O';
    else if (id === 'BLOT') c.mark = '*';
    else if (id === 'PIERCE') c.mark = '#';
    else if (id === 'NICK') c.nick = true;
    if (c.mark !== 'X') c.nick = false;
    b.last = {id,i,tool,distance};
    if (!['WHIFF','HOLE','OWN','BLOCKED'].includes(id)) {
      b.phase = 'LIVE';
      b.moves++;
      b.version++;
      score(b);
      if (!finished(b) && (!b.aim || b.aim.mark !== '.')) target(b);
    }
    return id;
  }
  function score(b) {
    b.best = {O:[], X:[]};
    for (const line of b.lines) {
      let run = [];
      for (const c of line) {
        if (c.mark !== 'O' && c.mark !== 'X') {run = []; continue}
        if (!run.length || run[0].mark !== c.mark) run = [];
        run.push(c);
        if (run.length > b.best[c.mark].length) b.best[c.mark] = run.slice();
      }
    }
    if (b.best.O.length === goal) b.phase = 'WIN';
    else if (b.best.X.length === goal) b.phase = 'LOSS';
    else if (b.cells.every(c=>c.mark !== '.' && c.mark !== '?')) b.phase = 'DRAW';
    if (finished(b)) b.aim = null;
  }
  const finished = b => ['WIN','LOSS','DRAW'].includes(b.phase);
  // Reconsider open four-cell segments after each move. A covered cell looks
  // available from the pencil's perch. Visibility is checked at contact.
  function target(b) {
    const options = b.cells.filter(c=>c.mark === '.');
    b.aim = null;
    b.strokes = 0;
    let max = -Infinity;
    for (const c of options) {
      let weight = 0;
      for (const line of b.lines) {
        if (!line.includes(c) || line.some(p=>p.mark === '*' || p.mark === '#')) continue;
        const xs = line.filter(p=>p.mark === 'X').length;
        const os = line.filter(p=>p.mark === 'O').length;
        if (!os) weight += [1,5,32,5000][xs];
        if (!xs) weight += [1,3,12,900][os];
      }
      if (b.last && b.last.id === 'CLEAR' && b.last.i === c.i) weight += 320;
      if (weight > max) {b.aim = c; max = weight}
    }
  }
  function advance(b, dt) {
    if (b.phase !== 'LIVE' || !b.aim) return;
    b.strokes += dt / b.beat;
    if (b.strokes < 1) return;
    const c = b.aim;
    if (c.mark !== '.') {target(b); return}
    const slip = obscured(c);
    c.mark = slip ? '?' : 'X';
    if (slip) b.misses++;
    b.version++;
    b.rival = {id:slip?'SLIP':'CROSS', i:c.i, dust:c.dust};
    score(b);
    if (!finished(b)) target(b);
    else b.aim = null;
    return b.rival;
  }
  return {start, act, advance, classify, finished, obscured, goal, boards};
})();
if (typeof module !== 'undefined') module.exports = Duel;
