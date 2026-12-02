global.self = global;
require(require('path').join(__dirname, '..', 'extension', 'words.js'));
const N = self.NOGTA;
const mk = (o) => N.compile(N.normalizeSettings(o));
const texts = [
 'Novo trailer do GTA 6 vazou','GTA VI leaked','Rockstar anuncia data de lançamento','Zelda review final sem spoilers',
 'A Lucia trai o Jason?','Minecraft trailer novo','#gta clip','#gtav clip','GTA 5 online fivem','trevor philips',
 'grand theft auto vi','Grand Theft Auto 6 map','g.t.a. 6','vice city 2026','Vice City é legal','receita de bolo',
 'o monstrinho tá tancando no series s','tag gta','Leonida keys','Lucia Caminos','Jason Duval','Take-Two earnings call',
 'https://www.tiktok.com/@a/video/7709557944878124295?q=cyberpunk edgerunner 2','meu video de gato','gameplay do Elden Ring',
 'Rockstar Games rumor','rockstar spoiler','vazamento gta','review do filme','zerei gta','gta online dinheiro','gtaforums',
 'seis','GTA seis','gta 06 trailer','GTA6 hype','data de lançamento do jogo','mapa do Minecraft','nota 10','O final de GTA'
];
const cfgs = { normal: {}, paranoid: { mode: 'paranoid' }, no5: { groups: { gta5: false } }, extra: { extraStrong: ['video', 'gta 7 rumor'] } };
const out = [];
for (const [k, o] of Object.entries(cfgs)) {
  const c = mk(o);
  for (const t of texts) out.push([k, t.replace(/\t/g, ' '), c.explain(t, undefined) || '']);
}
console.log(out.map(r => r.join('\t')).join('\n'));
