// Every colour of the scene, sampled from the Schneizel match unless a line says otherwise.
export const TONE = {
  red: '#93493f', coal: '#564c44', lip: '#823932', frame: '#a07e53', bevel: '#8d7150', side: '#6b5233', table: '#683c2d', gold: '#977142',
  // lines take the colour of what they lie on, so the surroundings stay soft and only the pieces are sharp
  line: { seam: '#44221e', lip: '#68281e', frame: '#5e4826', edge: '#4a2a1a' },
  // white: light grey lines and one strong flat shade (about half as bright as the lit side, the ratio in episode 1).
  // black: two flat tones carry the shape, its lines are nearly the colour of the paint. a small sheen as on the king's close-up
  w: { sheen: '#f8f7f3', lit: '#f8f7f3', shade: '#a19b95', line: '#73716c' },
  b: { sheen: '#4b4e5a', lit: '#30333c', shade: '#1b1d23', line: '#17191e' },
  rim: '#4a2419',
  cream: '#eee5c6', name: '#3a2814', // landing dust (a colour from episode 1), and the file and rank names (mine)
  last: '#b87e47', sel: '#f0b63c', check: '#ff3348', hint: '#ffe9ad', // the show marks no squares, so these are mine
};
