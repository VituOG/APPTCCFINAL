const fs = require('fs');
const path = require('path');
const { SourceMapConsumer } = require('source-map');

async function mapPos(line, column) {
  const mapPath = path.join(__dirname, '..', 'android', 'app', 'src', 'main', 'assets', 'index.android.map');
  if (!fs.existsSync(mapPath)) {
    console.error('sourcemap not found at', mapPath);
    process.exit(2);
  }
  const raw = fs.readFileSync(mapPath, 'utf8');
  const sm = JSON.parse(raw);
  await SourceMapConsumer.with(sm, null, consumer => {
    const pos = consumer.originalPositionFor({ line, column });
    console.log(JSON.stringify({ generated: { line, column }, original: pos }, null, 2));
  });
}

// default pos from last crash
const line = parseInt(process.argv[2] || '2521', 10);
const column = parseInt(process.argv[3] || '28', 10);
mapPos(line, column).catch(e => { console.error(e); process.exit(1); });
